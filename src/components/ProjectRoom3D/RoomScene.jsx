import React, { useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import ProjectDisplay from './ProjectDisplay';

import desk1 from '../../assets/projects/deskproject1.png';
import desk2 from '../../assets/projects/deskproject2.png';
import desk3 from '../../assets/projects/deskproject3.png';
import desk4 from '../../assets/projects/deskproject4.png';
import desk5 from '../../assets/projects/deskproject5.png';
import desk6 from '../../assets/projects/deskproject6.png';

import mob1 from '../../assets/projects/mobproject1.png';
import mob2 from '../../assets/projects/mobproject2.png';
import mob3 from '../../assets/projects/mobproject3.png';
import mob4 from '../../assets/projects/mobproject4.png';
import mob5 from '../../assets/projects/mobproject5.png';
import mob6 from '../../assets/projects/mobproject6.png';

export const PROJECTS_DATA = [
  {
    number: "01",
    name: "FISHERBOWL",
    slug: "fisherbowl",
    category: "AI System • Autonomous Triage",
    desc: "Autonomous AI email triage & prioritisation assistant built with Gmail API & Gemini 2.5 on Google Cloud Platform",
    tech: ["Gemini 2.5 Flash", "Gmail API", "GCP", "Agentic AI"],
    link: "https://fisherbowl.vercel.app",
    buttonLabel: "LIVE DEMO ↗",
    highlight: "95% Triage Efficiency • Autonomous Cleanups",
    deskImage: desk1,
    mobImage: mob1,
  },
  {
    number: "02",
    name: "PIXCROSS",
    slug: "pixcross",
    category: "Creative Agency • Web Engineering",
    desc: "Digital creative agency shipping 6+ high-performance web applications with Canvas 2D and modern micro-interactions.",
    tech: ["Vanilla ES6", "Canvas 2D", "CSS3 Bento", "Vercel / Cloudflare"],
    link: "https://www.pixcross.com",
    buttonLabel: "LIVE WEBSITE ↗",
    highlight: "6+ Production Web Applications",
    deskImage: desk2,
    mobImage: mob2,
  },
  {
    number: "03",
    name: "AIRMOUSE 2.0",
    slug: "airmouse-2",
    category: "Computer Vision • OS Interface",
    desc: "Zero-hardware gesture OS controller using 21-point hand tracking with sub-100ms latency at 30+ FPS.",
    tech: ["Python", "MediaPipe", "OpenCV", "Win32 API"],
    link: "https://github.com/govardhanprabhavathi/airmouse",
    buttonLabel: "GITHUB ↗",
    highlight: "30+ FPS Real-time Gesture Controller",
    deskImage: desk3,
    mobImage: mob3,
  },
  {
    number: "04",
    name: "PIXINSPECT",
    slug: "pixinspect",
    category: "Dev Tooling • Chrome Extension",
    desc: "Developer Tooling Chrome Extension with visual CSS isolation and GPT-4o component generation.",
    tech: ["Chrome Ext API", "OpenAI GPT-4o", "TypeScript", "Tailwind"],
    link: "https://github.com/govardhanprabhavathi/PixInspect",
    buttonLabel: "GITHUB ↗",
    highlight: "Sandboxed DOM Isolation • Instant React Output",
    deskImage: desk4,
    mobImage: mob4,
  },
  {
    number: "05",
    name: "VISIONGLOBE",
    slug: "visionglobe",
    category: "Spatial 3D • Interactive WebGL",
    desc: "Interactive spatial data visualizer with real-time 3D coordinate mapping and MediaPipe hand gesture manipulation.",
    tech: ["Three.js", "React Three Fiber", "GLSL Shaders", "Spatial UI"],
    link: "https://visionglobe.vercel.app",
    buttonLabel: "LIVE DEMO ↗",
    highlight: "60 FPS WebGL • Spatial Coordinates",
    deskImage: desk5,
    mobImage: mob5,
  },
  {
    number: "06",
    name: "VOYAGER AIRLINES",
    slug: "voyager-android-app",
    category: "Native Android • Flight Architecture",
    desc: "Production native Android flight booking system with seat matrix rendering, multi-city search, and offline DB caching.",
    tech: ["Kotlin Native", "Jetpack Compose", "Room DB", "Coroutines"],
    link: "https://github.com/govardhanprabhavathi/Voyager-Airlines",
    buttonLabel: "GITHUB ↗",
    highlight: "Native Kotlin • Jetpack Compose • Signed APK",
    deskImage: desk6,
    mobImage: mob6,
  }
];

export default function RoomScene({ scrollYProgress, isMobile }) {
  // Preload only the active device's 6 project textures
  useEffect(() => {
    PROJECTS_DATA.forEach((p) => {
      const src = isMobile ? p.mobImage : p.deskImage;
      if (src) useTexture.preload(src);
    });
  }, [isMobile]);
  // Completely Synchronized Flight Paths:
  // Desktop & Mobile both follow the same graceful cinematic S-curve corridor choreography:
  // Intro (Center High) -> 01 Left -> 02 Right -> 03 Left -> 04 Right -> 05 Left -> 06 Center Finale
  const { flightPath } = useMemo(() => {
    const waypoints = isMobile ? [
      new THREE.Vector3(0, 2.8, 10),       // 00: Entrance (High angle view down corridor)
      new THREE.Vector3(-0.6, 0.4, -18),   // 01: FisherBowl (Swoops down & left)
      new THREE.Vector3(0.7, 2.0, -36),    // 02: Pixcross (Climbs up & right)
      new THREE.Vector3(-0.7, -0.6, -54),  // 03: AirMouse 2.0 (Dives low & left)
      new THREE.Vector3(0.6, 1.2, -72),    // 04: PixInspect (Glides mid-right)
      new THREE.Vector3(-0.6, 2.4, -90),   // 05: VisionGlobe (Soars high-left)
      new THREE.Vector3(0, 0.4, -108),     // 06: Voyager (Descends centered into grand finale)
    ] : [
      new THREE.Vector3(0, 3.2, 10),       // 00: Entrance (High angle)
      new THREE.Vector3(-1.2, 0.4, -20),   // 01: FisherBowl (Swoops down & left)
      new THREE.Vector3(1.5, 2.2, -50),    // 02: Pixcross (Climbs up & right)
      new THREE.Vector3(-1.5, -0.6, -80),  // 03: AirMouse 2.0 (Dives low & left)
      new THREE.Vector3(1.4, 1.2, -110),   // 04: PixInspect (Glides mid-right)
      new THREE.Vector3(-1.2, 2.6, -140),  // 05: VisionGlobe (Soars high-left)
      new THREE.Vector3(0, 0.6, -170),     // 06: Voyager (Descends centered into grand finale)
    ];

    const curve = new THREE.CatmullRomCurve3(waypoints, false, 'centripetal', 0.5);

    return {
      flightPath: curve
    };
  }, [isMobile]);

  const currentCamPos = useMemo(() => new THREE.Vector3(), []);
  const currentLookAt = useMemo(() => new THREE.Vector3(), []);
  const targetCamPos = useMemo(() => new THREE.Vector3(), []);
  const targetLookAt = useMemo(() => new THREE.Vector3(), []);
  const tangent = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const rawProgress = scrollYProgress ? scrollYProgress.get() : 0;
    const p = Math.max(0, Math.min(1, rawProgress));

    // Sample current drone position along flight curve
    flightPath.getPoint(p, targetCamPos);

    // Look-ahead targeting (FPV drone looks forward along its flight curve)
    const lookAheadP = Math.min(1, p + 0.035);
    flightPath.getPoint(lookAheadP, targetLookAt);

    // Velocity tangent for clean drone banking
    flightPath.getTangent(p, tangent);

    // Exponential smoothing for buttery motion on 60/90/120Hz screens
    const smoothFactor = 1 - Math.exp(-8 * delta);
    currentCamPos.lerp(targetCamPos, smoothFactor);
    state.camera.position.copy(currentCamPos);

    currentLookAt.lerp(targetLookAt, smoothFactor);
    state.camera.lookAt(currentLookAt);

    // Subtle, clean drone banking roll
    const rollAngle = -tangent.x * 0.07;
    state.camera.rotation.z = rollAngle;
  });

  return (
    <group>
      {/* ========================================================================= */}
      {/* 00: ENTRANCE INTRO (NEGATIVE BLENDING EFFECT & PERFECT POSITIONING)        */}
      {/* ========================================================================= */}
      <group position={[isMobile ? -0.22 : 0, 1.4, 0]}>
        <Text
          position={[0, isMobile ? 0.7 : 0.8, 0]}
          fontSize={isMobile ? 0.95 : 1.4}
          color="#FFFFFF"
          anchorX="center"
          anchorY="middle"
          letterSpacing={-0.035}
          font="/fonts/Inter-800.ttf"
          sdfGlyphSize={256}
          outlineWidth={0}
          material-blending={THREE.CustomBlending}
          material-blendEquation={THREE.AddEquation}
          material-blendSrc={THREE.OneMinusDstColorFactor}
          material-blendDst={THREE.OneMinusSrcColorFactor}
        >
          Built So Far
        </Text>
        <Text
          position={[0, isMobile ? -0.15 : -0.2, 0]}
          fontSize={isMobile ? 0.22 : 0.26}
          color="#FFFFFF"
          anchorX="center"
          anchorY="middle"
          letterSpacing={-0.01}
          font="/fonts/Inter-500.ttf"
          sdfGlyphSize={256}
          outlineWidth={0}
          material-blending={THREE.CustomBlending}
          material-blendEquation={THREE.AddEquation}
          material-blendSrc={THREE.OneMinusDstColorFactor}
          material-blendDst={THREE.OneMinusSrcColorFactor}
        >
          with the same vibe
        </Text>
      </group>

      {/* ========================================================================= */}
      {/* 01: FISHERBOWL                                                            */}
      {/* Desktop: Left at [-4.6, 0.4, -20] | Mobile: Left at [-2.0, 0.4, -18]      */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[0]} 
        position={isMobile ? [-2.0, 0.4, -18] : [-4.6, 0.4, -20]} 
        rotation={isMobile ? [0, 0.18, 0] : [0, Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 02: PIXCROSS                                                              */}
      {/* Desktop: Right at [4.6, 2.0, -50] | Mobile: Right at [2.0, 2.0, -36]      */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[1]} 
        position={isMobile ? [2.0, 2.0, -36] : [4.6, 2.0, -50]} 
        rotation={isMobile ? [0, -0.18, 0] : [0, -Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 03: AIRMOUSE 2.0                                                          */}
      {/* Desktop: Left at [-4.6, -0.6, -80] | Mobile: Left at [-2.0, -0.6, -54]    */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[2]} 
        position={isMobile ? [-2.0, -0.6, -54] : [-4.6, -0.6, -80]} 
        rotation={isMobile ? [0, 0.18, 0] : [0, Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 04: PIXINSPECT                                                            */}
      {/* Desktop: Right at [4.6, 1.2, -110] | Mobile: Right at [2.0, 1.2, -72]     */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[3]} 
        position={isMobile ? [2.0, 1.2, -72] : [4.6, 1.2, -110]} 
        rotation={isMobile ? [0, -0.18, 0] : [0, -Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 05: VISIONGLOBE                                                           */}
      {/* Desktop: Left at [-4.6, 2.4, -140] | Mobile: Left at [-2.0, 2.4, -90]     */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[4]} 
        position={isMobile ? [-2.0, 2.4, -90] : [-4.6, 2.4, -140]} 
        rotation={isMobile ? [0, 0.18, 0] : [0, Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 06: VOYAGER                                                               */}
      {/* Desktop: Center at [0, 0.6, -170] | Mobile: Center at [0, 0.4, -108]      */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[5]} 
        position={isMobile ? [0, 0.4, -108] : [0, 0.6, -170]} 
        rotation={isMobile ? [0, 0, 0] : [0, 0, 0]}
        isMobile={isMobile}
      />

      {/* 3D Grid Floor */}
      <gridHelper 
        args={[300, 100, '#282830', '#0a0a0e']} 
        position={[0, -4.5, -90]} 
      />

      {/* 3D Grid Ceiling */}
      <gridHelper 
        args={[300, 100, '#1a1a20', '#060608']} 
        position={[0, 9.5, -90]} 
      />
    </group>
  );
}
