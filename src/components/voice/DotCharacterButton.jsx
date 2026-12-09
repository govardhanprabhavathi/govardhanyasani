import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import * as THREE from 'three';

/**
 * Generates seamless procedural felt/plush textures (color + bump)
 * on an offscreen canvas for a tactile soft-matte 3D finish.
 */
function createPlushTextures(baseHex, accentHex, darkAccentHex) {
  const size = 128;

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

  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = rand() * Math.PI * 2;
    const len = 1.4 + rand() * 2.8;
    const dx = Math.cos(angle) * len;
    const dy = Math.sin(angle) * len;

    const shade = rand();
    cCtx.strokeStyle = shade > 0.52 ? accentHex : darkAccentHex;
    cCtx.globalAlpha = shade > 0.52 ? 0.14 : 0.11;
    cCtx.lineWidth = 0.8 + rand() * 0.7;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + dx, y + dy);
    cCtx.stroke();

    const bumpVal = Math.floor(92 + rand() * 155);
    bCtx.strokeStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
    bCtx.globalAlpha = 0.5;
    bCtx.lineWidth = 0.8 + rand() * 0.8;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + dx, y + dy);
    bCtx.stroke();
  }

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 0.9;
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

const TWO_PI = Math.PI * 2;
const FUNNY_ACTIONS = [
  'spin',
  'shocked',
  'flip',
  'backflip',
  'barrel-roll',
  'belly-jiggle',
  'happy-bounce',
  'curious-tilt',
  'sneeze',
];

function normalizeAnglePi(angle) {
  return (((angle + Math.PI) % TWO_PI) + TWO_PI) % TWO_PI - Math.PI;
}

function pickRandomFunnyAction(excludeAction = '') {
  const pool = FUNNY_ACTIONS.filter((a) => a !== excludeAction);
  return pool[Math.floor(Math.random() * pool.length)] || FUNNY_ACTIONS[0];
}

function computeFunnyActionPose(actionName, actionT, actionDur) {
  const ap = Math.max(0, Math.min(1, actionT / Math.max(0.1, actionDur)));
  const env = Math.sin(ap * Math.PI);
  const smooth = (x) => {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  };

  let squashY = 1.0;
  let liftY = 0;
  let rotX = 0;
  let rotY = 0;
  let rotZ = 0;
  let leftEye = null;
  let rightEye = null;
  let mouthOpen = 0;
  let fullTurnAxis = null;

  switch (actionName) {
    case 'spin': {
      fullTurnAxis = 'y';
      const spinP = smooth((ap - 0.08) / 0.80);
      rotY = spinP * TWO_PI;
      liftY = Math.sin(spinP * Math.PI) * 0.09;
      squashY = 1 + Math.sin(spinP * Math.PI) * 0.08;
      break;
    }
    case 'shocked': {
      const pop = ap < 0.25 ? smooth(ap / 0.25) : 1 - smooth((ap - 0.55) / 0.45);
      const shockEnv = Math.max(0, pop);
      const hop = ap < 0.35 ? Math.sin((ap / 0.35) * Math.PI) : 0;
      liftY = hop * 0.11;
      squashY = 1 + shockEnv * 0.14 - hop * 0.04;
      rotX = -0.22 * shockEnv;
      rotZ = Math.sin(ap * Math.PI * 3) * 0.06 * shockEnv;
      leftEye = 1 + 0.30 * shockEnv;
      rightEye = 1 + 0.30 * shockEnv;
      mouthOpen = 0.94 * shockEnv;
      break;
    }
    case 'flip': {
      fullTurnAxis = 'x';
      const fp = smooth((ap - 0.10) / 0.76);
      rotX = fp * TWO_PI;
      liftY = Math.sin(fp * Math.PI) * 0.22;
      squashY = ap > 0.84 ? 1 - Math.sin(((ap - 0.84) / 0.16) * Math.PI) * 0.14 : 1 + Math.sin(fp * Math.PI) * 0.06;
      break;
    }
    case 'backflip': {
      fullTurnAxis = 'x';
      const fp = smooth((ap - 0.10) / 0.76);
      rotX = -fp * TWO_PI;
      liftY = Math.sin(fp * Math.PI) * 0.24;
      squashY = ap > 0.84 ? 1 - Math.sin(((ap - 0.84) / 0.16) * Math.PI) * 0.14 : 1 + Math.sin(fp * Math.PI) * 0.06;
      break;
    }
    case 'barrel-roll': {
      fullTurnAxis = 'z';
      const rp = smooth((ap - 0.12) / 0.76);
      rotZ = rp * TWO_PI;
      liftY = Math.sin(rp * Math.PI) * 0.20;
      squashY = ap > 0.86 ? 1 - Math.sin(((ap - 0.86) / 0.14) * Math.PI) * 0.12 : 1.04;
      break;
    }
    case 'belly-jiggle': {
      squashY = 1 - 0.16 * env + Math.sin(ap * Math.PI * 4) * 0.05 * env;
      rotZ = Math.sin(ap * Math.PI * 3) * 0.10 * env;
      mouthOpen = env * 0.78;
      break;
    }
    case 'happy-bounce': {
      liftY = Math.abs(Math.sin(ap * Math.PI * 2)) * 0.09 * env;
      squashY = 1 - 0.09 * Math.cos(ap * Math.PI * 4) * env;
      rotZ = Math.sin(ap * Math.PI * 2) * 0.14 * env;
      break;
    }
    case 'curious-tilt': {
      rotZ = 0.24 * env;
      rotY = Math.sin(ap * Math.PI * 2) * 0.34 * env;
      leftEye = 1 + 0.18 * env;
      rightEye = 1 - 0.38 * env;
      break;
    }
    case 'sneeze': {
      if (ap < 0.48) {
        const p = smooth(ap / 0.48);
        rotX = -0.22 * p;
        squashY = 1 + 0.10 * p;
        leftEye = 1 - 0.65 * p;
        rightEye = 1 - 0.65 * p;
      } else if (ap < 0.70) {
        const p = (ap - 0.48) / 0.22;
        const burst = Math.sin(p * Math.PI);
        rotX = 0.28 * burst;
        liftY = 0.08 * burst;
        squashY = 1 - 0.16 * burst;
        leftEye = 0.32;
        rightEye = 0.32;
        mouthOpen = 0.55 * burst;
      } else {
        const p = (ap - 0.70) / 0.30;
        const shake = Math.sin(p * Math.PI * 3) * (1 - p);
        rotZ = 0.14 * shake;
        leftEye = 0.32 + 0.68 * smooth(p);
        rightEye = 0.32 + 0.68 * smooth(p);
      }
      break;
    }
    default:
      break;
  }

  return { squashY, liftY, rotX, rotY, rotZ, leftEye, rightEye, mouthOpen, fullTurnAxis };
}

