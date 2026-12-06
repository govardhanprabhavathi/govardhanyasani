import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import * as THREE from 'three';

/**
 * Generates seamless procedural felt/plush textures (color + bump)
 * on an offscreen canvas for a tactile soft-matte 3D finish.
 */
function createPlushTextures(baseHex, accentHex, darkAccentHex) {
  const size = 256;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 6000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = rand() * Math.PI * 2;
    const len = 1.6 + rand() * 3.4;
    const dx = Math.cos(angle) * len;
    const dy = Math.sin(angle) * len;

    const shade = rand();
    cCtx.strokeStyle = shade > 0.52 ? accentHex : darkAccentHex;
    cCtx.globalAlpha = shade > 0.52 ? 0.14 : 0.11;
    cCtx.lineWidth = 0.8 + rand() * 0.8;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + dx, y + dy);
    cCtx.stroke();

    const bumpVal = Math.floor(92 + rand() * 155);
    bCtx.strokeStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
    bCtx.globalAlpha = 0.5;
    bCtx.lineWidth = 0.9 + rand() * 1.0;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + dx, y + dy);
    bCtx.stroke();
  }

  for (let i = 0; i < 2000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 1.0;
    const v = rand() > 0.5 ? 230 : 60;
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.globalAlpha = 0.22;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2.5, 2.5);
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.5, 2.5);
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

/**
 * Creates a plump, pillowy 3D rounded triangle body geometry
 */
function createRoundedTriangleBodyGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.52);
  shape.bezierCurveTo(0.18, 0.52, 0.44, 0.04, 0.58, -0.34);
  shape.bezierCurveTo(0.66, -0.54, 0.52, -0.64, 0.26, -0.64);
  shape.bezierCurveTo(0.08, -0.65, -0.08, -0.65, -0.26, -0.64);
  shape.bezierCurveTo(-0.52, -0.64, -0.66, -0.54, -0.58, -0.34);
  shape.bezierCurveTo(-0.44, 0.04, -0.18, 0.52, 0, 0.52);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSegments: 22,
    steps: 1,
    bevelSize: 0.24,
    bevelThickness: 0.30,
    curveSegments: 32,
  });

  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a rounded triangular bow-tie wing geometry
 */
function createBowWingGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.05, 0.06, 0.16, 0.14, 0.21, 0.11);
  shape.bezierCurveTo(0.25, 0.07, 0.25, -0.07, 0.21, -0.11);
  shape.bezierCurveTo(0.16, -0.14, 0.05, -0.06, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelSegments: 10,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.045,
    curveSegments: 16,
  });
  geo.computeVertexNormals();
  return geo;
}

