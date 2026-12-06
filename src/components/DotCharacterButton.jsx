import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import * as THREE from 'three';

/**
 * Generates seamless procedural felt/plush textures (color, bump, roughness)
 * on an offscreen canvas for a realistic soft-fuzzy ChatGPT Dots surface finish.
 */
function createPlushTextures(baseHex, accentHex) {
  const size = 256;

  // Color + micro-fiber canvas
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  // Bump + micro-fuzz canvas
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random generator so texture is consistent
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Layer thousands of tiny multi-angled plush fibers
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = rand() * Math.PI * 2;
    const len = 1.8 + rand() * 3.8;
    const dx = Math.cos(angle) * len;
    const dy = Math.sin(angle) * len;

    const shade = rand();
    cCtx.strokeStyle = shade > 0.55 ? accentHex : 'rgba(0, 32, 115, 0.16)';
    cCtx.globalAlpha = shade > 0.55 ? 0.14 : 0.12;
    cCtx.lineWidth = 0.8 + rand() * 0.9;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + dx, y + dy);
    cCtx.stroke();

    const bumpVal = Math.floor(85 + rand() * 165);
    bCtx.strokeStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
    bCtx.globalAlpha = 0.55;
    bCtx.lineWidth = 0.9 + rand() * 1.1;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + dx, y + dy);
    bCtx.stroke();
  }

  // Soft pore stippling for realistic tactile felt depth
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.1;
    const v = rand() > 0.5 ? 235 : 55;
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.globalAlpha = 0.25;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(3, 3);
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

