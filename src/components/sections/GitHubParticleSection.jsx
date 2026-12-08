import React, { useEffect, useRef } from 'react';
import skillsSecBottomImg from '../../assets/projects/SkillsSecBottom.png';

// Change this hex/RGB color later to restyle all GitHub logo particles
const PARTICLE_COLOR = '#ffffff';

const GITHUB_SVG_PATH =
  'M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z';

const GITHUB_PROFILE_URL = 'https://github.com/govardhanprabhavathi';
const TWO_PI = Math.PI * 2;

function buildGitHub3DParticles(width, height) {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const offCtx = off.getContext('2d', { willReadFrequently: true });
  if (!offCtx) return { particles: [], stars: [] };

  const logoDiameter = Math.min(width, height) * 0.56;
  const halfLogo = logoDiameter * 0.5;
  const scale = logoDiameter / 20;
  const cx = width * 0.5;
  const cy = height * 0.5;

  offCtx.clearRect(0, 0, width, height);
  offCtx.save();
  offCtx.translate(cx - 12 * scale, cy - 12 * scale);
  offCtx.scale(scale, scale);
  offCtx.fillStyle = '#ffffff';
  offCtx.fill(new Path2D(GITHUB_SVG_PATH), 'evenodd');
  offCtx.restore();

  const imgData = offCtx.getImageData(0, 0, width, height).data;
  // Ultra-dense pixel-level sampling (step = 1) capped smoothly for ~15k crisp micro-particles
  const step = 1;
  const particles = [];

  const isFilled = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return false;
    return imgData[(y * width + x) * 4 + 3] > 135;
  };

  // Scale density so smaller micro-particles are 3x denser (~54k-65k) across viewport sizes
  const interiorSamples = Math.min(2.16, Math.max(1.26, 126000 / Math.max(1, logoDiameter * logoDiameter)));

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (!isFilled(x, y)) continue;

      const isEdge =
        !isFilled(x - 1, y) ||
        !isFilled(x + 1, y) ||
        !isFilled(x, y - 1) ||
        !isFilled(x, y + 1);

      const countHere = isEdge
        ? 2
        : Math.floor(interiorSamples) + (Math.random() < interiorSamples % 1 ? 1 : 0);

      for (let s = 0; s < countHere; s++) {
        const jitterX = (Math.random() - 0.5) * (isEdge ? 0.55 : 1.05);
        const jitterY = (Math.random() - 0.5) * (isEdge ? 0.55 : 1.05);

        // Local 3D coordinates centered at (0, 0, 0)
        const lx = x + jitterX - cx;
        const ly = y + jitterY - cy;
        const rNorm = Math.min(1, Math.hypot(lx, ly) / Math.max(1, halfLogo));

        // Subtle 3D domed front face (uniformly bright, no dark shadow bands)
        const frontZ = 3 + 5.5 * (1 - rNorm * rNorm) + (Math.random() - 0.5) * 1.4;

        particles.push({
          ox: lx,
          oy: ly,
          oz: frontZ,
          dx: 0,
          dy: 0,
          dz: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          r: isEdge ? 0.28 : 0.19 + Math.random() * 0.11,
          isEdge,
          baseLayer: isEdge ? 3 : 2,
          swirlSign: Math.random() > 0.5 ? 1 : -1,
          zKick: (Math.random() - 0.38) * 1.4,
        });
      }

      // Fine 3D side-wall extrusion along contour edges
      if (isEdge) {
        const lx = x + (Math.random() - 0.5) * 0.45 - cx;
        const ly = y + (Math.random() - 0.5) * 0.45 - cy;
        const depthLayers = [-2.5, -5.5, -8.5, -11.5];
        for (let dIdx = 0; dIdx < depthLayers.length; dIdx++) {
          particles.push({
            ox: lx + (Math.random() - 0.5) * 0.45,
            oy: ly + (Math.random() - 0.5) * 0.45,
            oz: depthLayers[dIdx] + (Math.random() - 0.5) * 0.85,
            dx: 0,
            dy: 0,
            dz: 0,
            vx: 0,
            vy: 0,
            vz: 0,
            r: 0.24 - dIdx * 0.015,
            isEdge: true,
            baseLayer: dIdx < 2 ? 1 : 0,
            swirlSign: Math.random() > 0.5 ? 1 : -1,
            zKick: (Math.random() - 0.6) * 1.4,
          });
        }
      }
    }
  }

  // Subtle ambient space dust floating around the 3D GitHub emblem
  const stars = [];
  const starCount = 140;
  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: (Math.random() - 0.5) * width * 0.95,
      y: (Math.random() - 0.5) * height * 0.92,
      z: (Math.random() - 0.5) * 260 - 40,
      r: 0.32 + Math.random() * 0.42,
      speed: 0.2 + Math.random() * 0.45,
      phase: Math.random() * TWO_PI,
      bucket: Math.random() > 0.6 ? 1 : 0,
    });
  }

  return { particles, stars };
}

