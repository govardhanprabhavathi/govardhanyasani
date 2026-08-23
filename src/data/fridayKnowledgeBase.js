/**
 * Friday's Knowledge Base & Grounding Architecture
 * 
 * Method 1: Grounded XML/Markdown Knowledge Base for Gemini LLM with Few-Shot Examples.
 * Method 2: High-Precision Deterministic Semantic QA Graph for 0ms / Offline Fallback.
 */

export const FRIDAY_KNOWLEDGE_DOC = `
<knowledge_base>
  <profile>
    <full_name>Yasani Venkata Siva Govardhan</full_name>
    <preferred_name>Govardhan Yasani</preferred_name>
    <roles>AI Architect, Full Stack Software Engineer, UI/UX Technologist</roles>
    <location>Bangalore, Karnataka, India</location>
    <education>B.Tech in Artificial Intelligence & Machine Learning (2023–2027) at M. S. Ramaiah University of Applied Sciences (RUAS), Bangalore</education>
    <email>govardhanprabhavathi@gmail.com</email>
    <phone>+91 7981869172</phone>
    <linkedin>linkedin.com/in/govardhan-yasani</linkedin>
    <github>github.com/govardhanprabhavathi</github>
    <agency>Pixcross (pixcross.com) - Founder & Lead Designer</agency>
  </profile>

  <technical_skills>
    <programming_languages>
      <language name="Python">Primary language for AI, computer vision (OpenCV, MediaPipe), backend APIs (Flask), and autonomous workflow agents (FisherBowl).</language>
      <language name="Java">Strong proficiency in Data Structures and Algorithms (DSA), Object-Oriented Programming (OOP) design patterns, and software architecture.</language>
      <language name="Kotlin">Native Android mobile development with Jetpack Compose, Coroutines, StateFlow, and MVVM architecture (Voyager Airlines app).</language>
      <language name="JavaScript">Modern ES6+, React 19, Node.js, Express, Chrome Extensions (Manifest V3), and DOM manipulation.</language>
      <language name="TypeScript">Full-stack type safety across React, Next.js 15, Three.js (VisionGlobe), and WebRTC applications (Air Canvas).</language>
      <language name="C++">Fundamental computer science, memory management, and algorithm implementation.</language>
      <language name="SQL">Relational database design, query optimization in PostgreSQL, MySQL, and SQLite (Room DB).</language>
    </programming_languages>

    <ai_and_ml>
      <item name="Gemini API">Gemini 2.5 Flash and 2.0 Flash for semantic classification, urgency evaluation, and email triage pipelines.</item>
      <item name="OpenAI">GPT-4o and gpt-4-turbo for reverse-engineering live DOM into React components (PixInspect) and resume parsing (HireNova AI).</item>
      <item name="MediaPipe">MediaPipe Tasks API and Hands for real-time 21 3D joint landmark extraction at 30+ FPS (AirMouse 2.0, VisionGlobe, Air Canvas).</item>
      <item name="OpenCV">Video frame capture, custom dashboard overlays, and image preprocessing in Python.</item>
      <item name="LangChain & Pinecone">Vector embeddings, semantic candidate ranking, and prompt chaining in HireNova AI.</item>
    </ai_and_ml>

    <fullstack_and_web>
      <item name="Frontend">React 19, Next.js 15 (App Router), Tailwind CSS v4, Framer Motion, Three.js, React Three Fiber, Zustand, Shadcn UI.</item>
      <item name="Backend">Node.js, Express, Python Flask, Gunicorn, REST APIs, Prisma ORM, Google Cloud Platform (GCP), Vercel.</item>
      <item name="Databases">PostgreSQL, MongoDB Atlas, Mongoose schemas, SQLite (Android Room DB).</item>
      <item name="Mobile">Native Android (Kotlin & Jetpack Compose), Capacitor (cross-platform APK builds).</item>
      <item name="Browser Extensions">Plasmo Framework, Chrome Manifest V3, Sandboxed DOM isolation (PixInspect).</item>
      <item name="Networking">PeerJS (WebRTC real-time multiplayer drawing in Air Canvas).</item>
    </fullstack_and_web>
  </technical_skills>

  <flagship_projects>
    <project name="FisherBowl (AI Mail Cleaner)">
      <purpose>Autonomous AI email triage system that eliminates inbox clutter and highlights priority threads.</purpose>
      <gemini_role>Google Gemini 2.5 Flash serves as the core reasoning engine, semantically classifying emails as PROMOTIONAL or IMPORTANT based on triage rules.</gemini_role>
      <beautifulsoup_role>BeautifulSoup4 parses raw email HTML to automatically detect and extract hidden unsubscribe links and tracking endpoints.</beautifulsoup_role>
      <gmail_api_role>Google API Client directly connects to Gmail REST API to read inbox messages, retrieve metadata, and trash unwanted emails.</gmail_api_role>
      <scheduler_role>APScheduler automates inbox cleanup every night at midnight as a background cron job.</scheduler_role>
      <backend_stack>Python Flask, Gunicorn, Google OAuth 2.0 on Google Cloud Platform.</backend_stack>
    </project>

    <project name="AirMouse & AirMouse 2.0">
      <purpose>Zero-hardware touchless mouse controller turning bare-hand gestures into OS actions using computer vision.</purpose>
      <mediapipe_role>MediaPipe Tasks API (mp.tasks.vision) extracts 21 3D spatial joint coordinates in real time at 30+ FPS with sub-100ms latency.</mediapipe_role>
      <smoothing_role>Exponential Moving Average (EMA) smoothing algorithm in utils/smoothing.py absorbs webcam tracking jitter for fluid cursor gliding.</smoothing_role>
      <pyautogui_role>PyAutoGUI translates mathematical coordinates into OS mouse movements, clicks, drags, and scrolling.</pyautogui_role>
      <packaging>AirMouse 2.0 is packaged as a standalone Windows executable (.exe).</packaging>
    </project>

    <project name="PixInspect">
      <purpose>Chrome developer extension to isolate CSS in sandboxed DOMs (~95% debugging time reduction) and harvest UI tokens.</purpose>
      <plasmo_role>Plasmo Framework handles Chrome Manifest V3 side panels, content scripts, and hot-reloading.</plasmo_role>
      <gpt4o_role>OpenAI GPT-4o pipeline takes live extracted CSS and DOM to reverse-engineer production-ready React and Tailwind components.</gpt4o_role>
      <dom_extraction>getComputedStyle captures exact CSS tokens, fonts, colors, and pseudo-elements.</dom_extraction>
    </project>

    <project name="VisionGlobe">
      <purpose>Interactive 3D Earth globe controlled via real-time webcam hand gestures.</purpose>
      <tech_stack>TypeScript, React Three Fiber (R3F), Three.js, MediaPipe Tasks, Zustand (zero-overhead gesture state sharing), and Lerp smoothing.</tech_stack>
    </project>

    <project name="Air Canvas">
      <purpose>Touchless 2D air sketching that inflates drawings into 3D balloon geometries with multiplayer collaboration.</purpose>
      <peerjs_role>PeerJS provides WebRTC peer-to-peer multiplayer synchronization via shareable room codes.</peerjs_role>
      <gsap_role>GSAP animates the expansion pulse when 2D sketches inflate into 3D balloons.</gsap_role>
    </project>

    <project name="VOYAGER Airlines App">
      <purpose>Native Android flight reservation app with interactive cabin seat maps and booking flows.</purpose>
      <kotlin_tech>100% Kotlin, Jetpack Compose, Material Design 3, MVVM Architecture, StateFlow for dynamic seat fare calculation, and Room SQLite DB.</kotlin_tech>
    </project>

    <project name="HireNova AI">
      <purpose>AI-powered candidate recruitment SaaS for digital marketing hiring.</purpose>
      <tech_stack>Next.js 15, React 19, TypeScript, OpenAI gpt-4-turbo, LangChain, Pinecone vector search for resume skill embeddings, Prisma ORM, PostgreSQL, Clerk auth, and Stripe billing.</tech_stack>
    </project>

    <project name="HealthTracker (GoFit)">
      <purpose>Full-stack fitness and nutrition dashboard wrapped into an Android APK with Capacitor.</purpose>
      <tech_stack>React, Vite, Tailwind CSS, Node.js, Express, MongoDB Atlas, and Capacitor native Android bridge.</tech_stack>
    </project>

    <project name="Pixcross Agency">
      <purpose>Creative design and web engineering agency (pixcross.com) delivering high-performance platforms like Andhra Treats e-commerce store.</purpose>
    </project>
  </flagship_projects>

  <leadership_and_community>
    <role title="President (2025–2026)">Rotaract Club of Bangalore Warriors (RID 3192), leading 60+ active members in community development.</role>
    <role title="Student Lead Coordinator (2024–Present)">NSS RUAS RTC, directing university-wide social welfare and blood donation campaigns.</role>
    <role title="Lead Graphic Designer">TEDxRUAS 2025 official branding and visual asset creation.</role>
  </leadership_and_community>
</knowledge_base>
`.trim();

