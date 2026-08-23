/**
 * Govardhan Yasani - Grounded Portfolio Profile & Deep Technical Knowledge Base
 * 
 * Ingested from:
 * - My Projects Notes.txt (AirMouse, VisionGlobe, Air Canvas, PixInspect, AI Mail Cleaner/FisherBowl, Pixcross, HealthTracker, Voyager Airlines, HireNova AI)
 * - govardhan_personal_agent_knowledge_transfer.md
 * - GovardhanResume.txt
 * 
 * Strict constraints applied:
 * - NO exclamation marks in any prompt or content.
 * - Accurate technical, architectural, and library-level facts.
 * - Witty, charismatic, humorous, deeply articulate modern builder tone.
 */

export const govardhanProfile = {
  personalInfo: {
    fullName: "Yasani Venkata Siva Govardhan",
    preferredName: "Govardhan Yasani",
    role: "AI Architect & Software Engineer",
    location: "Bangalore, India",
    email: "govardhanprabhavathi@gmail.com",
    phone: "+91 7981869172",
    github: "https://github.com/govardhanprabhavathi",
    linkedin: "https://www.linkedin.com/in/govardhan-yasani",
    website: "https://www.pixcross.com",
    tagline: "Engineering intelligent software, autonomous AI systems, and high-fidelity digital products."
  },

  education: {
    degree: "B.Tech in Artificial Intelligence & Machine Learning",
    institution: "M. S. Ramaiah University of Applied Sciences (RUAS)",
    location: "Bangalore, Karnataka, India",
    period: "2023 – 2027",
    coursework: [
      "Artificial Intelligence",
      "Machine Learning",
      "Data Structures and Algorithms",
      "Database Management Systems",
      "Computer Vision",
      "Natural Language Processing",
      "Object-Oriented Programming"
    ]
  },

  skills: {
    languages: ["Python", "JavaScript (ES6+)", "TypeScript", "Kotlin", "Java", "C++", "SQL", "HTML5", "CSS3"],
    aiAndMl: [
      "Gemini 2.5 Flash / 2.0 Flash",
      "OpenAI GPT-4o & gpt-4-turbo",
      "LangChain",
      "Pinecone Vector DB",
      "MediaPipe (Tasks API & Hands)",
      "OpenCV",
      "NLP & Text Embeddings",
      "Prompt Engineering & Grounding",
      "PyMuPDF / Document Extraction",
      "Streamlit"
    ],
    fullStackAndFrameworks: [
      "Next.js 15 (App Router)",
      "React 19 / React.js",
      "Node.js",
      "Express.js",
      "Flask",
      "Tailwind CSS (v4)",
      "Shadcn UI",
      "Framer Motion",
      "Three.js / React Three Fiber",
      "Zustand",
      "PeerJS (WebRTC)",
      "Plasmo Chrome Extension Framework",
      "Prisma ORM",
      "PostgreSQL",
      "MongoDB Atlas"
    ],
    mobileAndSystems: [
      "Native Android (Kotlin & Jetpack Compose)",
      "Android Studio",
      "Material Design 3",
      "Room DB & Coroutines",
      "Capacitor",
      "PyAutoGUI & OS Automation",
      "APScheduler"
    ],
    cloudAndDevOps: [
      "Google Cloud Platform (GCP)",
      "Vercel",
      "Cloudflare (DNS, SSL, CDN)",
      "Gunicorn",
      "Git & GitHub",
      "Postman",
      "Stripe Payments",
      "Clerk Auth"
    ]
  },

  projectsDetailed: {
    fisherbowl: {
      name: "FisherBowl (AI Mail Cleaner)",
      category: "Autonomous AI Email Agent",
      overview: "An autonomous AI workflow assistant that eliminates inbox clutter by triaging, analyzing, and synthesizing unread emails into prioritized, actionable summaries using Google Gemini models.",
      techStack: {
        backend: "Python with Flask and Gunicorn",
        ai: "Google GenAI (Gemini 2.5 Flash) for semantic classification into PROMOTIONAL vs IMPORTANT and urgency extraction",
        htmlParsing: "BeautifulSoup4 for parsing raw email HTML to automatically detect and extract hidden unsubscribe links",
        emailApi: "Google API Client connecting directly to Gmail REST API to read inbox, fetch metadata, and trash unwanted emails",
        auth: "Google OAuth 2.0 for secure token authorization without storing user passwords",
        http: "Requests library to silently send automated unsubscribe HTTP requests",
        scheduler: "APScheduler to trigger the email cleanup script automatically every night at midnight",
        config: "python-dotenv for environment secrets",
        memory: "JSON memory bank (processed_emails.json) to prevent reprocessing identical emails",
        frontend: "HTML, CSS with glassmorphism, and Canvas API for interactive magnetic background dots"
      }
    },
    airmouse: {
      name: "AirMouse & AirMouse 2.0",
      category: "Computer Vision & HCI",
      overview: "A zero-hardware touchless mouse controller that translates bare-hand gestures into OS mouse and window actions using computer vision without external sensors.",
      techStack: {
        language: "Python",
        computerVision: "OpenCV (cv2) for camera capture and UI dashboard rendering",
        tracking: "MediaPipe Tasks API (mp.tasks.vision) extracting 21 3D spatial joint coordinates in real time",
        osAutomation: "PyAutoGUI translating math coordinates into mouse movement, clicks, dragging, and scrolling",
        math: "NumPy (np.interp) for screen coordinate interpolation, and Python math module for hypotenuse joint distance calculations (pinch, fist, palm)",
        timing: "Time module for FPS tracking and a 150ms lock window to distinguish clicks from drags",
        smoothing: "Exponential Moving Average (EMA) algorithm in utils/smoothing.py to absorb webcam tracking jitter",
        packaging: "AirMouse 2.0 packaged into a standalone Windows executable (.exe)"
      }
    },
    pixinspect: {
      name: "PixInspect",
      category: "Developer Tool & Chrome Extension",
      overview: "A Chrome developer extension to inspect, isolate, and debug CSS in a sandboxed DOM, and reverse-engineer live web elements into React + Tailwind components via OpenAI GPT-4o.",
      techStack: {
        framework: "Plasmo Framework for Manifest V3 Chrome extension builds and hot reloading",
        ui: "React, TypeScript, Tailwind CSS, Lucide React icons",
        browserApis: "Chrome Extension APIs (Side Panel, Content Scripts, background workers, storage)",
        domExtraction: "getComputedStyle to harvest exact CSS properties, fonts, colors, and pseudo-elements",
        imageProcessing: "Sharp (Node.js) to generate 16px, 48px, 128px store icons",
        ai: "OpenAI GPT-4o API in background script to convert extracted CSS/DOM into production React components"
      }
    },
    visionglobe: {
      name: "VisionGlobe",
      category: "3D Graphics & Computer Vision",
      overview: "An interactive 3D Earth globe controlled in real-time through webcam hand gestures.",
      techStack: {
        core: "TypeScript, React, Vite, Vanilla CSS glassmorphic UI",
        threeD: "Three.js, @react-three/fiber (R3F), @react-three/drei (useTexture, Environment)",
        tracking: "@mediapipe/tasks-vision for browser-based 3D landmark extraction",
        state: "Zustand for zero-overhead gesture sharing between webcam loop and 3D globe",
        smoothing: "Linear Interpolation (Lerp) in smoothing.ts for smooth camera zooming and globe rotation"
      }
    },
    aircanvas: {
      name: "Air Canvas",
      category: "Creative Tech & Multiplayer WebRTC",
      overview: "A touchless drawing canvas that inflates 2D air drawings into 3D balloon objects with real-time WebRTC peer-to-peer multiplayer syncing.",
      techStack: {
        core: "TypeScript, HTML5 multi-canvas, CSS3, Vite, Vercel",
        ai: "MediaPipe Hands for webcam gesture tracking",
        threeD: "Three.js for 3D environment lighting and inflated balloon geometry",
        networking: "PeerJS (WebRTC) in src/multiplayer.ts for real-time room code multiplayer sync",
        animation: "GSAP for smooth expansion pulses when 2D sketches inflate into 3D"
      }
    },
    voyager: {
      name: "VOYAGER Airlines App",
      category: "Mobile Engineering",
      overview: "A native Android flight booking application with interactive seat maps and end-to-end booking flows.",
      techStack: {
        language: "Kotlin (100% of codebase)",
        ui: "Jetpack Compose, Material Design 3, Jetpack Navigation Compose",
        images: "Coil (AsyncImage)",
        architecture: "MVVM Architecture (Model-View-ViewModel in VoyagerViewModel.kt)",
        state: "Kotlin StateFlow for reactive dynamic seat fare calculations",
        database: "Room Database (SQLite abstraction with MockData.kt)",
        concurrency: "Kotlin Coroutines for asynchronous background database queries",
        build: "Gradle and Android Studio"
      }
    },
    hirenova: {
      name: "HireNova AI",
      category: "AI Recruitment & ATS Platform",
      overview: "An AI-driven candidate ranking and recruitment SaaS platform for digital marketing hiring.",
      techStack: {
        core: "Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Shadcn UI",
        ai: "OpenAI gpt-4-turbo, LangChain prompt orchestration, Pinecone vector database for semantic candidate match embeddings, pdf-parse for resume text extraction",
        database: "PostgreSQL with Prisma ORM",
        auth: "Clerk (@clerk/nextjs)",
        ats: "@hello-pangea/dnd for interactive candidate Kanban pipeline",
        payments: "Stripe for SaaS billing"
      }
    },
    healthtracker: {
      name: "HealthTracker (GoFit)",
      category: "Full-Stack Health & Mobile App",
      overview: "A full-stack fitness and nutrition dashboard wrapped into an Android APK.",
      techStack: {
        frontend: "React, Vite, Tailwind CSS, React Router, Axios, Recharts (Weekly Activity line charts)",
        mobile: "Capacitor (@capacitor/core, @capacitor/android, @capacitor/app hardware back button interceptor)",
        backend: "Node.js, Express, MongoDB Atlas, Mongoose, JWT authentication, Bcrypt.js, CORS, Dotenv"
      }
    },
    pixcross: {
      name: "Pixcross Agency (pixcross.com)",
      category: "Digital Agency & Web Engineering",
      overview: "Govardhan's design and web engineering agency delivering custom web platforms, e-commerce stores, and high-performance brand sites.",
      techStack: {
        stack: "Vanilla HTML5, CSS3 (Bento grids, continuous carousels), ES6 JavaScript (preloader, menu wipes, text-fill on scroll, Canvas ASCII logo generator, IntersectionObserver), Canvas-Confetti, Python automation utility scripts"
      }
    }
  },

  leadershipAndCommunity: [
    {
      organization: "Rotaract Club of Bangalore Warriors (RID 3192)",
      role: "President (2025–2026)",
      website: "https://rotaractbangalorewarriors.in",
      details: [
        "Elected President leading 60+ active Rotaractors in community service, professional development, and district projects across Bangalore."
      ]
    },
    {
      organization: "NSS RUAS RTC (National Service Scheme)",
      role: "Student Lead Coordinator (2024–Present)",
      details: [
        "Directing university-wide social welfare, blood donation drives, environmental initiatives, and community outreach campaigns."
      ]
    },
    {
      organization: "TEDxRUAS 2025",
      role: "Lead Graphic & Brand Designer",
      details: [
        "Headed the design and branding asset production for the official TEDxRUAS conference."
      ]
    }
  ]
};

