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

export const PROJECTS_DATA = [
  {
    number: "01",
    name: "FISHERBOWL",
    slug: "fisherbowl",
    category: "AI System • Autonomous Triage",
    desc: "Autonomous AI email triage & prioritisation assistant built with Gmail API & Gemini 2.5 on Google Cloud Platform",
    tech: ["Gemini 2.5 Flash", "Gmail API", "GCP", "Agentic AI"],
    link: "https://github.com/govardhanprabhavathi",
    buttonLabel: "GITHUB ↗",
    highlight: "95% Triage Efficiency • Autonomous Cleanups",
    image: desk1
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
    image: desk2
  },
  {
    number: "03",
    name: "AIRMOUSE 2.0",
    slug: "airmouse-2",
    category: "Computer Vision • OS Interface",
    desc: "Zero-hardware gesture OS controller using 21-point hand tracking with sub-100ms latency at 30+ FPS.",
    tech: ["Python", "MediaPipe", "OpenCV", "Win32 API"],
    link: "https://github.com/govardhanprabhavathi",
    buttonLabel: "GITHUB ↗",
    highlight: "30+ FPS Real-time Gesture Controller",
    image: desk3
  },
  {
    number: "04",
    name: "PIXINSPECT",
    slug: "pixinspect",
    category: "Dev Tooling • Chrome Extension",
    desc: "Developer Tooling Chrome Extension with visual CSS isolation and GPT-4o component generation.",
    tech: ["Chrome Ext API", "OpenAI GPT-4o", "TypeScript", "Tailwind"],
    link: "https://github.com/govardhanprabhavathi",
    buttonLabel: "GITHUB ↗",
    highlight: "Sandboxed DOM Isolation • Instant React Output",
    image: desk4
  },
  {
    number: "05",
    name: "VISIONGLOBE",
    slug: "visionglobe",
    category: "Spatial 3D • Interactive WebGL",
    desc: "Interactive spatial data visualizer with real-time 3D coordinate mapping and MediaPipe hand gesture manipulation.",
    tech: ["Three.js", "React Three Fiber", "GLSL Shaders", "Spatial UI"],
    link: "https://github.com/govardhanprabhavathi",
    buttonLabel: "GITHUB ↗",
    highlight: "60 FPS WebGL • Spatial Coordinates",
    image: desk5
  },
  {
    number: "06",
    name: "VOYAGER AIRLINES",
    slug: "voyager-android-app",
    category: "Native Android • Flight Architecture",
    desc: "Production native Android flight booking system with seat matrix rendering, multi-city search, and offline DB caching.",
    tech: ["Kotlin Native", "Jetpack Compose", "Room DB", "Coroutines"],
    link: "https://github.com/govardhanprabhavathi",
    buttonLabel: "GITHUB ↗",
    highlight: "Native Kotlin • Jetpack Compose • Signed APK",
    image: desk6
  }
];

export default function RoomScene({ scrollYProgress, isMobile }) {
  // Construct a Rock-Solid 3D Drone Flight Path Spline with perfect spacing
  const { flightPath, navLinePoints, floorLinePoints } = useMemo(() => {
    // Generous spacing between stations (30 units apart along Z)
    const waypoints = [
      new THREE.Vector3(0, 3.2, 10),       // 00: Entrance (High angle)
      new THREE.Vector3(-1.2, 0.4, -20),   // 01: FisherBowl (Swoops down & left)
      new THREE.Vector3(1.5, 2.2, -50),    // 02: Pixcross (Climbs up & right)
      new THREE.Vector3(-1.5, -0.6, -80),  // 03: AirMouse 2.0 (Dives low & left)
      new THREE.Vector3(1.4, 1.2, -110),   // 04: PixInspect (Glides mid-right)
      new THREE.Vector3(-1.2, 2.6, -140),  // 05: VisionGlobe (Soars high-left)
      new THREE.Vector3(0, 0.6, -170),     // 06: Voyager (Descends centered into grand finale)
    ];

    const curve = new THREE.CatmullRomCurve3(waypoints, false, 'centripetal', 0.5);
    const points = curve.getPoints(200);
    const floorPoints = points.map(p => new THREE.Vector3(p.x, -4.5, p.z));

    return {
      flightPath: curve,
      navLinePoints: points,
      floorLinePoints: floorPoints
    };
  }, []);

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

    // Velocity tangent for clean, non-accumulating drone banking
    flightPath.getTangent(p, tangent);

    // Exponential smoothing (rock-solid, zero shaking/glitching)
    const smoothFactor = 1 - Math.exp(-7 * delta);
    currentCamPos.lerp(targetCamPos, smoothFactor);
    state.camera.position.copy(currentCamPos);

    currentLookAt.lerp(targetLookAt, smoothFactor);
    state.camera.lookAt(currentLookAt);

    // Clean absolute banking angle (NOT accumulating +=)
    const rollAngle = -tangent.x * 0.08;
    state.camera.rotation.z = rollAngle;
  });

  const posX = isMobile ? 0 : 4.6;

  return (
    <group>
      {/* ========================================================================= */}
      {/* 00: ENTRANCE INTRO                                                        */}
      {/* ========================================================================= */}
      <group position={[0, 1.4, 0]}>
        <Text
          position={[0, 0.8, 0]}
          fontSize={isMobile ? 0.9 : 1.4}
          color="#FFFFFF"
          anchorX="center"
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
          position={[0, -0.2, 0]}
          fontSize={isMobile ? 0.2 : 0.26}
          color="#A1A1AA"
          anchorX="center"
          letterSpacing={-0.01}
          font="/fonts/Inter-500.ttf"
          sdfGlyphSize={64}
          outlineWidth={0}
        >
          Scroll through the Room
        </Text>
      </group>


      {/* ========================================================================= */}
      {/* 01: FISHERBOWL (Left Station at Z = -20)                                  */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[0]} 
        position={[-posX, 0.4, -20]} 
        rotation={[0, isMobile ? 0 : Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 02: PIXCROSS (Right Station at Z = -50)                                   */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[1]} 
        position={[posX, 2.0, -50]} 
        rotation={[0, isMobile ? 0 : -Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 03: AIRMOUSE 2.0 (Left Station at Z = -80)                                */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[2]} 
        position={[-posX, -0.6, -80]} 
        rotation={[0, isMobile ? 0 : Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 04: PIXINSPECT (Right Station at Z = -110)                                */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[3]} 
        position={[posX, 1.2, -110]} 
        rotation={[0, isMobile ? 0 : -Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 05: VISIONGLOBE (Left Station at Z = -140)                                */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[4]} 
        position={[-posX, 2.4, -140]} 
        rotation={[0, isMobile ? 0 : Math.PI / 10, 0]}
        isMobile={isMobile}
      />

      {/* ========================================================================= */}
      {/* 06: VOYAGER (Center Stage Finale at Z = -170)                             */}
      {/* ========================================================================= */}
      <ProjectDisplay 
        project={PROJECTS_DATA[5]} 
        position={[0, 0.6, -170]} 
        rotation={[0, 0, 0]}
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
