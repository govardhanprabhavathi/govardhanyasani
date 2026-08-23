/**
 * Friday's Grounded Knowledge Base & High-Precision Semantic Reasoning Engine
 * 
 * Provides structured, intelligent, and deeply factual answers for every technical question,
 * project detail, architectural rationale, and capability inquiry.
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
    <linkedin>https://www.linkedin.com/in/govardhan-yasani</linkedin>
    <github>https://github.com/govardhanprabhavathi</github>
    <agency>Pixcross (pixcross.com) - Founder & Lead Designer</agency>
  </profile>

  <flagship_projects>
    <project name="FisherBowl (AI Mail Cleaner)">
      <purpose>Autonomous AI email triage system that eliminates inbox clutter, evaluates urgency, and highlights priority threads.</purpose>
      <gemini_role>Google Gemini 2.5 Flash acts as the core reasoning engine to read email subjects and body snippets, semantically classifying emails as PROMOTIONAL or IMPORTANT based on custom triage rules.</gemini_role>
      <beautifulsoup_role>BeautifulSoup4 parses raw HTML code of promotional emails to automatically detect and extract hidden unsubscribe links and tracking URLs.</beautifulsoup_role>
      <gmail_api_role>Google API Client directly connects to Gmail REST API to read inbox messages, retrieve metadata, and trash unwanted spam without manual user intervention.</gmail_api_role>
      <scheduler_role>APScheduler automates inbox cleanup every night at midnight as a background cron task.</scheduler_role>
      <backend_stack>Python with Flask, Gunicorn, Google OAuth 2.0 on Google Cloud Platform.</backend_stack>
    </project>

    <project name="AirMouse & AirMouse 2.0">
      <purpose>Zero-hardware touchless mouse controller turning bare-hand gestures into OS actions using computer vision with sub-100ms latency.</purpose>
      <mediapipe_role>MediaPipe Tasks API (mp.tasks.vision) extracts 21 3D spatial joint coordinates in real time at over 30 frames per second.</mediapipe_role>
      <smoothing_role>Exponential Moving Average (EMA) smoothing algorithm in utils/smoothing.py absorbs webcam tracking jitter for fluid cursor movement.</smoothing_role>
      <pyautogui_role>PyAutoGUI translates mathematical coordinates and gestures into OS mouse movements, clicks, drags, and scrolling.</pyautogui_role>
      <numpy_role>NumPy (np.interp) proportionally maps camera coordinates to full monitor resolution and generates the UI dashboard canvas.</numpy_role>
      <packaging>AirMouse 2.0 is packaged as a standalone Windows executable (.exe).</packaging>
    </project>

    <project name="PixInspect">
      <purpose>Chrome developer extension to isolate and debug CSS in sandboxed DOMs (~95% debugging time reduction) and reverse-engineer live elements into React components.</purpose>
      <plasmo_role>Plasmo Framework handles Chrome Manifest V3 side panels, content scripts, and hot-reloading.</plasmo_role>
      <gpt4o_role>OpenAI GPT-4o pipeline takes live extracted CSS and DOM to generate production-ready React and Tailwind components.</gpt4o_role>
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
</knowledge_base>
`.trim();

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
    <user>Who is Govardhan?</user>
    <assistant>Govardhan is an AI Architect, Software Engineer, and UI/UX Technologist based in Bangalore. He builds autonomous AI systems and computer vision applications like FisherBowl and AirMouse, while serving as President of the Rotaract Club of Bangalore Warriors.</assistant>
  </example>
</few_shot_examples>
`.trim();

/**
 * Structured Knowledge Lookup Engine
 * Returns rich, precise, structured answers with ZERO generic boilerplate.
 */
