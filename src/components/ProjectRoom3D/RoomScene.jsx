import React, { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import ProjectDisplay from './ProjectDisplay';

import desk1 from '../../deskproject1.png';
import desk2 from '../../deskproject2.png';
import desk3 from '../../deskproject3.png';
import desk4 from '../../deskproject4.png';
import desk5 from '../../deskproject5.png';
import desk6 from '../../deskproject6.png';

import mob1 from '../../mobproject1.png';
import mob2 from '../../mobproject2.png';
import mob3 from '../../mobproject3.png';
import mob4 from '../../mobproject4.png';
import mob5 from '../../mobproject5.png';
import mob6 from '../../mobproject6.png';

export const PROJECTS_DATA = [
  {
    number: "01",
    name: "FISHERBOWL",
    slug: "fisherbowl",
    category: "AI System • Autonomous Triage",
    desc: "Autonomous AI email triage & prioritisation assistant built with Gmail API & Gemini 2.5 on Google Cloud Platform",
    tech: ["Gemini 2.5 Flash", "Gmail API", "GCP", "Agentic AI"],
    link: "https://gmail-asst.vercel.app",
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
  // Completely Independent Flight Paths:
  // Desktop: Exact deployed smooth curved flight path
  // Mobile: Alternating curvy FPV flight path (Right -> Left -> Right -> Left)
  const { flightPath } = useMemo(() => {
    const waypoints = isMobile ? [
      new THREE.Vector3(0, 2.2, 8),        // 00: Intro entrance centered high
      new THREE.Vector3(0, 1.4, 1),        // Intro glide through center
      new THREE.Vector3(1.2, 0.4, -16),    // 01: FisherBowl (Swoops right)
      new THREE.Vector3(-1.4, 1.8, -32),   // 02: Pixcross (Climbs high left)
      new THREE.Vector3(1.4, -0.6, -48),   // 03: AirMouse 2.0 (Dives low right)
      new THREE.Vector3(-1.3, 1.2, -64),   // 04: PixInspect (Glides mid left)
      new THREE.Vector3(1.3, 2.2, -80),    // 05: VisionGlobe (Soars high right)
      new THREE.Vector3(-1.2, 0.4, -96),   // 06: Voyager (Glides into left finale)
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
    const lookAheadP = Math.min(1, p + (isMobile ? 0.045 : 0.035));
    flightPath.getPoint(lookAheadP, targetLookAt);

    // Velocity tangent for clean drone banking
    flightPath.getTangent(p, tangent);

    // Exponential smoothing
    const smoothFactor = 1 - Math.exp(-7 * delta);
    currentCamPos.lerp(targetCamPos, smoothFactor);
    state.camera.position.copy(currentCamPos);

    currentLookAt.lerp(targetLookAt, smoothFactor);
    state.camera.lookAt(currentLookAt);

    // Drone banking roll
    const rollAngle = -tangent.x * (isMobile ? 0.10 : 0.08);
    state.camera.rotation.z = rollAngle;
  });

  return (
    <group>
      {/* ========================================================================= */}
      {/* 00: ENTRANCE INTRO (NEGATIVE BLENDING EFFECT & PERFECT CENTER)             */}
      {/* ========================================================================= */}
      <group position={[0, isMobile ? 1.2 : 1.4, 0]}>
        <Text
          position={[0, isMobile ? 0.6 : 0.8, 0]}
          fontSize={isMobile ? 0.85 : 1.4}
          color="#FFFFFF"
          anchorX="center"
          anchorY="middle"
          letterSpacing={-0.035}
          font="/fonts/Inter-800.ttf"
          sdfGlyphSize={64}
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
          fontSize={isMobile ? 0.20 : 0.26}
          color="#FFFFFF"
          anchorX="center"
          anchorY="middle"
          letterSpacing={-0.01}
          font="/fonts/Inter-500.ttf"
          sdfGlyphSize={64}
          outlineWidth={0}
          material-blending={THREE.CustomBlending}
          material-blendEquation={THREE.AddEquation}
          material-blendSrc={THREE.OneMinusDstColorFactor}
          material-blendDst={THREE.OneMinusSrcColorFactor}
        >
          Scroll through the Room
        </Text>
      </group>

      {/* ========================================================================= */}
      {/* 01: FISHERBOWL                                                            */}
      {/* Desktop: Left at [-4.6, 0.4, -20] | Mobile: Right at [1.0, 0.4, -16]     */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[0]} 
        position={isMobile ? [1.0, 0.4, -16] : [-4.6, 0.4, -20]} 
        rotation={isMobile ? [0, -0.16, 0] : [0, Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 02: PIXCROSS                                                              */}
      {/* Desktop: Right at [4.6, 2.0, -50] | Mobile: Left at [-1.0, 1.8, -32]      */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[1]} 
        position={isMobile ? [-1.0, 1.8, -32] : [4.6, 2.0, -50]} 
        rotation={isMobile ? [0, 0.16, 0] : [0, -Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 03: AIRMOUSE 2.0                                                          */}
      {/* Desktop: Left at [-4.6, -0.6, -80] | Mobile: Right at [1.0, -0.6, -48]    */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[2]} 
        position={isMobile ? [1.0, -0.6, -48] : [-4.6, -0.6, -80]} 
        rotation={isMobile ? [0, -0.16, 0] : [0, Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 04: PIXINSPECT                                                            */}
      {/* Desktop: Right at [4.6, 1.2, -110] | Mobile: Left at [-1.0, 1.2, -64]    */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[3]} 
        position={isMobile ? [-1.0, 1.2, -64] : [4.6, 1.2, -110]} 
        rotation={isMobile ? [0, 0.16, 0] : [0, -Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 05: VISIONGLOBE                                                           */}
      {/* Desktop: Left at [-4.6, 2.4, -140] | Mobile: Right at [1.0, 2.2, -80]    */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[4]} 
        position={isMobile ? [1.0, 2.2, -80] : [-4.6, 2.4, -140]} 
        rotation={isMobile ? [0, -0.16, 0] : [0, Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 06: VOYAGER                                                               */}
      {/* Desktop: Center at [0, 0.6, -170] | Mobile: Left at [-1.0, 0.4, -96]     */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[5]} 
        position={isMobile ? [-1.0, 0.4, -96] : [0, 0.6, -170]} 
        rotation={isMobile ? [0, 0.16, 0] : [0, 0, 0]}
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