/**
 * Few-Shot Training Examples for Gemini LLM
 */
export const FRIDAY_FEW_SHOT_EXAMPLES = `
<few_shot_examples>
  <example>
    <user>What are Govardhan's top AI projects?</user>
    <assistant>Govardhan's flagship AI projects include FisherBowl (an autonomous email triage assistant powered by Gemini 2.5 Flash on GCP), AirMouse 2.0 (a touchless gesture-controlled OS interface using MediaPipe 21-point tracking), PixInspect (a Chrome extension that reverse-engineers live CSS into React components via GPT-4o), VisionGlobe (an interactive 3D gesture Earth globe), and HireNova AI (an AI recruitment platform with Pinecone vector embeddings).</assistant>
  </example>
  <example>
    <user>Can he code in Java?</user>
    <assistant>Yes, Govardhan is proficient in Java, specifically for Object-Oriented Programming, Data Structures, and algorithm design.</assistant>
  </example>
  <example>
    <user>Can he code in Python?</user>
    <assistant>Yes, Python is Govardhan's primary language. He uses it extensively for computer vision with OpenCV and MediaPipe, building AI agents like FisherBowl, and backend APIs.</assistant>
  </example>
  <example>
    <user>Why did he use Gemini API in FisherBowl?</user>
    <assistant>In FisherBowl, Google Gemini 2.5 Flash is used as the core AI reasoning engine to analyze email subjects and snippets, classifying them into PROMOTIONAL or IMPORTANT categories based on semantic urgency.</assistant>
  </example>
  <example>
    <user>What is BeautifulSoup used for in FisherBowl?</user>
    <assistant>BeautifulSoup4 parses the raw HTML structure of promotional emails to automatically detect and extract hidden unsubscribe links and tracking URLs.</assistant>
  </example>
  <example>
    <user>How does smoothing work in AirMouse?</user>
    <assistant>AirMouse uses an Exponential Moving Average (EMA) algorithm in utils/smoothing.py along with adaptive frame skipping to absorb raw webcam tracking jitter and stabilize cursor movement.</assistant>
  </example>
  <example>
    <user>Who is Govardhan?</user>
    <assistant>Govardhan is an AI Architect, Software Engineer, and UI/UX Technologist based in Bangalore. He builds autonomous AI systems and computer vision applications like FisherBowl and AirMouse, while serving as President of the Rotaract Club of Bangalore Warriors.</assistant>
  </example>
  <example>
    <user>Who are you?</user>
    <assistant>I am Friday, Govardhan's personal AI assistant.</assistant>
  </example>
</few_shot_examples>
`.trim();