export function lookupKnowledge(query) {
  if (!query) return null;
  const q = query.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();

  // 1. TOP AI PROJECTS & ALL PROJECTS
  if (
    (q.includes('ai') && (q.includes('project') || q.includes('built') || q.includes('work') || q.includes('top'))) ||
    q.includes('top ai projects') ||
    q.includes('top projects') ||
    q.includes('all projects') ||
    q.includes('show me projects') ||
    q.includes('what projects') ||
    q.includes('list projects') ||
    q.includes('what has he built') ||
    q.includes('what did he make')
  ) {
    return "Govardhan's flagship AI projects include:\n• FisherBowl: Autonomous AI email triage assistant using Google Gemini 2.5 Flash and the Gmail API on GCP.\n• AirMouse 2.0: Touchless gesture-controlled OS interface using MediaPipe 21-point hand tracking and PyAutoGUI.\n• PixInspect: Chrome extension powered by GPT-4o that reverse-engineers live DOM and CSS into React components.\n• VisionGlobe: 3D interactive gesture-controlled Earth globe built with Three.js and React Three Fiber.\n• HireNova AI: Digital recruitment platform featuring Pinecone vector search and LangChain prompt orchestration.";
  }

  // 2. SPECIFIC PROGRAMMING LANGUAGES
  if (q.includes('python')) {
    return "Yes, Python is Govardhan's primary language. He uses it extensively for computer vision with OpenCV and MediaPipe, building AI agents like FisherBowl, and developing backend REST APIs with Flask.";
  }
  if (q.includes('java') && !q.includes('script')) {
    return "Yes, Govardhan is proficient in Java, specifically for Object-Oriented Programming (OOP) design patterns, Data Structures, and algorithm implementation.";
  }
  if (q.includes('kotlin') || (q.includes('android') && (q.includes('app') || q.includes('code') || q.includes('voyager')))) {
    return "Yes, Govardhan writes native Kotlin for Android with Jetpack Compose, Coroutines, StateFlow, and MVVM architecture, which he used to build the full-stack Voyager Airlines app.";
  }
  if (q.includes('typescript') || q.includes('ts')) {
    return "Yes, Govardhan uses TypeScript across modern full-stack web applications like HireNova AI, VisionGlobe, and Air Canvas to ensure strict type safety.";
  }
  if (q.includes('react') || q.includes('next') || q.includes('frontend')) {
    return "Yes, Govardhan builds production web applications with React 19 and Next.js 15, used in HireNova AI, HealthTracker, and commercial client platforms at Pixcross.";
  }
  if (q.includes('javascript') || q.includes('js')) {
    return "Yes, Govardhan has deep proficiency in modern JavaScript (ES6+), utilizing it for React architectures, Node.js backends, and Chrome extension development.";
  }
  if (q.includes('c++') || q.includes('cpp')) {
    return "Yes, Govardhan has strong fundamentals in C++ for core data structures, memory management, and competitive programming.";
  }
  if (q.includes('sql') || q.includes('database') || q.includes('postgres') || q.includes('mongodb')) {
    return "Yes, Govardhan designs relational and NoSQL databases using PostgreSQL, MongoDB Atlas, SQLite Room DB, and Prisma ORM.";
  }
  if (q.includes('computer vision') || q.includes('opencv') || q.includes('mediapipe') || q.includes('gesture')) {
    return "Yes, Govardhan specializes in computer vision using MediaPipe Tasks API and OpenCV, having engineered gesture-controlled systems like AirMouse 2.0 and VisionGlobe.";
  }
  if (q.includes('ui') || q.includes('ux') || q.includes('design') || q.includes('figma')) {
    return "Yes, Govardhan is a skilled UI/UX designer and technologist proficient in Figma and Tailwind CSS, having served as Lead Designer for TEDxRUAS 2025 and founding Pixcross Agency.";
  }
  if (q.includes('backend') || q.includes('node') || q.includes('express') || q.includes('flask') || q.includes('api')) {
    return "Yes, Govardhan engineers backends and REST APIs using Node.js, Express, Python Flask, and Prisma ORM, integrated with MongoDB, PostgreSQL, and Google Cloud Platform.";
  }

  // 3. FISHERBOWL / AI MAIL CLEANER
  if (q.includes('fisher') || q.includes('bowl') || (q.includes('email') && (q.includes('clean') || q.includes('triage') || q.includes('agent')))) {
    if (q.includes('gemini') || q.includes('llm') || q.includes('ai')) {
      return "In FisherBowl, Google Gemini 2.5 Flash is used as the core reasoning engine to analyze incoming email subjects and body snippets, classifying them into PROMOTIONAL or IMPORTANT categories based on semantic urgency.";
    }
    if (q.includes('beautifulsoup') || q.includes('soup') || q.includes('unsubscribe') || q.includes('html')) {
      return "BeautifulSoup4 is used in FisherBowl to parse the raw HTML structure of promotional emails, specifically hunting down hidden unsubscribe links and tracking endpoints to automatically opt the user out.";
    }
    if (q.includes('gmail') || q.includes('google api') || q.includes('trash')) {
      return "The Google API Client connects directly to the Gmail REST API in FisherBowl to securely read unread inbox emails, fetch sender metadata, and permanently trash unwanted spam.";
    }
    if (q.includes('scheduler') || q.includes('apscheduler') || q.includes('cron') || q.includes('midnight') || q.includes('automation')) {
      return "APScheduler acts as the background task automation scheduler in FisherBowl, triggering the email cleanup and triage script automatically every night at midnight without requiring manual clicks.";
    }
    if (q.includes('oauth') || q.includes('auth') || q.includes('security')) {
      return "Google OAuth 2.0 provides secure token-based authorization for FisherBowl to access your Gmail inbox without ever storing or compromising user Google passwords.";
    }
    return "FisherBowl is an autonomous AI email triage assistant Govardhan engineered using Google Gemini 2.5 Flash and the Gmail REST API on Google Cloud Platform to eliminate inbox clutter and highlight priority threads.";
  }

  // 4. AIRMOUSE & AIRMOUSE 2.0
  if (q.includes('airmouse') || q.includes('air mouse') || (q.includes('mouse') && q.includes('gesture'))) {
    if (q.includes('smooth') || q.includes('ema') || q.includes('jitter') || q.includes('moving average')) {
      return "AirMouse uses an Exponential Moving Average (EMA) smoothing algorithm in utils/smoothing.py along with adaptive frame skipping to absorb raw webcam tracking jitter and stabilize cursor movement.";
    }
    if (q.includes('mediapipe') || q.includes('landmark') || q.includes('21') || q.includes('joint')) {
      return "MediaPipe Tasks API (mp.tasks.vision) processes the live webcam stream in AirMouse to detect the hand and extract the exact 21 3D spatial joint coordinates in real time at over 30 frames per second.";
    }
    if (q.includes('pyautogui') || q.includes('os command') || q.includes('click') || q.includes('drag') || q.includes('scroll')) {
      return "PyAutoGUI translates mathematical joint coordinates and gestures from AirMouse into direct operating system commands like moving the cursor, clicking, dragging, and scrolling.";
    }
    if (q.includes('numpy') || q.includes('interp') || q.includes('resolution')) {
      return "NumPy (np.interp) proportionally maps the small webcam coordinate frame to your full monitor resolution, and generates the blank white canvas for the graphical user interface.";
    }
    if (q.includes('exe') || q.includes('executable') || q.includes('windows') || q.includes('standalone')) {
      return "AirMouse 2.0 is packaged as a standalone Windows executable (.exe), allowing users to run the zero-hardware gesture controller directly on Windows without installing Python.";
    }
    return "AirMouse 2.0 is a zero-hardware gesture-controlled OS interface Govardhan built with Python, OpenCV, and MediaPipe, translating hand gestures into real-time mouse actions with sub-100 millisecond latency.";
  }

  // 5. PIXINSPECT
  if (q.includes('pixinspect') || q.includes('pix inspect') || (q.includes('css') && (q.includes('extension') || q.includes('sandbox')))) {
    if (q.includes('gpt') || q.includes('openai') || q.includes('component') || q.includes('react')) {
      return "PixInspect connects to an OpenAI GPT-4o pipeline in its background script, taking live extracted CSS and DOM elements to automatically generate clean React and Tailwind CSS components.";
    }
    if (q.includes('plasmo') || q.includes('manifest')) {
      return "Plasmo Framework is used as the core Chrome extension build tool for PixInspect to manage Manifest V3 background service workers, side panels, and hot reloading.";
    }
    if (q.includes('debug') || q.includes('95') || q.includes('isolate')) {
      return "PixInspect isolates user-authored CSS in a sandboxed DOM environment, eliminating stylesheet conflicts and reducing CSS debugging turnaround time by approximately 95 percent.";
    }
    return "PixInspect is a Chrome developer extension Govardhan engineered to isolate and debug CSS in a sandboxed DOM, cutting debugging time by about 95 percent, with GPT-4o component harvesting.";
  }

  // 6. VISIONGLOBE & AIR CANVAS
  if (q.includes('visionglobe') || q.includes('vision globe') || (q.includes('globe') && q.includes('3d'))) {
    if (q.includes('zustand')) {
      return "Zustand provides zero-overhead state management in VisionGlobe, sharing hand positions instantly between the webcam loop and the 3D globe without triggering React re-renders.";
    }
    return "VisionGlobe is an interactive 3D Earth globe Govardhan built using TypeScript, React Three Fiber, Three.js, and MediaPipe, controlled via webcam hand gestures.";
  }
  if (q.includes('air canvas') || q.includes('aircanvas') || q.includes('balloon')) {
    if (q.includes('peer') || q.includes('webrtc') || q.includes('multiplayer')) {
      return "PeerJS provides WebRTC peer-to-peer multiplayer synchronization in Air Canvas, allowing users to share room codes and sync 3D drawings in real time.";
    }
    return "Air Canvas is a touchless drawing application Govardhan created with TypeScript, Three.js, and MediaPipe, inflating 2D hand drawings into 3D balloon geometries with real-time multiplayer.";
  }

  // 7. HIRENOVA & VOYAGER
  if (q.includes('hirenova') || q.includes('hire nova') || q.includes('recruitment') || q.includes('ats')) {
    if (q.includes('pinecone') || q.includes('vector') || q.includes('embedding')) {
      return "Pinecone vector database is used in HireNova AI to store candidate skill embeddings and perform semantic similarity searches for instant job-candidate matching.";
    }
    return "HireNova AI is an AI-driven recruitment SaaS platform Govardhan engineered with Next.js 15, React 19, TypeScript, OpenAI gpt-4-turbo, LangChain, and Pinecone vector search.";
  }
  if (q.includes('voyager') || q.includes('airline') || q.includes('flight')) {
    if (q.includes('stateflow')) {
      return "In Voyager, Kotlin StateFlow dynamically tracks selected seats and passenger counts, updating the total booking fare reactively the exact millisecond a seat is tapped.";
    }
    return "VOYAGER is a native Android flight booking application Govardhan engineered in 100 percent Kotlin using Jetpack Compose, MVVM architecture, Material Design 3, and Room Database.";
  }

  // 8. HEALTHTRACKER & PIXCROSS
  if (q.includes('healthtracker') || q.includes('health tracker') || q.includes('gofit')) {
    return "HealthTracker is a full-stack fitness and nutrition app Govardhan built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB Atlas, and Capacitor for native Android deployment.";
  }
  if (q.includes('pixcross') || q.includes('agency') || q.includes('andhra treats')) {
    return "Pixcross is Govardhan's creative design and web engineering agency (pixcross.com), delivering high-performance platforms like the Andhra Treats e-commerce store.";
  }

  // 9. LEADERSHIP, EDUCATION & CONTACT
  if (q.includes('rotaract') || q.includes('president') || q.includes('nss') || q.includes('tedx') || q.includes('leadership') || q.includes('community')) {
    return "Govardhan is the President of the Rotaract Club of Bangalore Warriors (RID 3192) for 2025-2026, leading 60 plus active members. He is also the Student Lead Coordinator for NSS RUAS RTC and was Lead Graphic Designer for TEDxRUAS 2025.";
  }
  if (q.includes('education') || q.includes('college') || q.includes('university') || q.includes('ruas') || q.includes('degree') || q.includes('btech')) {
    return "Govardhan is pursuing his B Tech in Artificial Intelligence and Machine Learning at M. S. Ramaiah University of Applied Sciences in Bangalore, graduating with the class of 2027.";
  }
  if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('hire') || q.includes('reach') || q.includes('linkedin') || q.includes('github') || q.includes('freelance') || q.includes('resume')) {
    return "You can reach Govardhan directly via email at govardhanprabhavathi@gmail.com, by phone at plus 91 7981869172, or on LinkedIn at linkedin.com/in/govardhan-yasani. His code repositories are available on GitHub at github.com/govardhanprabhavathi.";
  }

  // 10. IDENTITY SPECIFICS
  if (q.includes('who are you') || q.includes('your name') || q.includes('what is your name')) {
    return "I am Friday, Govardhan's personal AI assistant.";
  }
  if (q.includes('who is govardhan') || q.includes('tell me about govardhan') || q.includes('tell everything about govardhan') || q.includes('about govardhan')) {
    return "Govardhan is an AI Architect, Software Engineer, and UI/UX Technologist based in Bangalore. He builds autonomous AI systems and computer vision applications like FisherBowl and AirMouse, while serving as President of the Rotaract Club of Bangalore Warriors.";
  }

  // 11. GENERAL CAPABILITY
  return "Govardhan is an AI Architect and Software Engineer from Bangalore specializing in autonomous AI agents (FisherBowl), computer vision interfaces (AirMouse 2.0), full-stack web platforms (React, Next.js), and mobile engineering (Kotlin Android). What specific project or skill would you like to explore?";
}
