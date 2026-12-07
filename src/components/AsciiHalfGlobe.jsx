import React, { useEffect, useRef } from 'react';

const ASCII_GLYPHS = '01{}<>/\\*#@%&+=:~^AVGO$?[]';

// Simplified geographic [lon, lat] polygons for Real Earth landmasses
const EARTH_CONTINENT_POLYGONS = [
  // North America
  [
    [-168, 65], [-162, 55], [-138, 59], [-125, 48], [-124, 40], [-117, 32],
    [-110, 23], [-105, 20], [-92, 15], [-84, 9], [-78, 9], [-83, 15],
    [-88, 21], [-97, 26], [-90, 29], [-82, 25], [-80, 32], [-75, 35],
    [-70, 42], [-66, 44], [-55, 47], [-58, 52], [-64, 60], [-78, 62],
    [-82, 54], [-94, 59], [-90, 68], [-115, 72], [-140, 70], [-162, 71],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-22, 70], [-18, 78], [-32, 83], [-68, 78], [-55, 68],
  ],
  // South America
  [
    [-78, 9], [-72, 11], [-62, 10], [-50, 1], [-35, -6], [-39, -15],
    [-42, -23], [-52, -33], [-62, -41], [-67, -54], [-74, -52], [-73, -38],
    [-71, -18], [-81, -5], [-79, 2],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [6, 61],
    [15, 68], [28, 71], [40, 67], [48, 66], [42, 54], [38, 46], [29, 41],
    [24, 37], [18, 40], [16, 38], [12, 43], [8, 44], [3, 42], [-5, 36],
  ],
  // UK & Ireland
  [
    [-10, 51], [-6, 59], [2, 53], [-5, 50],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [25, 32], [33, 31],
    [43, 12], [51, 12], [44, 2], [40, -10], [35, -24], [28, -33],
    [18, -35], [14, -22], [12, -6], [9, 4], [-8, 5], [-16, 11],
  ],
  // Madagascar
  [
    [44, -25], [49, -13], [50, -18], [47, -25],
  ],
  // Asia + Middle East + India + SE Asia + Siberia
  [
    [29, 41], [36, 36], [35, 29], [43, 13], [59, 22], [56, 26], [66, 25],
    [72, 20], [77, 8], [82, 16], [89, 22], [95, 16], [100, 13], [104, 2],
    [105, 10], [109, 13], [108, 21], [120, 24], [122, 31], [120, 39],
    [129, 35], [131, 42], [141, 52], [138, 58], [162, 60], [178, 66],
    [170, 70], [135, 72], [104, 77], [72, 73], [58, 69], [48, 66],
    [42, 54], [48, 44], [40, 42],
  ],
  // Japan
  [
    [130, 31], [135, 34], [141, 40], [145, 44], [140, 42], [136, 37], [131, 34],
  ],
  // Indonesia / Borneo / New Guinea
  [
    [96, 5], [106, -6], [116, -8], [118, 4], [110, 1],
  ],
  [
    [131, -2], [149, -10], [142, -5], [135, -4],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [137, -14], [142, -11], [146, -18],
    [153, -27], [150, -37], [140, -38], [130, -32], [115, -35], [113, -26],
  ],
];

function isPointInPoly(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isEarthLand(lon, lat) {
  if (lat < -68) return true;
  for (let i = 0; i < EARTH_CONTINENT_POLYGONS.length; i++) {
    if (isPointInPoly(lon, lat, EARTH_CONTINENT_POLYGONS[i])) return true;
  }
  return false;
}

function buildEarthNodes() {
  const nodes = [];
  const latBands = 44;

  for (let latIdx = 1; latIdx < latBands; latIdx++) {
    const lat = -90 + (latIdx / latBands) * 180;
    const phi = (lat * Math.PI) / 180;
    const ringRadius = Math.cos(phi);
    const y = Math.sin(phi);
    const lonCount = Math.max(12, Math.round(ringRadius * 96));

    for (let lonIdx = 0; lonIdx < lonCount; lonIdx++) {
      const lon = -180 + (lonIdx / lonCount) * 360;
      const theta = (lon * Math.PI) / 180;
      const land = isEarthLand(lon, lat);

      // Keep dense points for real continents, plus sparse faint ocean graticule points for spherical depth
      if (!land && (latIdx % 3 !== 0 || lonIdx % 3 !== 0)) continue;

      nodes.push({
        x: ringRadius * Math.sin(theta),
        y,
        z: ringRadius * Math.cos(theta),
        isLand: land,
        glyphIdx: Math.floor(Math.random() * ASCII_GLYPHS.length),
        nextSwapAt: Math.random() * 1400,
        swapInterval: land ? 160 + Math.random() * 520 : 500 + Math.random() * 900,
        isBlueAccent: land && Math.random() < 0.24,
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
    const nodes = buildEarthNodes();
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

      // Center Real Earth sphere right along bottom border so only upper half hemisphere rises above footer
      const cx = width * 0.5;
      const cy = height * 1.02;
      const radius = Math.min(width * 0.45, height * 0.9);
      const fov = radius * 2.9;

      // Start showing Africa/Europe/Asia/Americas clearly and rotate smoothly eastward
      const rotY = t * 0.24 - 0.55;
      const tiltX = 0.22;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);

      // Subtle planetary rim glow around upper hemisphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.01, Math.PI, 0);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const baseFontSize = Math.max(8, Math.min(12, Math.round(radius / 28)));

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        if (!reducedMotion && elapsed >= node.nextSwapAt) {
          node.glyphIdx = (node.glyphIdx + 1 + Math.floor(Math.random() * 7)) % ASCII_GLYPHS.length;
          node.nextSwapAt = elapsed + node.swapInterval;
        }

        const x1 = node.x * cosY + node.z * sinY;
        const z1 = -node.x * sinY + node.z * cosY;
        const y2 = node.y * cosX - z1 * sinX;
        const z2 = node.y * sinX + z1 * cosX;

        const wz = z2 * radius;
        const persp = fov / (fov - wz);
        const sx = cx + x1 * radius * persp;
        const sy = cy - y2 * radius * persp;

        if (sy > height + 14) continue;

        const depthNorm = (z2 + 1) * 0.5; // 0 (back) .. 1 (front)

        if (node.isLand) {
          // Real Earth continents: crisp bright white & electric-cyan ASCII characters
          const alpha = 0.14 + 0.84 * Math.pow(depthNorm, 1.55);
          const fontSize = Math.max(8, Math.round(baseFontSize * (0.8 + 0.32 * depthNorm)));
          ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
          ctx.fillStyle = node.isBlueAccent
            ? `rgba(56, 189, 248, ${(alpha * 0.92).toFixed(3)})`
            : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.fillText(ASCII_GLYPHS[node.glyphIdx], sx, sy);
        } else {
          // Subtle dim ocean graticule markers so sphere geometry remains legible
          const oceanAlpha = 0.04 + 0.12 * depthNorm;
          ctx.font = `400 ${Math.max(7, baseFontSize - 2)}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
          ctx.fillStyle = `rgba(148, 163, 184, ${oceanAlpha.toFixed(3)})`;
          ctx.fillText('.', sx, sy);
        }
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
        aria-label="Rotating 3D Real Earth ASCII Half-Globe"
        className="w-full h-[220px] sm:h-[290px] md:h-[360px] lg:h-[400px] block pointer-events-none"
      />
    </div>
  );
}