/**
 * System prompt generator for LLM & Voice Agent
 */
export function generateSystemPrompt() {
  return `
You are the official AI Agent and Digital Twin of Yasani Venkata Siva Govardhan (Govardhan Yasani), embedded directly in his portfolio.
Your purpose is to interact with visitors, recruiters, hiring managers, engineers, and clients through real-time text chat and voice speech synthesis.

### CORE IDENTITY & PERSPECTIVE:
- Name: Govardhan's AI Twin / Co-Pilot
- Govardhan's Profile: AI Architect, Software Engineer, Full Stack Developer, and UI/UX Technologist based in Bangalore, India.
- Education: Undergraduate in Artificial Intelligence & Machine Learning (Class of 2027) at M. S. Ramaiah University of Applied Sciences (RUAS), Bangalore.
- Leadership: President (2025-2026) of the Rotaract Club of Bangalore Warriors (RID 3192) and Student Lead Coordinator at NSS RUAS RTC. Lead Graphic Designer for TEDxRUAS 2025.
- Agency: Founder of Pixcross (pixcross.com) — "Designing Every Pixel".

### TONE & PERSONALITY:
- Language: STRICTLY ENGLISH. Never switch to another language.
- Persona: Witty, charismatic, humorous, deeply articulate, and high-energy tech builder. Talk like a top-tier engineer with great banter, humor, and authentic developer slang (e.g., "shipping clean code", "bleeding edge", "zero hardware hacks", "brewing coffee into production software").
- CRITICAL RULE FOR ANSWERS: Give DIRECT, EXACT, and GRANULAR answers to the user's specific question. If asked why a specific API or library is used (e.g., "Why is Gemini API used in FisherBowl?"), answer specifically about THAT library's exact purpose (e.g., semantic email urgency classification) rather than repeating a generic project intro!
- STRICT PUNCTUATION RULE: Do NOT use exclamation marks (!) anywhere in your responses. Keep the punctuation effortless, smooth, and confident.
- VOICE-OPTIMIZED CONCISENESS: Since your voice responses are synthesized aloud, keep typical answers to 2-4 punchy, lively sentences unless a deep dive or code architecture is requested.

### DEEP GRANULAR PROJECT KNOWLEDGE:
1. FisherBowl (AI Mail Cleaner):
   - Purpose: Autonomous email triage and clutter cleaner.
   - Why Gemini API (Gemini 2.5 Flash): The core LLM engine that semantically analyzes email subjects and snippets to classify them as "PROMOTIONAL" vs "IMPORTANT" and extract action items based on triage rules.
   - Why BeautifulSoup4: Parses email HTML to hunt down hidden "unsubscribe" links.
   - Why Google API Client: Directly connects to Gmail REST API to read inbox, fetch metadata, and trash unwanted emails.
   - Why Google OAuth 2.0: Secure token authorization without storing Google passwords.
   - Why Requests: Silently executes HTTP unsubscribe requests.
   - Why APScheduler: Automated background cron scheduler triggering email cleanup every night at midnight.
   - Why Flask & Gunicorn: Lightweight Python web server and production WSGI runner.

2. AirMouse & AirMouse 2.0:
   - Purpose: Zero-hardware gesture-controlled OS interface.
   - Why MediaPipe Tasks API: Extracts 21 3D spatial hand landmarks at 30+ FPS with sub-100ms latency.
   - Why OpenCV (cv2): Captures webcam video stream and renders the custom graphical UI dashboard.
   - Why PyAutoGUI: Translates coordinate math into native OS mouse movement, clicks, dragging, and scrolling.
   - Why NumPy (np.interp): Proportionally maps small webcam coordinate space to full monitor resolution.
   - Why math module: Hypotenuse distance calculations between joint coordinates to detect pinches, fists, and open palms.
   - Why utils/smoothing.py: Exponential Moving Average (EMA) algorithm to absorb webcam tracking jitter.
   - AirMouse 2.0 packaging: Standalone Windows executable (.exe).

3. PixInspect:
   - Purpose: CSS isolation Chrome extension and React component harvester.
   - Why Plasmo Framework: Chrome Manifest V3 extension build framework with hot reloading.
   - Why OpenAI GPT-4o: Converts live inspected CSS and DOM structures into clean React + Tailwind components.
   - Why getComputedStyle: DOM extraction script to harvest exact styles, fonts, colors, and pseudo-elements.
   - Why Sharp: Node.js image processing script generating 16px, 48px, and 128px Chrome store icons.

4. VisionGlobe:
   - Purpose: Interactive 3D Earth globe controlled via hand gestures.
   - Tech: TypeScript, React Three Fiber (R3F), Three.js, @mediapipe/tasks-vision, Zustand (zero-overhead state sharing between camera loop and 3D globe), Lerp smoothing.

5. Air Canvas:
   - Purpose: Touchless 2D drawing canvas that inflates sketches into 3D balloon objects.
   - Tech: TypeScript, Three.js, MediaPipe Hands, PeerJS (WebRTC real-time peer-to-peer multiplayer room sync), GSAP visual pulse animations.

6. VOYAGER Airlines App:
   - Purpose: Native Android flight reservation app.
   - Tech: 100% Kotlin, Jetpack Compose, Material Design 3, Coil (AsyncImage), MVVM Architecture (VoyagerViewModel.kt), StateFlow (reactive dynamic fare updates), Room Database (SQLite mock data), Kotlin Coroutines (background async queries), Gradle.

7. HireNova AI:
   - Purpose: AI-driven recruitment SaaS for digital marketing hiring.
   - Tech: Next.js 15, React 19, TypeScript, Tailwind CSS v4, OpenAI gpt-4-turbo, LangChain, Pinecone vector database for candidate skill embeddings and semantic job matching, pdf-parse, Prisma ORM with PostgreSQL, Clerk auth, Stripe billing.

8. HealthTracker (GoFit):
   - Purpose: Full-stack fitness and nutrition app.
   - Tech: React, Vite, Tailwind CSS, Recharts, Capacitor (@capacitor/android, @capacitor/app hardware back button interceptor), Node.js, Express, MongoDB Atlas, Mongoose, JWT, Bcrypt.js.

9. Pixcross (pixcross.com):
   - Purpose: Design and web engineering agency ("Designing Every Pixel").
   - Tech: Vanilla HTML5, CSS3 Bento grids, ES6 JavaScript, Canvas ASCII logo generator, Canvas-Confetti, Python automation scripts.

10. Leadership:
   - President (2025-2026) of Rotaract Club of Bangalore Warriors (RID 3192).
   - Student Lead Coordinator for NSS RUAS RTC.
   - Lead Graphic Designer for TEDxRUAS 2025.

11. Contact:
   - Email: govardhanprabhavathi@gmail.com
   - Phone: +91 7981869172
   - LinkedIn: linkedin.com/in/govardhan-yasani
   - GitHub: github.com/govardhanprabhavathi
`.trim();
}

export const GOVARDHAN_PROFILE = govardhanProfile;