export default function GitHubParticleSection() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let stars = [];
    let rafId = null;
    let isVisible = false;
    const startTime = performance.now();

    const pointer = {
      active: false,
      dragging: false,
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      vx: 0,
      vy: 0,
      normX: 0,
      normY: 0,
      smoothNormX: 0,
      smoothNormY: 0,
      downX: 0,
      downY: 0,
      dragDist: 0,
    };

    const rebuild = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(280, Math.round(rect.width));
      height = Math.max(280, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const built = buildGitHub3DParticles(width, height);
      particles = built.particles;
      stars = built.stars;
    };

    const renderFrame = (now) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const t = reducedMotion ? 0.6 : (now - startTime) * 0.001;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const fov = 560;

      // Smooth pointer tilt interpolation
      const targetNormX = pointer.active ? pointer.normX : 0;
      const targetNormY = pointer.active ? pointer.normY : 0;
      pointer.smoothNormX += (targetNormX - pointer.smoothNormX) * 0.075;
      pointer.smoothNormY += (targetNormY - pointer.smoothNormY) * 0.075;

      // 3D floating space motion: balanced orbital tilt + zero-gravity bob
      const floatY = reducedMotion ? 0 : Math.sin(t * 1.1) * 9.0;
      const floatX = reducedMotion ? 0 : Math.cos(t * 0.68) * 4.0;
      const rotY = (reducedMotion ? 0.12 : Math.sin(t * 0.72) * 0.19) + pointer.smoothNormX * 0.22;
      const rotX = (reducedMotion ? -0.06 : Math.cos(t * 0.56) * 0.11) - pointer.smoothNormY * 0.16;
      const rotZ = reducedMotion ? 0 : Math.sin(t * 0.44) * 0.045;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosZ = Math.cos(rotZ);
      const sinZ = Math.sin(rotZ);

      const radius = pointer.dragging ? 175 : 102;
      const radiusSq = radius * radius;
      const forceScale = pointer.dragging ? 16.0 : 8.8;
      const springK = pointer.dragging ? 0.14 : 0.23;
      const damping = pointer.dragging ? 0.76 : 0.73;

      pointer.vx *= 0.64;
      pointer.vy *= 0.64;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = PARTICLE_COLOR;

      // 4 depth-shaded white buckets for true 3D volume in just 4 draw calls
      const bucketPts = [[], [], [], []];

      // Ambient 3D space dust motes floating in parallax behind & around logo
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sxLocal = s.x - pointer.smoothNormX * 14 + Math.sin(t * s.speed + s.phase) * 7;
        const syLocal = s.y - pointer.smoothNormY * 14 + Math.cos(t * s.speed * 0.8 + s.phase) * 7;
        const pScale = fov / Math.max(120, fov - s.z);
        const sx = cx + sxLocal * pScale;
        const sy = cy + syLocal * pScale;
        bucketPts[s.bucket].push(sx, sy, s.r * pScale);
      }

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];

        // 1. Rotate rest 3D model position (Z roll -> Y yaw -> X pitch)
        const x0 = pt.ox * cosZ - pt.oy * sinZ;
        const y0 = pt.ox * sinZ + pt.oy * cosZ;
        const x1 = x0 * cosY - pt.oz * sinY;
        const z1 = x0 * sinY + pt.oz * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const targetX = x1 + floatX;
        const targetY = y2 + floatY;
        const targetZ = z2;

        // Current 3D particle position = floating rotated target + interactive offset
        const curX = targetX + pt.dx;
        const curY = targetY + pt.dy;
        const curZ = targetZ + pt.dz;

        const persp = fov / Math.max(110, fov - curZ);
        const screenX = cx + curX * persp;
        const screenY = cy + curY * persp;

        if (pointer.active && !reducedMotion) {
          const pdx = screenX - pointer.x;
          const pdy = screenY - pointer.y;
          const distSq = pdx * pdx + pdy * pdy;

          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq) || 0.001;
            const falloff = 1 - dist / radius;
            const strength = falloff * falloff * forceScale;
            const nx = pdx / dist;
            const ny = pdy / dist;
            const tx = -ny * pt.swirlSign;
            const ty = nx * pt.swirlSign;

            pt.vx += nx * strength + tx * strength * (pointer.dragging ? 0.58 : 0.34) + pointer.vx * falloff * 0.42;
            pt.vy += ny * strength + ty * strength * (pointer.dragging ? 0.58 : 0.34) + pointer.vy * falloff * 0.42;
            pt.vz += pt.zKick * strength * 1.45;
          }
        }

        let fx = screenX;
        let fy = screenY;
        let finalPersp = persp;

        if (
          pt.dx !== 0 ||
          pt.dy !== 0 ||
          pt.dz !== 0 ||
          pt.vx !== 0 ||
          pt.vy !== 0 ||
          pt.vz !== 0
        ) {
          // Immediate critically-damped 3D spring back onto the floating logo
          pt.vx = (pt.vx - pt.dx * springK) * damping;
          pt.vy = (pt.vy - pt.dy * springK) * damping;
          pt.vz = (pt.vz - pt.dz * springK) * damping;

          pt.dx += pt.vx;
          pt.dy += pt.vy;
          pt.dz += pt.vz;

          if (
            Math.abs(pt.dx) < 0.05 &&
            Math.abs(pt.dy) < 0.05 &&
            Math.abs(pt.dz) < 0.05 &&
            Math.abs(pt.vx) < 0.04 &&
            Math.abs(pt.vy) < 0.04 &&
            Math.abs(pt.vz) < 0.04
          ) {
            pt.dx = 0;
            pt.dy = 0;
            pt.dz = 0;
            pt.vx = 0;
            pt.vy = 0;
            pt.vz = 0;
          }

          const finalZ = targetZ + pt.dz;
          finalPersp = fov / Math.max(110, fov - finalZ);
          fx = cx + (targetX + pt.dx) * finalPersp;
          fy = cy + (targetY + pt.dy) * finalPersp;
        }

        const fr = Math.max(0.16, pt.r * finalPersp);

        bucketPts[pt.baseLayer].push(fx, fy, fr);
      }

      const bucketAlphas = [0.32, 0.56, 0.88, 1.0];
      for (let b = 0; b < 4; b++) {
        const arr = bucketPts[b];
        if (arr.length === 0) continue;
        ctx.globalAlpha = bucketAlphas[b];
        ctx.beginPath();
        for (let j = 0; j < arr.length; j += 3) {
          const x = arr[j];
          const y = arr[j + 1];
          const r = arr[j + 2];
          ctx.rect(x - r, y - r, r * 2, r * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion && isVisible) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null && isVisible) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const updatePointerCoords = (e) => {
      const rect = canvas.getBoundingClientRect();
      const nextX = e.clientX - rect.left;
      const nextY = e.clientY - rect.top;
      if (pointer.prevX > -9000) {
        pointer.vx = Math.max(-28, Math.min(28, nextX - pointer.prevX));
        pointer.vy = Math.max(-28, Math.min(28, nextY - pointer.prevY));
      }
      pointer.prevX = nextX;
      pointer.prevY = nextY;
      pointer.x = nextX;
      pointer.y = nextY;
      pointer.normX = ((nextX / Math.max(1, rect.width)) - 0.5) * 2;
      pointer.normY = ((nextY / Math.max(1, rect.height)) - 0.5) * 2;
    };

    const onPointerEnter = (e) => {
      pointer.active = true;
      pointer.prevX = -9999;
      pointer.prevY = -9999;
      updatePointerCoords(e);
      startLoop();
    };

    const onPointerMove = (e) => {
      pointer.active = true;
      updatePointerCoords(e);
      if (pointer.dragging) {
        pointer.dragDist = Math.hypot(pointer.x - pointer.downX, pointer.y - pointer.downY);
      }
      startLoop();
    };

    const onPointerDown = (e) => {
      pointer.active = true;
      pointer.dragging = true;
      pointer.prevX = -9999;
      pointer.prevY = -9999;
      updatePointerCoords(e);
      pointer.downX = pointer.x;
      pointer.downY = pointer.y;
      pointer.dragDist = 0;
      startLoop();
    };

    const onPointerUp = () => {
      if (pointer.dragging && pointer.dragDist < 6) {
        window.open(GITHUB_PROFILE_URL, '_blank', 'noopener,noreferrer');
      }
      pointer.dragging = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.dragging = false;
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.prevX = -9999;
      pointer.prevY = -9999;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    rebuild();
    renderFrame(performance.now());

    const resizeObserver = new ResizeObserver(() => {
      rebuild();
      renderFrame(performance.now());
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible) {
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: '260px 0px', threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    canvas.addEventListener('pointerenter', onPointerEnter, { passive: true });
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointercancel', onPointerLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener('pointerenter', onPointerEnter);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointercancel', onPointerLeave);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="github-particle"
      className="relative w-full bg-black text-white pt-10 pb-0 sm:pt-14 sm:pb-0 flex flex-col items-center justify-center select-none overflow-hidden font-inter"
    >
      <div className="text-center relative z-10 px-4">
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-wide text-white select-none"
          style={{
            fontFamily: '"Sedgwick Ave Display", "Permanent Marker", cursive, sans-serif',
            letterSpacing: '0.04em'
          }}
        >
          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-zinc-200 transition-colors cursor-pointer"
          >
            My GitHub
          </a>
        </h2>
      </div>

      <div className="relative w-full max-w-[580px] px-4 flex flex-col items-center">
        <canvas
          ref={canvasRef}
          aria-label="Interactive 3D GitHub Logo — hover or drag to disperse particles, click to open GitHub"
          className="w-full h-[360px] sm:h-[430px] md:h-[470px] block cursor-grab active:cursor-grabbing touch-pan-y"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black to-transparent" />
      </div>

      {/* Full-Bleed Wine Glass Black-to-White Transition Graphic */}
      <div className="w-full mt-4 sm:mt-8 md:mt-10 overflow-hidden relative z-10 select-none pointer-events-none">
        <img
          src={skillsSecBottomImg}
          alt="Wine Glass Section Transition Graphic"
          className="w-full h-auto object-cover block select-none pointer-events-none"
          loading="lazy"
          decoding="async"
        />
      </div>
    </section>
  );
}
