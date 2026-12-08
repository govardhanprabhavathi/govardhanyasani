import React, { useEffect, useRef } from 'react';
import asciiRefUrl from '../../ASCII REF.jpeg';

const GLYPH_TIERS = [
  ['.', ',', ':', '-', '~', '_'],
  [':', ';', '-', '=', '~', '^', '!'],
  ['+', '*', '=', '/', '\\', '?', '(', ')', 'c', 'r'],
  ['#', '@', '%', '&', 'W', 'M', '8', '$', '0', 'X'],
];

const WILD_GLYPHS = '@#%&$08WM*+=/?~^!:.-';

function pickRandomGlyph(tier) {
  if (Math.random() < 0.05) {
    return WILD_GLYPHS[Math.floor(Math.random() * WILD_GLYPHS.length)];
  }
  const jitterTier =
    Math.random() < 0.1
      ? Math.max(0, Math.min(3, tier + (Math.random() < 0.5 ? -1 : 1)))
      : tier;
  const pool = GLYPH_TIERS[jitterTier];
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildLowDetailPortraitBuffer(img) {
  // Smooth two-pass downsample removes fine pores/micro-noise while keeping clean facial planes
  const low = document.createElement('canvas');
  const lowSize = 64;
  low.width = lowSize;
  low.height = lowSize;
  const lowCtx = low.getContext('2d', { willReadFrequently: true });
  if (!lowCtx) return { canvas: img, centerShiftRatio: 0 };

  lowCtx.imageSmoothingEnabled = true;
  lowCtx.imageSmoothingQuality = 'high';
  lowCtx.fillStyle = '#000000';
  lowCtx.fillRect(0, 0, lowSize, lowSize);
  lowCtx.drawImage(img, 0, 0, lowSize, lowSize);

  // Detect head & neck horizontal bounding box (y < 72%) so silhouette centers precisely under GOV
  const lowData = lowCtx.getImageData(0, 0, lowSize, lowSize).data;
  let minHeadX = lowSize;
  let maxHeadX = 0;
  const maxY = Math.floor(lowSize * 0.74);
  for (let y = 0; y < maxY; y++) {
    for (let x = 0; x < lowSize; x++) {
      const idx = (y * lowSize + x) * 4;
      const lum = (0.299 * lowData[idx] + 0.587 * lowData[idx + 1] + 0.114 * lowData[idx + 2]) / 255;
      if (lum > 0.10) {
        if (x < minHeadX) minHeadX = x;
        if (x > maxHeadX) maxHeadX = x;
      }
    }
  }

  let centerShiftRatio = 0;
  if (maxHeadX > minHeadX) {
    const headMidX = (minHeadX + maxHeadX) * 0.5;
    centerShiftRatio = (lowSize * 0.5 - headMidX) / lowSize;
  }

  return { canvas: low, centerShiftRatio };
}

function buildPortraitCells(img, width, height) {
  // Maintain exact 1:1 proportions with dense, small monospace glyph pitch
  const pitch = width < 480 ? 3.5 : 4.2;
  const cols = Math.max(96, Math.round(width / pitch));
  const rows = cols;

  const sampleScale = 2;
  const offW = cols * sampleScale;
  const offH = rows * sampleScale;

  const off = document.createElement('canvas');
  off.width = offW;
  off.height = offH;
  const offCtx = off.getContext('2d', { willReadFrequently: true });
  if (!offCtx) return { cells: [], cols, rows };

  const { canvas: softSource, centerShiftRatio } = buildLowDetailPortraitBuffer(img);
  const shiftX = Math.round(centerShiftRatio * offW);

  offCtx.imageSmoothingEnabled = true;
  offCtx.imageSmoothingQuality = 'high';
  offCtx.fillStyle = '#000000';
  offCtx.fillRect(0, 0, offW, offH);
  offCtx.drawImage(softSource, shiftX, 0, offW, offH);

  const imgData = offCtx.getImageData(0, 0, offW, offH).data;
  const cellW = width / cols;
  const cellH = height / rows;
  const now = performance.now();
  const cells = [];

  for (let row = 0; row < rows; row++) {
    const ny = row / (rows - 1);
    const edgeFadeY = Math.min(1, ny / 0.025);

    for (let col = 0; col < cols; col++) {
      const nx = col / (cols - 1);
      const edgeFadeX = Math.min(1, nx / 0.03) * Math.min(1, (1 - nx) / 0.03);

      let sumLum = 0;
      let maxLum = 0;
      const basePy = row * sampleScale;
      const basePx = col * sampleScale;

      for (let sy = 0; sy < sampleScale; sy++) {
        const py = basePy + sy;
        for (let sx = 0; sx < sampleScale; sx++) {
          const px = basePx + sx;
          const idx = (py * offW + px) * 4;
          const lum =
            (0.299 * imgData[idx] + 0.587 * imgData[idx + 1] + 0.114 * imgData[idx + 2]) / 255;
          sumLum += lum;
          if (lum > maxLum) maxLum = lum;
        }
      }

      const avgLum = sumLum / (sampleScale * sampleScale);
      const lum = (0.45 * maxLum + 0.55 * avgLum) * edgeFadeX * edgeFadeY;
      const threshold = ny > 0.70 ? 0.055 : 0.088;

      if (lum < threshold) continue;

      const norm = Math.min(1, Math.max(0, (lum - threshold) / 0.72));
      const tone = Math.pow(norm, 0.85);
      const bucket = Math.min(3, Math.floor(tone * 3.99));

      cells.push({
        x: (col + 0.5) * cellW,
        y: (row + 0.5) * cellH,
        dx: 0,
        dy: 0,
        vx: 0,
        vy: 0,
        swirlSign: Math.random() > 0.5 ? 1 : -1,
        nx,
        ny,
        tier: bucket,
        bucket,
        ch: pickRandomGlyph(bucket),
        nextFlip: now + Math.random() * 220,
        period: 45 + Math.random() * 195,
      });
    }
  }

  return { cells, cols, rows };
}

export default function AsciiFacePortrait() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cells = [];
    let cols = 156;
    let rows = 156;
    let fontStr = '';
    let lastDrawTime = -100;
    let rafId = null;
    let isVisible = false;
    let loadedImg = null;
    let hasActiveDisplacement = false;
    const pointer = {
      active: false,
      dragging: false,
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      vx: 0,
      vy: 0,
    };

    const rebuild = () => {
      if (!loadedImg) return;
      const rect = canvas.getBoundingClientRect();
      width = Math.max(260, Math.round(rect.width));
      height = Math.max(260, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const built = buildPortraitCells(loadedImg, width, height);
      cells = built.cells;
      cols = built.cols;
      rows = built.rows;

      const cellH = height / rows;
      const fontSize = Math.max(3.0, cellH * 0.98);
      fontStr = `700 ${fontSize.toFixed(2)}px "Inconsolata", ui-monospace, SFMono-Regular, Menlo, monospace`;
      lastDrawTime = -100;
    };

    const renderFrame = (now) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      if (cells.length === 0) {
        rafId = null;
        return;
      }

      if (!reducedMotion && !pointer.active && !hasActiveDisplacement && now - lastDrawTime < 32) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      lastDrawTime = now;

      ctx.clearRect(0, 0, width, height);
      ctx.font = fontStr;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const buckets = [[], [], [], []];
      const radius = pointer.dragging ? 148 : 84;
      const radiusSq = radius * radius;
      const forceScale = pointer.dragging ? 14.5 : 6.2;
      const springK = pointer.dragging ? 0.16 : 0.28;
      const damping = pointer.dragging ? 0.74 : 0.68;

      pointer.vx *= 0.65;
      pointer.vy *= 0.65;

      let stillDisplaced = false;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        if (!reducedMotion && now >= cell.nextFlip) {
          cell.ch = pickRandomGlyph(cell.tier);
          cell.nextFlip = now + cell.period * (0.65 + Math.random() * 0.7);
        }

        if (!reducedMotion && pointer.active) {
          const pdx = cell.x + cell.dx - pointer.x;
          const pdy = cell.y + cell.dy - pointer.y;
          const distSq = pdx * pdx + pdy * pdy;

          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq) || 0.001;
            const falloff = 1 - dist / radius;
            const strength = falloff * falloff * forceScale;
            const nx = pdx / dist;
            const ny = pdy / dist;
            const tx = -ny * cell.swirlSign;
            const ty = nx * cell.swirlSign;
            const swirlFactor = pointer.dragging ? 0.52 : 0.28;
            const dragVelFactor = pointer.dragging ? 0.55 : 0.32;

            cell.vx += nx * strength + tx * strength * swirlFactor + pointer.vx * falloff * dragVelFactor;
            cell.vy += ny * strength + ty * strength * swirlFactor + pointer.vy * falloff * dragVelFactor;
          }
        }

        if (
          cell.dx !== 0 ||
          cell.dy !== 0 ||
          cell.vx !== 0 ||
          cell.vy !== 0
        ) {
          cell.vx = (cell.vx - cell.dx * springK) * damping;
          cell.vy = (cell.vy - cell.dy * springK) * damping;
          cell.dx += cell.vx;
          cell.dy += cell.vy;

          if (
            Math.abs(cell.dx) < 0.08 &&
            Math.abs(cell.dy) < 0.08 &&
            Math.abs(cell.vx) < 0.05 &&
            Math.abs(cell.vy) < 0.05
          ) {
            cell.dx = 0;
            cell.dy = 0;
            cell.vx = 0;
            cell.vy = 0;
          } else {
            stillDisplaced = true;
          }
        }

        buckets[cell.bucket].push(cell);
      }

      hasActiveDisplacement = stillDisplaced;

      const bucketColors = ['#0055FF', '#0D78FF', '#2494FF', '#58B4FF'];
      const bucketAlphas = [0.60, 0.80, 0.94, 1.0];

      for (let b = 0; b < 4; b++) {
        const list = buckets[b];
        if (list.length === 0) continue;
        ctx.fillStyle = bucketColors[b];
        ctx.globalAlpha = bucketAlphas[b];
        for (let j = 0; j < list.length; j++) {
          const c = list[j];
          ctx.fillText(c.ch, c.x + c.dx, c.y + c.dy);
        }
      }

      ctx.globalAlpha = 1;

      if (!reducedMotion && isVisible) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null && isVisible && loadedImg) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImg = img;
      rebuild();
      renderFrame(performance.now());
      startLoop();
    };
    img.src = asciiRefUrl;

    const resizeObserver = new ResizeObserver(() => {
      rebuild();
      if (loadedImg) {
        renderFrame(performance.now());
      }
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
    intersectionObserver.observe(canvas);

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
      startLoop();
    };

    const onPointerDown = (e) => {
      pointer.active = true;
      pointer.dragging = true;
      pointer.prevX = -9999;
      pointer.prevY = -9999;
      updatePointerCoords(e);
      startLoop();
    };

    const onPointerUp = () => {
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
    <div className="relative w-full flex justify-center items-end overflow-hidden pointer-events-auto">
      <canvas
        ref={canvasRef}
        aria-label="Interactive Electric Blue ASCII Glyph Portrait of Govardhan — hover or drag to distort and spread"
        className="w-[96vw] max-w-[440px] sm:max-w-[540px] md:max-w-[620px] lg:max-w-[660px] mx-auto aspect-square block select-none cursor-grab active:cursor-grabbing touch-pan-y"
      />
    </div>
  );
}