function PlushDotMesh({ isHovered, pointerRef, variant = 'blue' }) {
  const rootRef = useRef(null);
  const headGroupRef = useRef(null);
  const leftEyeRef = useRef(null);
  const rightEyeRef = useRef(null);
  const beretRef = useRef(null);

  const isWhite = variant === 'white';

  const animState = useRef({
    nextBlinkTime: 1.8,
    blinkProgress: -1,
    isWink: false,
    hopEnergy: 0,
    prevHovered: false,
  });

  const { bodyColorMap, bodyBumpMap, feltColorMap, feltBumpMap } = useMemo(() => {
    const body = isWhite
      ? createPlushTextures('#f4f7fb', 'rgba(219, 234, 254, 0.85)')
      : createPlushTextures('#0d6eff', 'rgba(147, 197, 253, 0.9)');
    const felt = createPlushTextures('#15171e', 'rgba(75, 85, 99, 0.7)');
    return {
      bodyColorMap: body.colorMap,
      bodyBumpMap: body.bumpMap,
      feltColorMap: felt.colorMap,
      feltBumpMap: felt.bumpMap,
    };
  }, [isWhite]);

  useEffect(() => {
    return () => {
      bodyColorMap.dispose();
      bodyBumpMap.dispose();
      feltColorMap.dispose();
      feltBumpMap.dispose();
    };
  }, [bodyColorMap, bodyBumpMap, feltColorMap, feltBumpMap]);

  const bodyPlushMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: bodyColorMap,
        bumpMap: bodyBumpMap,
        bumpScale: 0.045,
        roughness: 0.92,
        metalness: 0.0,
        sheen: 1.0,
        sheenRoughness: 0.62,
        sheenColor: new THREE.Color(isWhite ? '#ffffff' : '#93c5fd'),
        clearcoat: 0.0,
      }),
    [bodyColorMap, bodyBumpMap, isWhite]
  );

  const blackFeltMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: feltColorMap,
        bumpMap: feltBumpMap,
        bumpScale: 0.04,
        roughness: 0.94,
        metalness: 0.0,
        sheen: 0.85,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color('#64748b'),
      }),
    [feltColorMap, feltBumpMap]
  );

  const glossyEyeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#07090e'),
        roughness: 0.05,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 1.0,
      }),
    []
  );

  useEffect(() => {
    return () => {
      bodyPlushMat.dispose();
      blackFeltMat.dispose();
      glossyEyeMat.dispose();
    };
  }, [bodyPlushMat, blackFeltMat, glossyEyeMat]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const s = animState.current;

    // Trigger cheerful hop when hover begins
    if (isHovered && !s.prevHovered) {
      s.hopEnergy = 1.0;
      s.blinkProgress = 0;
      s.isWink = true;
    }
    s.prevHovered = isHovered;

    // Decay hop impulse
    if (s.hopEnergy > 0) {
      s.hopEnergy = Math.max(0, s.hopEnergy - delta * 2.4);
    }
    const hopBounce = Math.sin(s.hopEnergy * Math.PI) * 0.24;

    // Periodic natural blink / occasional cute wink
    if (s.blinkProgress < 0 && t >= s.nextBlinkTime) {
      s.blinkProgress = 0;
      s.isWink = Math.random() < 0.28;
      s.nextBlinkTime = t + 2.6 + Math.random() * 2.4;
    }

    let leftEyeY = 1.0;
    let rightEyeY = 1.0;
    if (s.blinkProgress >= 0) {
      s.blinkProgress += delta * 5.2;
      if (s.blinkProgress >= 1) {
        s.blinkProgress = -1;
      } else {
        const closeCurve = Math.sin(s.blinkProgress * Math.PI);
        const targetSquash = 1 - closeCurve * 0.88;
        rightEyeY = targetSquash;
        if (!s.isWink) {
          leftEyeY = targetSquash;
        }
      }
    }

    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = leftEyeY;
      rightEyeRef.current.scale.y = rightEyeY;
    }

    // Idle squishy breathing + float
    const breath = Math.sin(t * 2.6);
    const floatY = Math.sin(t * 2.2) * 0.07 + hopBounce;
    const squashY = 1 + breath * 0.025 + Math.sin(s.hopEnergy * Math.PI) * 0.08;
    const squashXZ = 1 / Math.sqrt(squashY);

    if (rootRef.current) {
      rootRef.current.position.y = -0.14 + floatY;
      rootRef.current.scale.set(
        THREE.MathUtils.lerp(rootRef.current.scale.x, squashXZ, 0.2),
        THREE.MathUtils.lerp(rootRef.current.scale.y, squashY, 0.2),
        THREE.MathUtils.lerp(rootRef.current.scale.z, squashXZ, 0.2)
      );

      // Cursor tracking look-at tilt
      const targetRotY = pointerRef.current.x * 0.42 + (isHovered ? Math.sin(t * 9) * 0.1 : Math.sin(t * 1.1) * 0.08);
      const targetRotX = -pointerRef.current.y * 0.26 + Math.cos(t * 1.5) * 0.04;
      const targetRotZ = isHovered ? Math.sin(t * 8) * 0.09 : Math.sin(t * 1.6) * 0.04;

      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, 7, delta);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetRotX, 7, delta);
      rootRef.current.rotation.z = THREE.MathUtils.damp(rootRef.current.rotation.z, targetRotZ, 7, delta);
    }

    // Subtle secondary bounce on the little black beret
    if (beretRef.current) {
      beretRef.current.rotation.z = -0.18 + Math.sin(t * 2.2 - 0.5) * 0.045 + hopBounce * 0.25;
      beretRef.current.position.y = 0.86 + hopBounce * 0.14;
    }
  });

  return (
    <group ref={rootRef} position={[0, isWhite ? 0 : -0.14, 0]}>
      <group ref={headGroupRef}>
        {/* Plush Stacked Cloud Body (Blue for floating button, Cloud White for chatbox blue sky) */}
        <mesh material={bodyPlushMat} position={[0, -0.34, 0]} scale={[1.05, 0.72, 0.92]}>
          <sphereGeometry args={[0.78, 36, 36]} />
        </mesh>

        <mesh material={bodyPlushMat} position={[-0.44, -0.26, 0.04]} scale={[0.85, 0.78, 0.85]}>
          <sphereGeometry args={[0.48, 28, 28]} />
        </mesh>
        <mesh material={bodyPlushMat} position={[0.44, -0.26, 0.04]} scale={[0.85, 0.78, 0.85]}>
          <sphereGeometry args={[0.48, 28, 28]} />
        </mesh>

        <mesh material={bodyPlushMat} position={[-0.24, 0.06, 0.06]} scale={[0.92, 0.86, 0.9]}>
          <sphereGeometry args={[0.56, 32, 32]} />
        </mesh>
        <mesh material={bodyPlushMat} position={[0.24, 0.06, 0.06]} scale={[0.92, 0.86, 0.9]}>
          <sphereGeometry args={[0.56, 32, 32]} />
        </mesh>

        <mesh material={bodyPlushMat} position={[0, 0.36, 0.02]} scale={[0.95, 0.86, 0.92]}>
          <sphereGeometry args={[0.6, 36, 36]} />
        </mesh>

        {/* Glossy Obsidian 3D Oval Eyes */}
        <mesh
          ref={leftEyeRef}
          material={glossyEyeMat}
          position={[-0.21, 0.14, 0.57]}
          scale={[0.85, 1.35, 0.7]}
        >
          <sphereGeometry args={[0.105, 24, 24]} />
        </mesh>
        <mesh
          ref={rightEyeRef}
          material={glossyEyeMat}
          position={[0.21, 0.14, 0.57]}
          scale={[0.85, 1.35, 0.7]}
        >
          <sphereGeometry args={[0.105, 24, 24]} />
        </mesh>

        {/* Cute Black Felt Beret Hat (on floating blue Dot) */}
        {!isWhite && (
          <group ref={beretRef} position={[-0.04, 0.86, 0.02]} rotation={[0.1, 0.05, -0.18]}>
            <mesh material={blackFeltMat} scale={[1.18, 0.42, 1.1]}>
              <sphereGeometry args={[0.5, 32, 24]} />
            </mesh>
            <mesh material={blackFeltMat} position={[0, 0.22, 0]} scale={[0.85, 1.2, 0.85]}>
              <sphereGeometry args={[0.075, 16, 16]} />
            </mesh>
          </group>
        )}

        {/* Cute Black Felt Bow Tie (on floating blue Dot) */}
        {!isWhite && (
          <group position={[0, -0.68, 0.56]} scale={0.78}>
            <mesh material={blackFeltMat} position={[-0.17, 0, 0]} rotation={[0, 0, 0.22]} scale={[1.3, 0.8, 0.6]}>
              <sphereGeometry args={[0.14, 20, 16]} />
            </mesh>
            <mesh material={blackFeltMat} position={[0.17, 0, 0]} rotation={[0, 0, -0.22]} scale={[1.3, 0.8, 0.6]}>
              <sphereGeometry args={[0.14, 20, 16]} />
            </mesh>
            <mesh material={blackFeltMat} position={[0, 0, 0.02]} scale={[0.8, 0.85, 0.7]}>
              <sphereGeometry args={[0.08, 16, 16]} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

/**
 * Reusable 3D Plush Dot Canvas (used both in the floating button and chatbox "Meet Dot" sky)
 */
export function DotCharacter3DCanvas({ variant = 'blue', isHovered = false }) {
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handlePointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  return (
    <Suspense fallback={null}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, variant === 'white' ? 0.02 : 0.08, variant === 'white' ? 2.9 : 3.2], fov: 36 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
      >
        <hemisphereLight args={['#e0f2fe', variant === 'white' ? '#1e3a8a' : '#061233', 1.25]} />
        <directionalLight position={[2.8, 4.2, 3.8]} intensity={2.1} color="#ffffff" />
        <directionalLight position={[-3.2, 1.8, -2.2]} intensity={1.4} color="#60a5fa" />
        <pointLight position={[0.4, 1.1, 3.2]} intensity={1.1} color="#ffffff" />
        <PlushDotMesh isHovered={isHovered} pointerRef={pointerRef} variant={variant} />
      </Canvas>
    </Suspense>
  );
}

/**
 * Cute Small 3D Plush Blue "Dot" Character Button
 */
export default function DotCharacterButton({ onClick }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <aside aria-label="Dot AI Assistant" className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-[9999] font-inter">
      <motion.button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Open Chat with Dot AI"
        initial={{ scale: 0, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0, opacity: 0, y: 18 }}
        transition={{ type: 'spring', damping: 18, stiffness: 260, delay: 0.2 }}
        whileTap={{ scale: 0.9 }}
        className="group relative flex flex-col items-center justify-center w-20 h-20 sm:w-24 sm:h-24 cursor-pointer select-none focus:outline-none bg-transparent"
      >
        <div
          className="absolute inset-2 rounded-full pointer-events-none transition-opacity duration-300 opacity-65 group-hover:opacity-100"
          style={{
            background: 'radial-gradient(circle at 50% 55%, rgba(0, 102, 255, 0.36) 0%, rgba(56, 189, 248, 0.14) 48%, transparent 74%)',
          }}
        />
        <div className="relative w-full h-full pointer-events-none">
          <DotCharacter3DCanvas variant="blue" isHovered={isHovered} />
        </div>
      </motion.button>
    </aside>
  );
}
