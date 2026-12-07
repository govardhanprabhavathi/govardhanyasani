import React, { useEffect, useRef } from 'react';

const ASCII_GLYPHS = '01{}<>/\\*#@%&+=:~^AVGO$?[]';

function buildGlobeNodes() {
  const nodes = [];
  const latBands = 22;

  for (let latIdx = 1; latIdx < latBands; latIdx++) {
    const phi = (latIdx / latBands) * Math.PI - Math.PI / 2; // -pi/2 .. +pi/2
    const ringRadius = Math.cos(phi);
    const y = Math.sin(phi);
    const lonCount = Math.max(8, Math.round(ringRadius * 48));

    for (let lonIdx = 0; lonIdx < lonCount; lonIdx++) {
      const theta = (lonIdx / lonCount) * Math.PI * 2;
      nodes.push({
        x: ringRadius * Math.cos(theta),
        y,
        z: ringRadius * Math.sin(theta),
        glyphIdx: Math.floor(Math.random() * ASCII_GLYPHS.length),
        nextSwapAt: Math.random() * 1400,
        swapInterval: 180 + Math.random() * 650,
        isBlueAccent: Math.random() < 0.22,
      });
    }
  }

  return nodes;
}

export default function AsciiHalfGlobe() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = buildGlobeNodes();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;
    const startTime = performance.now();

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, Math.round(rect.width));
      height = Math.max(180, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now) => {
      const elapsed = now - startTime;
      const t = reducedMotion ? 0 : elapsed * 0.001;

      ctx.clearRect(0, 0, width, height);

      // Center sphere right at bottom border so only upper half hemisphere peeks out above the footer
      const cx = width * 0.5;
      const cy = height * 1.02;
      const radius = Math.min(width * 0.45, height * 0.88);
      const fov = radius * 2.8;

      const rotY = t * 0.26;
      const tiltX = 0.26; // slight axial tilt showing curved latitude bands clearly
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const baseFontSize = Math.max(9, Math.min(13, Math.round(radius / 26)));

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        if (!reducedMotion && elapsed >= node.nextSwapAt) {
          node.glyphIdx = (node.glyphIdx + 1 + Math.floor(Math.random() * 7)) % ASCII_GLYPHS.length;
          node.nextSwapAt = elapsed + node.swapInterval;
        }

        // Rotate around Y then apply slight axial X tilt
        const x1 = node.x * cosY - node.z * sinY;
        const z1 = node.x * sinY + node.z * cosY;
        const y2 = node.y * cosX - z1 * sinX;
        const z2 = node.y * sinX + z1 * cosX;

        const wz = z2 * radius;
        const persp = fov / (fov - wz);
        const sx = cx + x1 * radius * persp;
        const sy = cy - y2 * radius * persp;

        // Skip glyphs completely below visible canvas border
        if (sy > height + 16) continue;

        // Depth shading: back-facing dots dim subtly, front-facing glyphs glow crisp white/cyan
        const depthNorm = (z2 + 1) * 0.5; // 0 (back) .. 1 (front)
        const alpha = 0.12 + 0.82 * Math.pow(depthNorm, 1.45);
        const fontSize = Math.max(8, Math.round(baseFontSize * (0.78 + 0.34 * depthNorm)));

        ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
        ctx.fillStyle = node.isBlueAccent
          ? `rgba(56, 189, 248, ${(alpha * 0.92).toFixed(3)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;

        ctx.fillText(ASCII_GLYPHS[node.glyphIdx], sx, sy);
      }

      if (isVisible && !reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null && isVisible) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    syncSize();
    drawFrame(performance.now());
    startLoop();

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      drawFrame(performance.now());
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: '180px 0px', threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-5xl mx-auto overflow-hidden">
      <canvas
        ref={canvasRef}
        aria-label="Rotating 3D ASCII Values Half-Globe"
        className="w-full h-[220px] sm:h-[290px] md:h-[360px] lg:h-[400px] block pointer-events-none"
      />
    </div>
  );
}