function PlushTriangleDotMesh({ isHovered, pointerRef, variant = 'blue', onSleepChange, govBehaviorRef = null, wakeSignalRef = null }) {
  const rootRef = useRef(null);
  const leftEyeOpenRef = useRef(null);
  const rightEyeOpenRef = useRef(null);
  const eyesGroupRef = useRef(null);
  const pawGroupRef = useRef(null);
  const mouthRef = useRef(null);

  const isWhite = variant === 'white';

  const animState = useRef({
    phase: isWhite ? 'awake' : 'wave', // 'wave' once on entry/close -> 'awake' (45s) -> 'yawn' -> 'sleep' (until tapped)
    phaseTime: 0,
    warmedFrames: 0,
    awakeDuration: 45.0,
    nextBlinkTime: 1.0,
    blinkProgress: -1,
    blinkMode: 'both',
    blinkCount: 0,
    hopEnergy: 0,
    prevHovered: false,
    reportedSleeping: false,
    lastWakeSignal: 0,
    prevFullTurnAxis: null,
    idleAction: null,
    idleActionTime: 0,
    idleActionDur: 1.85,
    idleCooldown: 0.9,
    lastIdleAction: '',
  });

  const bodyGeo = useMemo(() => createRoundedTriangleBodyGeometry(), []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
    };
  }, [bodyGeo]);

  const { bodyColorMap, bodyBumpMap } = useMemo(() => {
    const body = isWhite
      ? createPlushTextures('#f5f8fc', 'rgba(219, 234, 254, 0.85)', 'rgba(148, 163, 184, 0.18)')
      : createPlushTextures('#0070ff', 'rgba(125, 211, 252, 0.9)', 'rgba(0, 85, 255, 0.18)');
    return {
      bodyColorMap: body.colorMap,
      bodyBumpMap: body.bumpMap,
    };
  }, [isWhite]);

  useEffect(() => {
    return () => {
      bodyColorMap.dispose();
      bodyBumpMap.dispose();
    };
  }, [bodyColorMap, bodyBumpMap]);

  const bodyPlushMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: bodyColorMap,
        bumpMap: bodyBumpMap,
        bumpScale: 0.036,
        roughness: 0.88,
        metalness: 0.0,
        sheen: 1.0,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color(isWhite ? '#ffffff' : '#7dd3fc'),
        emissive: new THREE.Color(isWhite ? '#000000' : '#0055ff'),
        emissiveIntensity: isWhite ? 0 : 0.24,
        toneMapped: isWhite,
      }),
    [bodyColorMap, bodyBumpMap, isWhite]
  );

  const pawPlushMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: bodyColorMap,
        bumpMap: bodyBumpMap,
        bumpScale: 0.032,
        roughness: 0.85,
        metalness: 0.0,
        sheen: 1.0,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color('#bae6fd'),
        emissive: new THREE.Color(isWhite ? '#dbeafe' : '#1d85ff'),
        emissiveIntensity: isWhite ? 0.14 : 0.32,
        toneMapped: isWhite,
      }),
    [bodyColorMap, bodyBumpMap, isWhite]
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
      pawPlushMat.dispose();
      glossyEyeMat.dispose();
    };
  }, [bodyPlushMat, pawPlushMat, glossyEyeMat]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const s = animState.current;
    // Wait 2 initial render frames so all WebGL shaders & textures are compiled before wave clock starts
    if (s.warmedFrames < 2) {
      s.warmedFrames += 1;
      return;
    }
    s.phaseTime += delta;

    // Only user tap wakes a snoozing/yawning Dot — hovering never wakes it on its own
    const currentWakeSig = wakeSignalRef?.current ?? 0;
    if (currentWakeSig !== s.lastWakeSignal) {
      s.lastWakeSignal = currentWakeSig;
      if (s.phase === 'yawn' || s.phase === 'sleep') {
        s.phase = 'awake';
        s.phaseTime = 0;
        s.awakeDuration = 45.0;
        s.hopEnergy = 1.0;
        s.blinkProgress = 0;
        s.blinkMode = 'double-both';
        s.nextBlinkTime = t + 1.4;
      }
    }

    // Gentle hover bounce ONLY when already awake (does not wake sleeping Dot)
    if (isHovered && !s.prevHovered && s.phase === 'awake') {
      s.hopEnergy = 1.0;
      s.blinkProgress = 0;
      s.blinkMode = s.blinkCount % 2 === 0 ? 'wink-right' : 'wink-left';
      s.blinkCount += 1;
    }
    s.prevHovered = isHovered;

    // Lifecycle: wave once (3.0s) -> awake doing actions (45.0s) -> yawn (3.2s) -> sleep continuously until tapped
    const gb = govBehaviorRef?.current;
    const isGovActive = Boolean(gb && gb.blend > 0.12) && s.phase === 'awake';

    const WAVE_DURATION = 3.0;
    const YAWN_DURATION = 3.2;
    if (s.phase === 'wave' && s.phaseTime >= WAVE_DURATION) {
      s.phase = 'awake';
      s.phaseTime = 0;
      s.nextBlinkTime = t + 0.8;
    } else if (
      s.phase === 'awake' &&
      !isHovered &&
      s.phaseTime >= s.awakeDuration &&
      !s.prevFullTurnAxis &&
      !(gb?.isHopping)
    ) {
      s.phase = 'yawn';
      s.phaseTime = 0;
      s.idleAction = null;
      s.blinkProgress = -1;
    } else if (s.phase === 'yawn' && s.phaseTime >= YAWN_DURATION) {
      // Flow directly from yawn into continuous snooze until tapped by user
      s.phase = 'sleep';
      s.phaseTime = 0;
    }

    if (gb) {
      gb.isResting = s.phase === 'yawn' || s.phase === 'sleep';
    }

    // Show Zzz as soon as Dot finishes exhaling into snooze (last 25% of yawn) and throughout sleep
    const yawnProgress = s.phase === 'yawn' ? Math.min(1, s.phaseTime / YAWN_DURATION) : 0;
    const isSleepingNow = s.phase === 'sleep' || (s.phase === 'yawn' && yawnProgress > 0.78);
    if (s.reportedSleeping !== isSleepingNow) {
      s.reportedSleeping = isSleepingNow;
      if (onSleepChange) onSleepChange(isSleepingNow);
    }

    if (s.hopEnergy > 0) {
      s.hopEnergy = Math.max(0, s.hopEnergy - delta * 2.5);
    }
    const hopBounce = Math.sin(s.hopEnergy * Math.PI) * 0.13;

    // Precompute playful funny overrides on GOV OR randomly while awake across the whole website
    let actionSquashY = 1.0;
    let actionLiftY = 0;
    let actionRotX = 0;
    let actionRotY = 0;
    let actionRotZ = 0;
    let actionLeftEye = null;
    let actionRightEye = null;
    let actionMouthOpen = 0;
    let fullTurnAxis = null;
    let hasActiveAction = false;

    if (isGovActive && gb) {
      hasActiveAction = true;
      if (gb.isHopping) {
        const hp = gb.hopT;
        const arc = Math.sin(hp * Math.PI);
        actionSquashY = 0.90 + arc * 0.18;
        actionRotZ = -gb.dir * 0.14 * arc;
      } else {
        const pose = computeFunnyActionPose(gb.funnyAction, gb.actionT, gb.actionDur);
        actionSquashY = pose.squashY;
        actionLiftY = pose.liftY;
        actionRotX = pose.rotX;
        actionRotY = pose.rotY;
        actionRotZ = pose.rotZ;
        actionLeftEye = pose.leftEye;
        actionRightEye = pose.rightEye;
        actionMouthOpen = pose.mouthOpen;
        fullTurnAxis = pose.fullTurnAxis;
      }
    } else if (s.phase === 'awake') {
      if (s.idleAction === null) {
        s.idleCooldown -= delta;
        if (s.idleCooldown <= 0) {
          s.idleAction = pickRandomFunnyAction(s.lastIdleAction);
          s.lastIdleAction = s.idleAction;
          s.idleActionTime = 0;
          s.idleActionDur = 1.65 + Math.random() * 0.35;
        }
      } else {
        s.idleActionTime += delta;
        if (s.idleActionTime >= s.idleActionDur) {
          s.idleAction = null;
          s.idleCooldown = 0.75 + Math.random() * 0.95;
        } else {
          hasActiveAction = true;
          const pose = computeFunnyActionPose(s.idleAction, s.idleActionTime, s.idleActionDur);
          actionSquashY = pose.squashY;
          actionLiftY = pose.liftY;
          actionRotX = pose.rotX;
          actionRotY = pose.rotY;
          actionRotZ = pose.rotZ;
          actionLeftEye = pose.leftEye;
          actionRightEye = pose.rightEye;
          actionMouthOpen = pose.mouthOpen;
          fullTurnAxis = pose.fullTurnAxis;
        }
      }
    } else {
      s.idleAction = null;
    }

    // Eye animation per phase
    let leftSquash = 1.0;
    let rightSquash = 1.0;
    let winkTilt = 0;

    if (s.phase === 'yawn') {
      // Smoothly close eyes at start of yawn (0..0.28) and KEEP them closed straight into sleep
      const closeT = Math.min(1, yawnProgress / 0.28);
      const easedClose = closeT * closeT * (3 - 2 * closeT);
      const squint = 1 - easedClose * 0.88; // settles smoothly at 0.12, matching sleep
      leftSquash = squint;
      rightSquash = squint;
    } else if (s.phase === 'sleep') {
      // Cozy closed eyes while snoozing
      leftSquash = 0.12;
      rightSquash = 0.12;
    } else {
      // Frequent expressive blinks & winks during wave & awake
      if (s.blinkProgress < 0 && t >= s.nextBlinkTime) {
        const modes = ['both', 'wink-right', 'double-both', 'wink-left', 'both', 'wink-right'];
        s.blinkMode = modes[s.blinkCount % modes.length];
        s.blinkCount += 1;
        s.blinkProgress = 0;
        s.nextBlinkTime = t + 1.15 + Math.random() * 0.95;
      }

      if (s.blinkProgress >= 0) {
        const speed = s.blinkMode === 'double-both' ? 2.4 : 4.2;
        s.blinkProgress += delta * speed;

        if (s.blinkProgress >= 1) {
          s.blinkProgress = -1;
        } else {
          let closeCurve = 0;
          if (s.blinkMode === 'double-both') {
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
    }

    if (leftEyeOpenRef.current && rightEyeOpenRef.current) {
      if (actionLeftEye !== null) leftSquash = actionLeftEye;
      if (actionRightEye !== null) rightSquash = actionRightEye;
      const leftWidthBoost = 1 + (1 - leftSquash) * 0.22;
      const rightWidthBoost = 1 + (1 - rightSquash) * 0.22;
      leftEyeOpenRef.current.scale.set(leftWidthBoost, leftSquash, 0.78);
      rightEyeOpenRef.current.scale.set(rightWidthBoost, rightSquash, 0.78);
    }

    // Expressive yawning / silly surprised mouth animation
    if (mouthRef.current) {
      if (actionMouthOpen > 0.04) {
        mouthRef.current.visible = true;
        mouthRef.current.scale.set(0.92 * actionMouthOpen, 1.18 * actionMouthOpen, 0.65 * actionMouthOpen);
      } else if (s.phase === 'yawn') {
        const yp = yawnProgress;
        let mouthOpen = 0;
        if (yp < 0.24) {
          const p = yp / 0.24;
          mouthOpen = p * p * (3 - 2 * p);
        } else if (yp < 0.68) {
          mouthOpen = 1 + Math.sin((yp - 0.24) * 14) * 0.06;
        } else if (yp < 0.92) {
          const p = (0.92 - yp) / 0.24;
          mouthOpen = p * p * (3 - 2 * p);
        }
        mouthRef.current.visible = mouthOpen > 0.04;
        mouthRef.current.scale.set(0.92 * mouthOpen, 1.25 * mouthOpen, 0.65 * mouthOpen);
      } else {
        mouthRef.current.visible = false;
      }
    }

    // Single cute chubby right paw animation: waves smoothly without pauses on entry, gently pats near open yawn mouth, tucks cleanly behind body otherwise
    if (pawGroupRef.current) {
      if (s.phase === 'wave') {
        // Direct analytic curve (zero damp lag, zero frequency beating, zero mid-wave pause)
        // Brief 0.45s settle while white preloader veil dissolves, then 2.55s unbroken wave
        const settleEnd = 0.45;
        const activeT = Math.max(0, s.phaseTime - settleEnd);
        const activeDur = WAVE_DURATION - settleEnd;
        const wp = Math.min(1, activeT / activeDur);
        const smooth = (x) => x * x * (3 - 2 * x);

        if (s.phaseTime < settleEnd) {
          pawGroupRef.current.position.set(-0.36, -0.20, -0.28);
          pawGroupRef.current.rotation.set(0, 0, 0.2);
          pawGroupRef.current.scale.setScalar(0.001);
        } else {
          const emerge = wp < 0.16
            ? smooth(wp / 0.16)
            : wp > 0.82
            ? smooth(Math.max(0, (1 - wp) / 0.18))
            : 1;

          // 3 smooth symmetric waves (0 -> 6*PI) so start and end align cleanly with emerge/tuck
          const waveAngle = wp * Math.PI * 6;
          const swing = Math.sin(waveAngle) * emerge;
          const arcLift = (1 - Math.cos(waveAngle)) * 0.5;

          pawGroupRef.current.position.set(
            THREE.MathUtils.lerp(-0.46, -0.82, emerge) - swing * 0.04,
            THREE.MathUtils.lerp(-0.18, 0.07, emerge) + arcLift * 0.035,
            THREE.MathUtils.lerp(-0.18, 0.28, emerge)
          );
          pawGroupRef.current.rotation.set(
            -0.12 * emerge,
            0.2 * emerge,
            0.46 * emerge + swing * 0.46
          );
          pawGroupRef.current.scale.setScalar(Math.max(0.001, emerge * 1.38));
        }
      } else {
        let targetX = -0.36;
        let targetY = -0.20;
        let targetZ = -0.28;
        let targetRotX = 0;
        let targetRotY = 0;
        let targetRotZ = 0.2;
        let targetScale = 0.001;

        if (s.phase === 'yawn') {
          const yp = yawnProgress;
          const cover = yp < 0.22 ? yp / 0.22 : yp > 0.78 ? Math.max(0, (1 - yp) / 0.22) : 1;
          const smoothCover = Math.sin(cover * Math.PI * 0.5);
          const gentlePat = yp > 0.22 && yp < 0.78 ? Math.sin(s.phaseTime * 6.5) * 0.025 : 0;
          targetX = THREE.MathUtils.lerp(-0.70, -0.20, smoothCover);
          targetY = THREE.MathUtils.lerp(-0.24, -0.21 + gentlePat, smoothCover);
          targetZ = THREE.MathUtils.lerp(0.18, 0.50, smoothCover);
          targetRotX = -0.14;
          targetRotY = 0.16;
          targetRotZ = THREE.MathUtils.lerp(0.35, -0.45 + gentlePat * 2.5, smoothCover);
          targetScale = Math.max(0.001, Math.min(1.26, smoothCover * 1.32));
        }

        const lerpRate = s.phase === 'yawn' ? 12 : 14;
        pawGroupRef.current.position.x = THREE.MathUtils.damp(pawGroupRef.current.position.x, targetX, lerpRate, delta);
        pawGroupRef.current.position.y = THREE.MathUtils.damp(pawGroupRef.current.position.y, targetY, lerpRate, delta);
        pawGroupRef.current.position.z = THREE.MathUtils.damp(pawGroupRef.current.position.z, targetZ, lerpRate, delta);
        pawGroupRef.current.rotation.x = THREE.MathUtils.damp(pawGroupRef.current.rotation.x, targetRotX, lerpRate, delta);
        pawGroupRef.current.rotation.y = THREE.MathUtils.damp(pawGroupRef.current.rotation.y, targetRotY, lerpRate, delta);
        pawGroupRef.current.rotation.z = THREE.MathUtils.damp(pawGroupRef.current.rotation.z, targetRotZ, lerpRate, delta);

        const nextScale = THREE.MathUtils.damp(pawGroupRef.current.scale.x, targetScale, 16, delta);
        pawGroupRef.current.scale.setScalar(nextScale);
      }
    }

    // Body breathing, float, head tilt & seamless yawn -> snooze posture blend
    const breathSpeed = s.phase === 'sleep' ? 1.45 : s.phase === 'yawn' ? 1.65 : 2.5;
    const breathAmp = s.phase === 'sleep' ? 0.042 : s.phase === 'yawn' ? 0.05 : 0.022;
    const breath = Math.sin(t * breathSpeed);
    const floatAmp = s.phase === 'sleep' ? 0.022 : 0.05;
    const floatY = Math.sin(t * (s.phase === 'sleep' ? 1.45 : 2.1)) * floatAmp + hopBounce;

    const yawnStretch = s.phase === 'yawn' ? Math.sin(Math.min(1, yawnProgress / 0.78) * Math.PI) * 0.065 : 0;
    const squashY = (1 + breath * breathAmp + yawnStretch + Math.sin(s.hopEnergy * Math.PI) * 0.06) * actionSquashY;
    const squashXZ = 1 / Math.sqrt(Math.max(0.4, squashY));

    if (rootRef.current) {
      const sleepDrop = s.phase === 'sleep'
        ? 0.04
        : s.phase === 'yawn' && yawnProgress > 0.68
        ? ((yawnProgress - 0.68) / 0.32) * 0.04
        : 0;
      rootRef.current.position.y = (isGovActive ? actionLiftY : floatY + actionLiftY) - sleepDrop;
      rootRef.current.scale.set(
        THREE.MathUtils.lerp(rootRef.current.scale.x, squashXZ * 0.86, 0.24),
        THREE.MathUtils.lerp(rootRef.current.scale.y, squashY * 0.86, 0.24),
        THREE.MathUtils.lerp(rootRef.current.scale.z, squashXZ * 0.86, 0.24)
      );

      let targetRotY = pointerRef.current.x * 0.36 + (isHovered ? Math.sin(t * 8.5) * 0.09 : Math.sin(t * 1.1) * 0.06);
      let targetRotX = -pointerRef.current.y * 0.22 + Math.cos(t * 1.4) * 0.03;
      let targetRotZ = (isHovered ? Math.sin(t * 7.5) * 0.08 : Math.sin(t * 1.5) * 0.03) + winkTilt;

      if (hasActiveAction) {
        targetRotX = actionRotX - pointerRef.current.y * 0.14;
        targetRotY = actionRotY + pointerRef.current.x * 0.20;
        targetRotZ = actionRotZ + winkTilt;
      } else if (s.phase === 'wave') {
        targetRotZ += Math.sin(s.phaseTime * 6) * 0.05 + 0.06;
      } else if (s.phase === 'yawn') {
        if (yawnProgress < 0.68) {
          // Head tilts back gently as Dot inhales and yawns
          const inhale = Math.sin((yawnProgress / 0.68) * Math.PI);
          targetRotX = -0.16 * inhale;
          targetRotY = 0.07 * inhale;
          targetRotZ = 0.05 * inhale;
        } else {
          // Seamlessly nods forward directly into cozy sleep tilt
          const settle = (yawnProgress - 0.68) / 0.32;
          const smoothSettle = settle * settle * (3 - 2 * settle);
          targetRotX = THREE.MathUtils.lerp(0, 0.16, smoothSettle);
          targetRotY = THREE.MathUtils.lerp(0.02, 0.08, smoothSettle);
          targetRotZ = THREE.MathUtils.lerp(0, -0.09, smoothSettle);
        }
      } else if (s.phase === 'sleep') {
        targetRotX = 0.16 + Math.sin(t * 1.45) * 0.035;
        targetRotY = 0.08;
        targetRotZ = -0.09 + Math.sin(t * 0.9) * 0.025;
      }

      // Unwrap completed 360-degree turn cleanly to [-PI, PI] so exit transition never winds backwards
      if (s.prevFullTurnAxis && s.prevFullTurnAxis !== fullTurnAxis) {
        if (s.prevFullTurnAxis === 'x') rootRef.current.rotation.x = normalizeAnglePi(rootRef.current.rotation.x);
        if (s.prevFullTurnAxis === 'y') rootRef.current.rotation.y = normalizeAnglePi(rootRef.current.rotation.y);
        if (s.prevFullTurnAxis === 'z') rootRef.current.rotation.z = normalizeAnglePi(rootRef.current.rotation.z);
      }
      s.prevFullTurnAxis = fullTurnAxis;

      const rotRate = hasActiveAction ? 10 : 6;
      if (fullTurnAxis === 'y') {
        rootRef.current.rotation.y = targetRotY;
      } else {
        rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, rotRate, delta);
      }
      if (fullTurnAxis === 'x') {
        rootRef.current.rotation.x = targetRotX;
      } else {
        rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetRotX, rotRate, delta);
      }
      if (fullTurnAxis === 'z') {
        rootRef.current.rotation.z = targetRotZ;
      } else {
        rootRef.current.rotation.z = THREE.MathUtils.damp(rootRef.current.rotation.z, targetRotZ, rotRate, delta);
      }
    }

    if (eyesGroupRef.current) {
      eyesGroupRef.current.position.y = 0.07 + hopBounce * 0.08;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]} scale={0.86}>
      {/* Smooth Pillowy 3D Rounded Triangle Body */}
      <mesh geometry={bodyGeo} material={bodyPlushMat} />

      {/* Large Glossy Vertical Rounded Capsule Eyes */}
      <group ref={eyesGroupRef} position={[0, 0.07, 0.34]} rotation={[-0.08, 0, 0]}>
        <mesh
          ref={leftEyeOpenRef}
          material={glossyEyeMat}
          position={[-0.21, 0, 0.015]}
          scale={[1, 1, 0.78]}
        >
          <capsuleGeometry args={[0.088, 0.165, 14, 28]} />
        </mesh>
        <mesh
          ref={rightEyeOpenRef}
          material={glossyEyeMat}
          position={[0.21, 0, 0.015]}
          scale={[1, 1, 0.78]}
        >
          <capsuleGeometry args={[0.088, 0.165, 14, 28]} />
        </mesh>
      </group>

      {/* Cute Yawning Mouth (pre-warmed at tiny hidden scale behind face on mount) */}
      <mesh
        ref={mouthRef}
        frustumCulled={false}
        visible={false}
        material={glossyEyeMat}
        position={[0, -0.20, 0.34]}
      >
        <sphereGeometry args={[0.118, 24, 24]} />
      </mesh>

      {/* Single Cute Chubby Right Paw (kept visible at scale 0.001 tucked behind body so pawPlushMat compiles on frame 1 with zero mid-wave hitch) */}
      <group
        ref={pawGroupRef}
        frustumCulled={false}
        position={[-0.36, -0.20, -0.28]}
        scale={0.001}
      >
        {/* Plump Paw Cushion */}
        <mesh material={pawPlushMat} position={[0, -0.01, 0]} scale={[1.12, 0.96, 0.62]}>
          <sphereGeometry args={[0.145, 24, 22]} />
        </mesh>

        {/* 3 Chubby Rounded Toe Knuckles */}
        <mesh material={pawPlushMat} position={[-0.088, 0.112, 0.008]} scale={[0.98, 1.05, 0.76]}>
          <sphereGeometry args={[0.058, 18, 16]} />
        </mesh>
        <mesh material={pawPlushMat} position={[0, 0.138, 0.012]} scale={[1.0, 1.08, 0.78]}>
          <sphereGeometry args={[0.062, 18, 16]} />
        </mesh>
        <mesh material={pawPlushMat} position={[0.088, 0.112, 0.008]} scale={[0.98, 1.05, 0.76]}>
          <sphereGeometry args={[0.058, 18, 16]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Reusable 3D Plush Rounded-Triangle Dot Canvas with generous framing (zero edge clipping)
 */
export function DotCharacter3DCanvas({
  variant = 'blue',
  isHovered = false,
  govBehaviorRef = null,
  wakeSignalRef = null,
  onSleepStateChange = null,
}) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const [isSleeping, setIsSleeping] = useState(false);

  const handleSleepChange = (sleeping) => {
    setIsSleeping(sleeping);
    onSleepStateChange?.(sleeping);
  };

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
    <div className="relative w-full h-full">
      {/* Subtle floating Zzz indicator while Dot is snoozing */}
      {isSleeping && (
        <div className="absolute top-1 right-2 pointer-events-none select-none z-10 flex items-end gap-0.5 font-inter font-bold text-sky-200/90">
          <span className="text-[10px] leading-none dot-zzz-1">z</span>
          <span className="text-[12px] leading-none dot-zzz-2">z</span>
        </div>
      )}

      <Suspense fallback={null}>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 4.65], fov: 36 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
          }}
          style={{ width: '100%', height: '100%', background: 'transparent' }}
        >
          <hemisphereLight args={['#e0f2fe', variant === 'white' ? '#1e3a8a' : '#0038a8', variant === 'white' ? 1.25 : 1.4]} />
          <directionalLight position={[2.8, 4.2, 4.2]} intensity={2.15} color="#ffffff" />
          <directionalLight position={[-3.2, 1.8, -2.2]} intensity={1.35} color="#60a5fa" />
          <pointLight position={[0.4, 1.1, 3.6]} intensity={1.1} color="#ffffff" />
          <PlushTriangleDotMesh
            isHovered={isHovered}
            pointerRef={pointerRef}
            variant={variant}
            onSleepChange={handleSleepChange}
            govBehaviorRef={govBehaviorRef}
            wakeSignalRef={wakeSignalRef}
          />
        </Canvas>
      </Suspense>
    </div>
  );
}

