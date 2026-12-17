# Govardhan Yasani — Portfolio

Personal portfolio website for **Govardhan Yasani** (AI Engineer & Software Engineer), live at [govardhanyasani.vercel.app](https://govardhanyasani.vercel.app).

Built with React, Vite, Three.js / React Three Fiber, Framer Motion, GSAP, Tailwind CSS, and an interactive Gemini-powered voice & chat assistant (**Dot**).

---

## Features

- **Launch Preloader & Scroll-Locked Intro** — Custom preloader reveal with `R` keyboard shortcut to replay the intro animation, paired with a morphing `FloatingHeaderName` and `RollingTicker` banner.
- **Interactive 3D Project Room (`ProjectRoom3D`)** — Scroll-driven Three.js / `@react-three/fiber` scene showcasing featured projects (*FisherBowl*, *Pixcross*, *AirMouse 2.0*, *PixInspect*, *VisionGlobe*, and *Voyager Android App*).
- **Audio Workstation (`AudioSynthesizerSection`)** — Built-in Web Audio API player with a vertical volume regulator and real-time oscilloscope waveform canvas.
- **Bento Projects Showcase (`ProjectsBentoSection`)** — 2-column responsive Bento grid highlighting projects across AI, FinTech, AR/CV, Chrome Extensions, Android, and Full-Stack Web (*CyberShield*, *TO DIRECT*, *StayNear*, *BelleVie PG*, *PixInspect*, *VOYAGER*, *AirCanvas*, *VisionGlobe*, *AirMouse*).
- **Interactive Skills & Particle Morph (`SkillsCapsulesSection`, `GitHubParticleSection`)** — 4-row alternating technical stack marquee and interactive particle-morph visual transition.
- **Toggleable Ending Modes (`NextIdeaSection`)** — Switch between **Blue Rise + ASCII Portrait** (`BlueRiseSection` / `AsciiFacePortrait`) and **Silver Hound Film-Grain Portrait** (`SilverHoundSection`).
- **Dot AI Voice & Chat Assistant (`VoiceChatWidget`)** — Floating conversational & voice assistant powered by Google Gemini (`gemini-2.0-flash`, `gemini-1.5-flash`, `gemini-2.5-flash`) with multi-key round-robin load balancing, automatic `429` failover, sliding context window, and offline fallback responses.
- **Live 5-Star Portfolio Ratings (`api/ratings.js`)** — Serverless ratings endpoint backed by Upstash Redis / Vercel KV in production and a local JSON file middleware (`.local/ratings.json`) during local Vite development.

---

## Tech Stack

| Category | Technologies |
| --- | --- |
| **Framework & Build** | React 19, Vite 6, Tailwind CSS 3, PostCSS |
| **3D & Physics** | Three.js, `@react-three/fiber`, `@react-three/drei`, `matter-js` |
| **Animation & UI** | Framer Motion, GSAP, Lucide React |
| **AI Assistant** | Google Gemini API (client-side service with multi-key rotation & Web Speech / Voice Engine) |
| **Backend & Analytics** | Vercel Serverless Functions (`api/ratings.js`), Upstash Redis REST API, `@vercel/analytics`, `@vercel/speed-insights`, Microsoft Clarity |

---

## Project Structure

```text
govardhanyasani/
├── api/
│   └── ratings.js                  # Vercel serverless endpoint for 5-star ratings (Upstash Redis / KV)
├── docs/                           # Resume & personal agent knowledge transfer notes
├── public/                         # Favicons, Open Graph image, resume PDF, local fonts
├── src/
│   ├── assets/                     # Hero visuals, project screenshots, portrait media, audio
│   ├── components/
│   │   ├── layout/                 # Preloader, FloatingHeaderName, RollingTicker
│   │   ├── ProjectRoom3D/          # 3D Room scene & scroll-linked HUD
│   │   ├── sections/               # Hero, Statement, AudioSynthesizer, Bento, Skills, GitHubParticle, NextIdea, endings
│   │   ├── ui/                     # ASCII portrait, grainy blobs, live IST clock, ratings bar, vector art
│   │   └── voice/                  # Dot AI chat & voice widget
│   ├── data/
│   │   └── govardhanProfile.js     # Grounded profile & system prompt data for Dot
│   ├── hooks/
│   │   └── useVoiceAgent.js        # Voice & chat state management hook
│   ├── services/
│   │   ├── aiAgentService.js       # Gemini multi-key failover & chat service
│   │   ├── ratingsService.js       # Ratings API client
│   │   └── voiceEngine.js          # Speech synthesis / recognition engine
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── index.html
├── tailwind.config.js
└── vite.config.js                  # Includes local /api/ratings dev middleware
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your keys as needed:

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `VITE_GEMINI_API_KEYS` | Comma-separated Google Gemini API keys for round-robin load balancing & failover |
| `VITE_GEMINI_API_KEY` | Optional single Gemini API key fallback |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis / Vercel KV REST URL for persistent portfolio ratings |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis / Vercel KV REST token |

> **Note:** In local development (`npm run dev`), `vite.config.js` provides a built-in `/api/ratings` middleware that persists ratings to `.local/ratings.json` if Redis is not configured.

### 3. Run Locally

```bash
npm run dev
```

The app runs on `http://localhost:3000`.

### 4. Build & Preview

```bash
npm run build
npm run preview
```

---

## Links

- **Live Portfolio:** [govardhanyasani.vercel.app](https://govardhanyasani.vercel.app)
- **GitHub:** [github.com/govardhanprabhavathi](https://github.com/govardhanprabhavathi)
- **LinkedIn:** [linkedin.com/in/govardhan-yasani](https://www.linkedin.com/in/govardhan-yasani)