/**
 * Method 2: High-Precision Deterministic Semantic QA Lookup Table
 * Guarantees direct, specific answers even if API or network fails.
 */
export function lookupKnowledge(query) {
  if (!query) return null;
  const q = query.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();

  // 1. TOP AI PROJECTS / ALL PROJECTS (Handles "Top AI Projects", "What are Govardhan's top AI projects?", "AI projects", "projects")
  if (
    (q.includes('ai') && (q.includes('project') || q.includes('built') || q.includes('work') || q.includes('top'))) ||
    q.includes('top ai projects') ||
    q.includes('top projects') ||
    q.includes('all projects') ||
    q.includes('show me projects') ||
    q.includes('what projects') ||
    q.includes('list projects')
  ) {
    return "Govardhan's flagship AI projects include FisherBowl (an autonomous email triage assistant powered by Gemini 2.5 Flash on GCP), AirMouse 2.0 (a touchless gesture-controlled OS interface using MediaPipe 21-point tracking), PixInspect (a Chrome extension that reverse-engineers live CSS into React components via GPT-4o), VisionGlobe (an interactive 3D gesture Earth globe), and HireNova AI (an AI recruitment platform with Pinecone vector embeddings).";
  }

  // 2. Specific Language / Skill Queries
  if (q.includes('java') && !q.includes('script')) {
    return "Yes, Govardhan is proficient in Java, specifically for Object-Oriented Programming, Data Structures, and algorithm design.";
  }
  if (q.includes('python')) {
    return "Yes, Python is Govardhan's primary language. He uses it extensively for computer vision with OpenCV and MediaPipe, building AI agents like FisherBowl, and backend development.";
  }
  if (q.includes('kotlin') || (q.includes('android') && !q.includes('health'))) {
    return "Yes, Govardhan writes native Kotlin for Android with Jetpack Compose, Coroutines, and MVVM architecture, which he used to engineer the Voyager Airlines app.";
  }
  if (q.includes('typescript') || q.includes('ts')) {
    return "Yes, Govardhan uses TypeScript across modern full-stack web applications like HireNova AI, VisionGlobe, and Air Canvas for strict type safety.";
  }
  if (q.includes('react') || q.includes('next') || q.includes('frontend')) {
    return "Yes, Govardhan builds production web applications with React 19 and Next.js 15, used in HireNova AI and commercial client platforms at Pixcross.";
  }
  if (q.includes('c++') || q.includes('cpp')) {
    return "Yes, Govardhan has strong fundamentals in C++ for core data structures, memory management, and competitive programming.";
  }
  if (q.includes('sql') || q.includes('database') || q.includes('postgres') || q.includes('mongodb')) {
    return "Yes, Govardhan designs relational and NoSQL databases using PostgreSQL, MongoDB Atlas, SQLite Room DB, and Prisma ORM.";
  }
  if (q.includes('vision') || q.includes('opencv') || q.includes('mediapipe') || q.includes('gesture')) {
    return "Yes, Govardhan specializes in computer vision using MediaPipe Tasks API and OpenCV, having engineered gesture-controlled systems like AirMouse 2.0 and VisionGlobe.";
  }

  // 3. FisherBowl Specifics
  if (q.includes('fisher') || q.includes('bowl') || (q.includes('email') && (q.includes('clean') || q.includes('triage') || q.includes('agent')))) {
    if (q.includes('gemini') || q.includes('llm') || q.includes('ai')) {
      return "In FisherBowl, Google Gemini 2.5 Flash is used as the core reasoning engine to analyze incoming email subjects and snippets, classifying them into PROMOTIONAL or IMPORTANT based on semantic urgency.";
    }
    if (q.includes('beautifulsoup') || q.includes('soup') || q.includes('unsubscribe')) {
      return "BeautifulSoup4 is used in FisherBowl to parse the raw HTML code of promotional emails and automatically hunt down hidden unsubscribe links.";
    }
    if (q.includes('gmail') || q.includes('google api')) {
      return "The Google API Client connects directly to the Gmail REST API in FisherBowl to securely read unread inbox emails, fetch metadata, and trash unwanted spam.";
    }
    if (q.includes('scheduler') || q.includes('apscheduler') || q.includes('cron') || q.includes('midnight')) {
      return "APScheduler acts as the background task automation scheduler in FisherBowl, triggering the email cleanup and triage script automatically every night at midnight.";
    }
    return "FisherBowl is an autonomous AI email triage assistant Govardhan engineered using Google Gemini 2.5 Flash and the Gmail REST API on Google Cloud Platform to eliminate inbox clutter and highlight priority threads.";
  }

  // 4. AirMouse Specifics
  if (q.includes('airmouse') || q.includes('air mouse') || (q.includes('mouse') && q.includes('gesture'))) {
    if (q.includes('smooth') || q.includes('ema') || q.includes('jitter')) {
      return "AirMouse uses an Exponential Moving Average (EMA) smoothing algorithm in utils/smoothing.py along with adaptive frame skipping to absorb raw webcam tracking jitter and stabilize cursor movement.";
    }
    if (q.includes('mediapipe') || q.includes('landmark') || q.includes('21')) {
      return "MediaPipe Tasks API processes the live webcam stream in AirMouse to detect the hand and extract the exact 21 3D spatial joint coordinates in real time at over 30 frames per second.";
    }
    if (q.includes('pyautogui') || q.includes('os command')) {
      return "PyAutoGUI translates mathematical joint coordinates and gestures from AirMouse into direct operating system commands like moving the cursor, clicking, dragging, and scrolling.";
    }
    if (q.includes('exe') || q.includes('executable') || q.includes('windows')) {
      return "AirMouse 2.0 is packaged as a standalone Windows executable (.exe), allowing users to run the zero-hardware gesture controller directly on Windows without installing Python.";
    }
    return "AirMouse 2.0 is a zero-hardware gesture-controlled OS interface Govardhan built with Python, OpenCV, and MediaPipe, translating hand gestures into real-time mouse actions with sub-100 millisecond latency.";
  }

  // 5. PixInspect Specifics
  if (q.includes('pixinspect') || q.includes('pix inspect') || (q.includes('css') && q.includes('extension'))) {
    if (q.includes('gpt') || q.includes('openai') || q.includes('component')) {
      return "PixInspect connects to an OpenAI GPT-4o pipeline in its background script, taking live extracted CSS and DOM elements to automatically generate clean React and Tailwind CSS components.";
    }
    if (q.includes('plasmo')) {
      return "Plasmo Framework is used as the core Chrome extension build tool for PixInspect to manage Manifest V3 background service workers, side panels, and hot reloading.";
    }
    return "PixInspect is a Chrome developer extension Govardhan engineered to isolate and debug CSS in a sandboxed DOM, cutting debugging time by about 95 percent, with GPT-4o component harvesting.";
  }

  // 6. VisionGlobe & Air Canvas Specifics
  if (q.includes('visionglobe') || q.includes('vision globe') || (q.includes('globe') && q.includes('3d'))) {
    return "VisionGlobe is an interactive 3D Earth globe Govardhan built using TypeScript, React Three Fiber, Three.js, and MediaPipe, controlled via webcam hand gestures.";
  }
  if (q.includes('air canvas') || q.includes('aircanvas') || q.includes('balloon')) {
    if (q.includes('peer') || q.includes('webrtc') || q.includes('multiplayer')) {
      return "PeerJS provides WebRTC peer-to-peer multiplayer synchronization in Air Canvas, allowing users to share room codes and sync 3D drawings in real time.";
    }
    return "Air Canvas is a touchless drawing application Govardhan created with TypeScript, Three.js, and MediaPipe, inflating 2D hand drawings into 3D balloon geometries with real-time multiplayer.";
  }

  // 7. HireNova & Voyager Specifics
  if (q.includes('hirenova') || q.includes('hire nova') || q.includes('recruitment')) {
    return "HireNova AI is an AI-driven recruitment SaaS platform Govardhan engineered with Next.js 15, React 19, TypeScript, OpenAI gpt-4-turbo, LangChain, and Pinecone vector search.";
  }
  if (q.includes('voyager') || q.includes('airline') || q.includes('flight app')) {
    return "VOYAGER is a native Android flight booking application Govardhan engineered in 100 percent Kotlin using Jetpack Compose, MVVM architecture, Material Design 3, and Room Database.";
  }

  // 8. Leadership, Education & Contact
  if (q.includes('rotaract') || q.includes('president') || q.includes('nss') || q.includes('tedx') || q.includes('leadership')) {
    return "Govardhan is the President of the Rotaract Club of Bangalore Warriors (RID 3192) for 2025-2026, leading 60 plus active members. He is also the Student Lead Coordinator for NSS RUAS RTC and was the Lead Graphic Designer for TEDxRUAS 2025.";
  }
  if (q.includes('education') || q.includes('college') || q.includes('university') || q.includes('ruas') || q.includes('degree') || q.includes('btech')) {
    return "Govardhan is pursuing his B Tech in Artificial Intelligence and Machine Learning at M. S. Ramaiah University of Applied Sciences in Bangalore, graduating with the class of 2027.";
  }
  if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('hire') || q.includes('reach') || q.includes('linkedin') || q.includes('github')) {
    return "You can reach Govardhan directly via email at govardhanprabhavathi@gmail.com, by phone at plus 91 7981869172, or on LinkedIn at linkedin.com/in/govardhan-yasani.";
  }

  // 9. Identity Specifics
  if (q.includes('who are you') || q.includes('your name') || q.includes('what is your name')) {
    return "I am Friday, Govardhan's personal AI assistant.";
  }
  if (q.includes('who is govardhan') || q.includes('tell me about govardhan') || q.includes('tell everything about govardhan') || q.includes('about govardhan')) {
    return "Govardhan is an AI Architect, Software Engineer, and UI/UX Technologist based in Bangalore. He builds autonomous AI systems and computer vision applications like FisherBowl and AirMouse, while serving as President of the Rotaract Club of Bangalore Warriors.";
  }

  return "Govardhan is an AI Architect and Software Engineer from Bangalore building autonomous AI systems, computer vision tools, and modern web platforms. Ask me about his projects like FisherBowl or AirMouse, his technical stack, or his leadership.";
}