const GOV_ROUTE = [2, 1, 0, 1]; // V -> O -> G -> O -> V

/**
 * Cute Small 3D Plush Rounded-Triangle Blue "Dot" Character Button
 * Performs randomized playful funny actions across the whole website, and hops smoothly across GOV letters when scrolled near GOV.
 */
export default function DotCharacterButton({ onClick }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isSleeping, setIsSleeping] = useState(false);
  const asideRef = useRef(null);
  const isSleepingRef = useRef(false);
  const wakeSignalRef = useRef(0);
  const govBehaviorRef = useRef({
    blend: 0,
    isHopping: false,
    isResting: false,
    hopT: 0,
    funnyAction: pickRandomFunnyAction(),
    actionT: 0,
    actionDur: 1.75,
    dir: -1,
  });

  const handleSleepStateChange = (sleeping) => {
    isSleepingRef.current = sleeping;
    setIsSleeping(sleeping);
  };

  const handleDotClick = (e) => {
    if (isSleepingRef.current || govBehaviorRef.current.isResting) {
      e.preventDefault();
      wakeSignalRef.current += 1;
      govBehaviorRef.current.isResting = false;
      isSleepingRef.current = false;
      setIsSleeping(false);
      return;
    }
    onClick?.(e);
  };

  useLayoutEffect(() => {
    const el = asideRef.current;
    if (!el) return;
    el.style.transformOrigin = 'center 70%';
    el.style.transform = 'none';
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HOP_DUR = 0.46;
    const ACTION_DUR = 1.85;
    const STEP_DUR = HOP_DUR + ACTION_DUR;

    let blend = 0;
    let seqTime = 0;
    let lastStepIndex = 0;
    let prevTime = performance.now();
    let rafId = null;
    let lastTransform = 'none';

    const setAsideOffset = (dx, dy, s, isAtRest) => {
      if (!asideRef.current) return;
      const next = isAtRest
        ? 'none'
        : `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
      if (next !== lastTransform) {
        lastTransform = next;
        asideRef.current.style.transformOrigin = 'center 70%';
        asideRef.current.style.transform = next;
      }
    };

    const scheduleStep = () => {
      if (rafId === null) {
        prevTime = performance.now();
        rafId = requestAnimationFrame(updatePosition);
      }
    };

    const computeAndApply = (now, advanceClock) => {
      const dt = advanceClock ? Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000)) : 0;
      if (advanceClock) prevTime = now;

      const winW = window.innerWidth;
      const winH = window.innerHeight;
      const pad = winW >= 640 ? 16 : 8;
      const btnSize = winW >= 640 ? 112 : 96;
      const restX = winW - btnSize - pad;
      const restY = winH - btnSize - pad;

      let nearGov = false;
      let govX = restX;
      let govY = restY;

      const govEl = document.getElementById('gov-wordmark-canvas');
      if (govEl && !reducedMotion && (!govBehaviorRef.current.isResting || blend > 0.05)) {
        const rect = govEl.getBoundingClientRect();
        if (rect.width > 40 && rect.top < winH * 0.88 && rect.bottom > 16) {
          nearGov = true;
          let spots = { gx: 0.28, ox: 0.50, vx: 0.72, gTop: 0.16, oTop: 0.16, vTop: 0.16 };
          if (govEl.dataset.govSpots) {
            try {
              spots = JSON.parse(govEl.dataset.govSpots);
            } catch {
              // fallback to defaults
            }
          }

          const letterFracs = [spots.gx, spots.ox, spots.vx];
          const topFracs = [spots.gTop ?? 0.16, spots.oTop ?? 0.16, spots.vTop ?? 0.16];
          if (advanceClock && blend > 0.90 && !govBehaviorRef.current.isResting) {
            seqTime += dt;
          }

          const stepIndex = Math.floor(seqTime / STEP_DUR);
          const localT = seqTime - stepIndex * STEP_DUR;
          const fromIdx = GOV_ROUTE[stepIndex % GOV_ROUTE.length];
          const toIdx = GOV_ROUTE[(stepIndex + 1) % GOV_ROUTE.length];
          const fromFrac = letterFracs[fromIdx];
          const toFrac = letterFracs[toIdx];
          const fromTop = topFracs[fromIdx];
          const toTop = topFracs[toIdx];

          let currentFrac = fromFrac;
          let currentTopFrac = fromTop;
          let hopLiftPx = 0;
          const gb = govBehaviorRef.current;

          if (localT < ACTION_DUR) {
            currentFrac = fromFrac;
            currentTopFrac = fromTop;
            if (stepIndex !== lastStepIndex) {
              lastStepIndex = stepIndex;
              gb.funnyAction = pickRandomFunnyAction(gb.funnyAction);
            }
            gb.isHopping = false;
            gb.actionT = localT;
            gb.actionDur = ACTION_DUR;
          } else {
            const hp = (localT - ACTION_DUR) / HOP_DUR;
            const eased = hp * hp * (3 - 2 * hp);
            currentFrac = fromFrac + (toFrac - fromFrac) * eased;
            currentTopFrac = fromTop + (toTop - fromTop) * eased;
            hopLiftPx = Math.sin(hp * Math.PI) * 12;
            gb.isHopping = true;
            gb.hopT = hp;
            gb.dir = toFrac >= fromFrac ? 1 : -1;
          }

          const clampedFrac = Math.max(spots.gx, Math.min(spots.vx, currentFrac));
          const letterTopY = rect.top + rect.height * currentTopFrac;
          govX = rect.left + rect.width * clampedFrac - btnSize * 0.5;
          govY = letterTopY - btnSize * 0.69 - hopLiftPx;
        }
      }

      if (!nearGov && blend < 0.05) {
        seqTime = 0;
        govBehaviorRef.current.isHopping = false;
      }

      if (advanceClock) {
        const targetBlend = nearGov ? 1 : 0;
        const lerpSpeed = nearGov ? 8.5 : 10.0;
        blend += (targetBlend - blend) * Math.min(1, dt * lerpSpeed);
        if (Math.abs(targetBlend - blend) < 0.002) blend = targetBlend;
      }

      govBehaviorRef.current.blend = blend;

      const isAtRest = !nearGov && blend === 0;
      if (isAtRest) {
        setAsideOffset(0, 0, 1, true);
      } else {
        const smoothBlend = blend * blend * (3 - 2 * blend);
        const flightArc = blend > 0.01 && blend < 0.99 ? Math.sin(blend * Math.PI) * Math.min(36, winH * 0.045) : 0;
        const dx = (govX - restX) * smoothBlend;
        const dy = (govY - restY) * smoothBlend - flightArc;
        const curScale = 1 - smoothBlend * 0.24;
        setAsideOffset(dx, dy, curScale, false);
      }

      return nearGov || blend > 0;
    };

    const updatePosition = (now) => {
      rafId = null;
      const keepLooping = computeAndApply(now, true);
      if (keepLooping) {
        rafId = requestAnimationFrame(updatePosition);
      }
    };

    const handleScrollOrResize = () => {
      const govEl = document.getElementById('gov-wordmark-canvas');
      const winH = window.innerHeight;
      let shouldCheck = blend > 0;
      if (!shouldCheck && govEl) {
        const rect = govEl.getBoundingClientRect();
        shouldCheck = rect.width > 40 && rect.top < winH * 0.88 && rect.bottom > 16;
      }
      if (!shouldCheck) return;

      // Sync position immediately on scroll while active so Dot never lags behind fast scroll on GOV
      if (blend > 0) {
        computeAndApply(performance.now(), false);
      }
      scheduleStep();
    };

    scheduleStep();
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, []);

  return (
    <aside
      ref={asideRef}
      aria-label="Dot AI Assistant"
      className="fixed bottom-2 right-2 sm:bottom-4 sm:right-4 z-[9999] font-inter pointer-events-none"
    >
      <motion.button
        type="button"
        onClick={handleDotClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        title={isSleeping ? 'Tap to wake Dot' : 'Chat with Dot'}
        aria-label={isSleeping ? 'Tap to wake sleeping Dot AI' : 'Open Chat with Dot AI'}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 14 }}
        transition={{ type: 'spring', damping: 20, stiffness: 260, delay: 0.05 }}
        whileTap={{ scale: 0.92 }}
        className="group relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 cursor-pointer pointer-events-auto select-none focus:outline-none bg-transparent"
      >
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 pointer-events-none">
          <DotCharacter3DCanvas
            variant="blue"
            isHovered={isHovered}
            govBehaviorRef={govBehaviorRef}
            wakeSignalRef={wakeSignalRef}
            onSleepStateChange={handleSleepStateChange}
          />
        </div>
      </motion.button>
    </aside>
  );
}
