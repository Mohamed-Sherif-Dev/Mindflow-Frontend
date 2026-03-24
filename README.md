# MindFlow 🧠

> AI-Powered Mental Wellness & Focus App

A full-featured wellness app built with Next.js 15, WebGL shaders, Voice API, and AI insights. Track your mood, focus with Pomodoro timer, journal with your voice, and build healthy habits — all in one beautiful dark UI.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![WebGL](https://img.shields.io/badge/WebGL-Shaders-red?style=for-the-badge)
![AI](https://img.shields.io/badge/AI-LLaMA_3.1-purple?style=for-the-badge)
![Framer](https://img.shields.io/badge/Framer_Motion-Animations-ff0055?style=for-the-badge)

---

## ✨ Features

### 🫁 Breathing Visualizer
- Custom WebGL fragment shader breathing animation
- 4 breathing techniques: 4-7-8, Box, Deep, Energize
- Real-time scale animation synced with breath phases
- Cycle counter + pause/resume

### 😊 Mood Tracker
- Log daily mood with 8 emotion types
- 7-day mood bar chart
- Add personal notes to each entry
- Full mood history with timestamps

### ⏱️ Focus Timer (Pomodoro)
- SVG circular progress timer
- Focus + Break modes with auto-switch
- Customizable durations (5-60 min focus, 1-30 min break)
- Session counter with Pomodoro dots
- Saves completed sessions to history

### ✍️ Voice Journal
- Web Speech API — speak to journal
- AI-powered insights per entry (LLaMA 3.1)
- Manual text input fallback
- Full journal history with timestamps

### ✅ Habit Tracker
- Drag & Drop reordering with Framer Motion Reorder
- 7-day completion grid per habit
- Streak tracking with fire indicator
- Custom icons (12 options) and colors (8 options)
- Daily progress bar

### 📊 Analytics Dashboard
- Mood trend (Area Chart — last 7 days)
- Focus sessions (Bar Chart — last 7 days)
- Wellness Radar Chart (Mood, Focus, Habits, Journal, Streaks)
- Habit completion rate per habit
- Summary stats: Avg Mood, Focus Hours, Best Streak, Journal Entries

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v3 |
| Animations | Framer Motion |
| WebGL | Custom GLSL Fragment Shaders |
| Charts | Recharts |
| State | Zustand (with persist) |
| Voice | Web Speech API |
| AI | LLaMA 3.1 via OpenRouter |
| Icons | Lucide React |
| Date Utils | date-fns |
| Deploy | Vercel |

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/YOUR-USERNAME/mindflow.git
cd mindflow