function PlushTriangleDotMesh({ isHovered, pointerRef, variant = 'blue' }) {
  const rootRef = useRef(null);
  const leftEyeOpenRef = useRef(null);
  const rightEyeOpenRef = useRef(null);
  const glassesRef = useRef(null);

  const isWhite = variant === 'white';

  const animState = useRef({
    nextBlinkTime: 0.8,
    blinkProgress: -1,
    blinkMode: 'both', // 'both' | 'double-both' | 'wink-left' | 'wink-right'
    blinkCount: 0,
    hopEnergy: 0,
    prevHovered: false,
  });

  const bodyGeo = useMemo(() => createRoundedTriangleBodyGeometry(), []);
  const bowWingGeo = useMemo(() => createBowWingGeometry(), []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      bowWingGeo.dispose();
    };
  }, [bodyGeo, bowWingGeo]);

  const { bodyColorMap, bodyBumpMap, darkColorMap, darkBumpMap } = useMemo(() => {
    const body = isWhite
      ? createPlushTextures('#f5f8fc', 'rgba(219, 234, 254, 0.85)', 'rgba(148, 163, 184, 0.18)')
      : createPlushTextures('#0d6eff', 'rgba(147, 197, 253, 0.9)', 'rgba(0, 32, 115, 0.16)');
    const dark = createPlushTextures('#191b22', 'rgba(71, 85, 105, 0.6)', 'rgba(0, 0, 0, 0.35)');
    return {
      bodyColorMap: body.colorMap,
      bodyBumpMap: body.bumpMap,
      darkColorMap: dark.colorMap,
      darkBumpMap: dark.bumpMap,
    };
  }, [isWhite]);

  useEffect(() => {
    return () => {
      bodyColorMap.dispose();
      bodyBumpMap.dispose();
      darkColorMap.dispose();
      darkBumpMap.dispose();
    };
  }, [bodyColorMap, bodyBumpMap, darkColorMap, darkBumpMap]);

  const bodyPlushMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: bodyColorMap,
        bumpMap: bodyBumpMap,
        bumpScale: 0.036,
        roughness: 0.9,
        metalness: 0.0,
        sheen: 1.0,
        sheenRoughness: 0.65,
        sheenColor: new THREE.Color(isWhite ? '#ffffff' : '#93c5fd'),
      }),
    [bodyColorMap, bodyBumpMap, isWhite]
  );

  const darkMatteMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: darkColorMap,
        bumpMap: darkBumpMap,
        bumpScale: 0.025,
        roughness: 0.72,
        metalness: 0.05,
        sheen: 0.4,
        sheenRoughness: 0.65,
        sheenColor: new THREE.Color('#64748b'),
      }),
    [darkColorMap, darkBumpMap]
  );

  const glossyEyeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#090b10'),
        roughness: 0.06,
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
      darkMatteMat.dispose();
      glossyEyeMat.dispose();
    };
  }, [bodyPlushMat, darkMatteMat, glossyEyeMat]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const s = animState.current;

    if (isHovered && !s.prevHovered) {
      s.hopEnergy = 1.0;
      s.blinkProgress = 0;
      s.blinkMode = s.blinkCount % 2 === 0 ? 'wink-right' : 'wink-left';
      s.blinkCount += 1;
    }
    s.prevHovered = isHovered;

    if (s.hopEnergy > 0) {
      s.hopEnergy = Math.max(0, s.hopEnergy - delta * 2.5);
    }
    const hopBounce = Math.sin(s.hopEnergy * Math.PI) * 0.14;

    // Frequent, expressive blinking: alternates often between both eyes, double-blinks, and single-eye winks
    if (s.blinkProgress < 0 && t >= s.nextBlinkTime) {
      const modes = ['both', 'wink-right', 'double-both', 'wink-left', 'both', 'wink-right'];
      s.blinkMode = modes[s.blinkCount % modes.length];
      s.blinkCount += 1;
      s.blinkProgress = 0;
      s.nextBlinkTime = t + 1.15 + Math.random() * 0.95;
    }

    let leftSquash = 1.0;
    let rightSquash = 1.0;
    let winkTilt = 0;

    if (s.blinkProgress >= 0) {
      const speed = s.blinkMode === 'double-both' ? 2.4 : 4.2;
      s.blinkProgress += delta * speed;

      if (s.blinkProgress >= 1) {
        s.blinkProgress = -1;
      } else {
        let closeCurve = 0;
        if (s.blinkMode === 'double-both') {
          // Two crisp blinks in one cycle
          const p = s.blinkProgress;
          if (p < 0.42) {
            closeCurve = Math.sin((p / 0.42) * Math.PI);
          } else if (p > 0.54) {
            closeCurve = Math.sin(((p - 0.54) / 0.46) * Math.PI);
          }
        } else {
          closeCurve = Math.sin(s.blinkProgress * Math.PI);
        }

        const squashVal = Math.max(0.11, 1 - closeCurve * 0.89);

        if (s.blinkMode === 'both' || s.blinkMode === 'double-both') {
          leftSquash = squashVal;
          rightSquash = squashVal;
        } else if (s.blinkMode === 'wink-left') {
          leftSquash = squashVal;
          winkTilt = closeCurve * 0.07;
        } else if (s.blinkMode === 'wink-right') {
          rightSquash = squashVal;
          winkTilt = -closeCurve * 0.07;
        }
      }
    }

    if (leftEyeOpenRef.current && rightEyeOpenRef.current) {
      const leftWidthBoost = 1 + (1 - leftSquash) * 0.2;
      const rightWidthBoost = 1 + (1 - rightSquash) * 0.2;
      leftEyeOpenRef.current.scale.set(leftWidthBoost, leftSquash, 0.78);
      rightEyeOpenRef.current.scale.set(rightWidthBoost, rightSquash, 0.78);
    }

    const breath = Math.sin(t * 2.5);
    const floatY = Math.sin(t * 2.1) * 0.05 + hopBounce;
    const squashY = 1 + breath * 0.022 + Math.sin(s.hopEnergy * Math.PI) * 0.06;
    const squashXZ = 1 / Math.sqrt(squashY);

    if (rootRef.current) {
      rootRef.current.position.y = floatY;
      rootRef.current.scale.set(
        THREE.MathUtils.lerp(rootRef.current.scale.x, squashXZ * 0.88, 0.2),
        THREE.MathUtils.lerp(rootRef.current.scale.y, squashY * 0.88, 0.2),
        THREE.MathUtils.lerp(rootRef.current.scale.z, squashXZ * 0.88, 0.2)
      );

      const targetRotY = pointerRef.current.x * 0.36 + (isHovered ? Math.sin(t * 8.5) * 0.09 : Math.sin(t * 1.1) * 0.06);
      const targetRotX = -pointerRef.current.y * 0.22 + Math.cos(t * 1.4) * 0.03;
      const targetRotZ = (isHovered ? Math.sin(t * 7.5) * 0.08 : Math.sin(t * 1.5) * 0.03) + winkTilt;

      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, 7, delta);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetRotX, 7, delta);
      rootRef.current.rotation.z = THREE.MathUtils.damp(rootRef.current.rotation.z, targetRotZ, 7, delta);
    }

    if (glassesRef.current) {
      glassesRef.current.position.y = 0.18 + hopBounce * 0.08;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]} scale={0.88}>
      {/* Smooth Pillowy 3D Rounded Triangle Body */}
      <mesh geometry={bodyGeo} material={bodyPlushMat} />

      {/* Cute Round-Oval Black Glasses + Eyes */}
      <group ref={glassesRef} position={[0, 0.18, 0.345]} rotation={[-0.12, 0, 0]}>
        <mesh material={darkMatteMat} position={[-0.22, 0, 0.02]} scale={[0.84, 1.22, 1]}>
          <torusGeometry args={[0.175, 0.024, 20, 48]} />
        </mesh>
        <mesh material={darkMatteMat} position={[0.22, 0, 0.02]} scale={[0.84, 1.22, 1]}>
          <torusGeometry args={[0.175, 0.024, 20, 48]} />
        </mesh>

        {/* Glasses Bridge */}
        <mesh material={darkMatteMat} position={[0, 0.02, 0.02]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.02, 0.11, 8, 16]} />
        </mesh>

        {/* Glasses Temple Stubs */}
        <mesh material={darkMatteMat} position={[0.39, 0.01, -0.02]} rotation={[0, 0.35, Math.PI / 2]}>
          <capsuleGeometry args={[0.02, 0.07, 8, 12]} />
        </mesh>
        <mesh material={darkMatteMat} position={[-0.39, 0.01, -0.02]} rotation={[0, -0.35, Math.PI / 2]}>
          <capsuleGeometry args={[0.02, 0.07, 8, 12]} />
        </mesh>

        {/* Glossy Vertical Rounded Capsule Eyes */}
        <mesh
          ref={leftEyeOpenRef}
          material={glossyEyeMat}
          position={[-0.22, -0.005, 0.025]}
          scale={[1, 1, 0.78]}
        >
          <capsuleGeometry args={[0.056, 0.115, 12, 24]} />
        </mesh>
        <mesh
          ref={rightEyeOpenRef}
          material={glossyEyeMat}
          position={[0.22, -0.005, 0.025]}
          scale={[1, 1, 0.78]}
        >
          <capsuleGeometry args={[0.056, 0.115, 12, 24]} />
        </mesh>
      </group>

      {/* Cute Black Bow Tie at Bottom Front */}
      <group position={[0, -0.47, 0.32]} scale={0.92}>
        <mesh geometry={bowWingGeo} material={darkMatteMat} position={[0.02, 0, 0]} />
        <mesh geometry={bowWingGeo} material={darkMatteMat} position={[-0.02, 0, 0]} scale={[-1, 1, 1]} />
        <mesh material={darkMatteMat} position={[0, 0, 0.02]} scale={[0.85, 0.95, 0.75]}>
          <sphereGeometry args={[0.055, 16, 16]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Reusable 3D Plush Rounded-Triangle Dot Canvas with generous framing (zero edge clipping)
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
        camera={{ position: [0, 0, 4.55], fov: 36 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
      >
        <hemisphereLight args={['#e0f2fe', variant === 'white' ? '#1e3a8a' : '#061233', 1.25]} />
        <directionalLight position={[2.8, 4.2, 4.2]} intensity={2.15} color="#ffffff" />
        <directionalLight position={[-3.2, 1.8, -2.2]} intensity={1.35} color="#60a5fa" />
        <pointLight position={[0.4, 1.1, 3.6]} intensity={1.1} color="#ffffff" />
        <PlushTriangleDotMesh isHovered={isHovered} pointerRef={pointerRef} variant={variant} />
      </Canvas>
    </Suspense>
  );
}

/**
 * Cute Small 3D Plush Rounded-Triangle Blue "Dot" Character Button
 * Framed with generous margins so no edges or animations ever clip.
 */
export default function DotCharacterButton({ onClick }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <aside aria-label="Dot AI Assistant" className="fixed bottom-2 right-2 sm:bottom-4 sm:right-4 z-[9999] font-inter">
      <motion.button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Open Chat with Dot AI"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 14 }}
        transition={{ type: 'spring', damping: 20, stiffness: 260, delay: 0.2 }}
        whileTap={{ scale: 0.92 }}
        className="group relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 cursor-pointer select-none focus:outline-none bg-transparent"
      >
        <div
          className="absolute inset-3 rounded-full pointer-events-none transition-opacity duration-300 opacity-60 group-hover:opacity-100"
          style={{
            background: 'radial-gradient(circle at 50% 52%, rgba(0, 102, 255, 0.34) 0%, rgba(56, 189, 248, 0.12) 48%, transparent 72%)',
          }}
        />
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 pointer-events-none">
          <DotCharacter3DCanvas variant="blue" isHovered={isHovered} />
        </div>
      </motion.button>
    </aside>
  );
}
