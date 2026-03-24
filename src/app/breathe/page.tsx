"use client"

import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Navbar from "@/components/Navbar"
import { ArrowLeft, Play, Pause, RotateCcw } from "lucide-react"
import Link from "next/link"

const TECHNIQUES = [
  { id: "478", name: "4-7-8", desc: "Calm anxiety", inhale: 4, hold: 7, exhale: 8, color: "#00d4aa" },
  { id: "box", name: "Box", desc: "Reduce stress", inhale: 4, hold: 4, exhale: 4, color: "#8b5cf6" },
  { id: "deep", name: "Deep", desc: "Relax body", inhale: 5, hold: 2, exhale: 6, color: "#0ea5e9" },
  { id: "energize", name: "Energize", desc: "Boost energy", inhale: 6, hold: 0, exhale: 2, color: "#ff6b6b" },
]

type Phase = "inhale" | "hold" | "exhale" | "idle"

export default function BreathePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const [technique, setTechnique] = useState(TECHNIQUES[0])
  const [phase, setPhase] = useState<Phase>("idle")
  const [countdown, setCountdown] = useState(0)
  const [cycles, setCycles] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [scale, setScale] = useState(1)
  const phaseRef = useRef<Phase>("idle")
  const countdownRef = useRef(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  // WebGL Canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext("webgl")
    if (!gl) return

    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    const vertexShader = gl.createShader(gl.VERTEX_SHADER)!
    gl.shaderSource(vertexShader, `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `)
    gl.compileShader(vertexShader)

    const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER)!
    gl.shaderSource(fragmentShader, `
      precision mediump float;
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform float u_scale;
      uniform vec3 u_color;

      void main() {
        vec2 uv = (gl_FragCoord.xy - u_resolution * 0.5) / min(u_resolution.x, u_resolution.y);
        float dist = length(uv);

        // Outer glow rings
        float ring1 = smoothstep(0.35 * u_scale, 0.34 * u_scale, dist) * smoothstep(0.28 * u_scale, 0.29 * u_scale, dist);
        float ring2 = smoothstep(0.42 * u_scale, 0.41 * u_scale, dist) * smoothstep(0.38 * u_scale, 0.39 * u_scale, dist);
        float ring3 = smoothstep(0.50 * u_scale, 0.49 * u_scale, dist) * smoothstep(0.46 * u_scale, 0.47 * u_scale, dist);

        // Inner orb
        float orb = smoothstep(0.28 * u_scale, 0.0, dist);
        float glow = exp(-dist * dist * 8.0 / (u_scale * u_scale)) * 0.4;

        // Pulse wave
        float wave = sin(dist * 20.0 - u_time * 2.0) * 0.5 + 0.5;
        wave *= exp(-dist * 3.0) * 0.15;

        // Combine
        float intensity = orb * 0.8 + ring1 * 0.6 + ring2 * 0.3 + ring3 * 0.15 + glow + wave;

        vec3 color = u_color * intensity;

        // Dark background gradient
        vec3 bg = vec3(0.03, 0.03, 0.07) + vec3(0.02) * (1.0 - dist);

        gl_FragColor = vec4(mix(bg, color, intensity), 1.0);
      }
    `)
    gl.compileShader(fragmentShader)

    const program = gl.createProgram()!
    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)
    gl.useProgram(program)

    // Full screen quad
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW)

    const posLoc = gl.getAttribLocation(program, "a_position")
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const resLoc = gl.getUniformLocation(program, "u_resolution")
    const timeLoc = gl.getUniformLocation(program, "u_time")
    const scaleLoc = gl.getUniformLocation(program, "u_scale")
    const colorLoc = gl.getUniformLocation(program, "u_color")

    let startTime = Date.now()
    let currentScale = 1.0
    let targetScale = 1.0

    const parseColor = (hex: string) => {
      const r = parseInt(hex.slice(1,3), 16) / 255
      const g = parseInt(hex.slice(3,5), 16) / 255
      const b = parseInt(hex.slice(5,7), 16) / 255
      return [r, g, b]
    }

    const render = () => {
      animRef.current = requestAnimationFrame(render)
      const time = (Date.now() - startTime) / 1000

      // Get current scale from React state
      const ph = phaseRef.current
      if (ph === "inhale") targetScale = 1.4
      else if (ph === "exhale") targetScale = 0.8
      else targetScale = 1.0

      currentScale += (targetScale - currentScale) * 0.02
      setScale(currentScale)

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(resLoc, canvas.width, canvas.height)
      gl.uniform1f(timeLoc, time)
      gl.uniform1f(scaleLoc, currentScale)

      const color = parseColor(technique.color)
      gl.uniform3f(colorLoc, color[0], color[1], color[2])

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    render()

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current)
    }
  }, [technique])

  // Breathing Logic
  useEffect(() => {
    if (!isRunning) {
      phaseRef.current = "idle"
      setPhase("idle")
      timerRef.current && clearInterval(timerRef.current)
      return
    }

    const runPhase = (p: Phase, duration: number, next: () => void) => {
      if (duration === 0) { next(); return }
      phaseRef.current = p
      setPhase(p)
      setCountdown(duration)
      countdownRef.current = duration

      const interval = setInterval(() => {
        countdownRef.current -= 1
        setCountdown(countdownRef.current)
        if (countdownRef.current <= 0) {
          clearInterval(interval)
          next()
        }
      }, 1000)
      timerRef.current = interval
    }

    const runCycle = () => {
      runPhase("inhale", technique.inhale, () => {
        runPhase("hold", technique.hold, () => {
          runPhase("exhale", technique.exhale, () => {
            setCycles(c => c + 1)
            runCycle()
          })
        })
      })
    }

    runCycle()
    return () => {
      if(timerRef.current) clearInterval(timerRef.current)
    }
  }, [isRunning, technique])

  const phaseLabels: Record<Phase, string> = {
    idle: "Ready",
    inhale: "Breathe In",
    hold: "Hold",
    exhale: "Breathe Out",
  }

  const phaseColors: Record<Phase, string> = {
    idle: "#9ca3af",
    inhale: "#00d4aa",
    hold: "#8b5cf6",
    exhale: "#0ea5e9",
  }

  return (
    <div className="min-h-screen bg-[#080810] text-white md:pl-20">
      <Navbar />

      <div className="relative h-screen flex flex-col">

        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-6 pt-6">
          <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </Link>
          <div className="text-center">
            <h1 className="font-bold text-lg">{technique.name} Breathing</h1>
            <p className="text-gray-500 text-xs">{cycles} cycles completed</p>
          </div>
          <div className="w-16" />
        </div>

        {/* WebGL Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
        />

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={phase}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center"
            >
              <p
                className="text-2xl font-bold mb-2 transition-colors"
                style={{ color: phaseColors[phase] }}
              >
                {phaseLabels[phase]}
              </p>
              {countdown > 0 && (
                <p className="text-6xl font-bold text-white">{countdown}</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Controls */}
        <div className="absolute bottom-0 left-0 right-0 z-10 px-6 pb-24 md:pb-8">

          {/* Techniques */}
          <div className="flex gap-2 justify-center mb-6 overflow-x-auto pb-1">
            {TECHNIQUES.map((t) => (
              <button
                key={t.id}
                onClick={() => { setTechnique(t); setIsRunning(false); setCycles(0) }}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all border ${
                  technique.id === t.id
                    ? "text-white"
                    : "bg-white/5 text-gray-400 border-white/10 hover:text-white"
                }`}
                style={technique.id === t.id ? {
                  backgroundColor: `${t.color}20`,
                  borderColor: `${t.color}40`,
                  color: t.color
                } : {}}
              >
                <span className="block font-bold">{t.name}</span>
                <span className="block text-xs opacity-70">{t.desc}</span>
              </button>
            ))}
          </div>

          {/* Play/Pause */}
          <div className="flex items-center justify-center gap-4">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsRunning(!isRunning)}
              className="flex items-center gap-3 font-bold px-10 py-4 rounded-2xl text-black transition-all"
              style={{ backgroundColor: technique.color }}
            >
              {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              {isRunning ? "Pause" : "Start"}
            </motion.button>
            <button
              onClick={() => { setIsRunning(false); setCycles(0); setPhase("idle") }}
              className="p-4 bg-white/5 border border-white/10 rounded-2xl text-gray-400 hover:text-white transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}