import React, { useEffect, useRef } from 'react';
import asciiRefUrl from '../../assets/portrait/ASCII REF.jpeg';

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
  const lowCtx = low.getContext('2d');
  if (!lowCtx) return img;

  lowCtx.imageSmoothingEnabled = true;
  lowCtx.imageSmoothingQuality = 'high';
  lowCtx.fillStyle = '#000000';
  lowCtx.fillRect(0, 0, lowSize, lowSize);
  lowCtx.drawImage(img, 0, 0, lowSize, lowSize);
  return low;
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

  const softSource = buildLowDetailPortraitBuffer(img);

  offCtx.imageSmoothingEnabled = true;
  offCtx.imageSmoothingQuality = 'high';
  offCtx.fillStyle = '#000000';
  offCtx.fillRect(0, 0, offW, offH);
  offCtx.drawImage(softSource, 0, 0, offW, offH);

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

      if (lum < 0.09) continue;

      const norm = Math.min(1, Math.max(0, (lum - 0.09) / 0.72));
      const tone = Math.pow(norm, 0.85);
      const bucket = Math.min(3, Math.floor(tone * 3.99));

      cells.push({
        x: (col + 0.5) * cellW,
        y: (row + 0.5) * cellH,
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

      if (!reducedMotion && now - lastDrawTime < 32) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      lastDrawTime = now;

      ctx.clearRect(0, 0, width, height);
      ctx.font = fontStr;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const buckets = [[], [], [], []];

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        if (!reducedMotion && now >= cell.nextFlip) {
          cell.ch = pickRandomGlyph(cell.tier);
          cell.nextFlip = now + cell.period * (0.65 + Math.random() * 0.7);
        }

        buckets[cell.bucket].push(cell);
      }

      const bucketColors = ['#0055FF', '#0D78FF', '#2494FF', '#58B4FF'];
      const bucketAlphas = [0.60, 0.80, 0.94, 1.0];

      for (let b = 0; b < 4; b++) {
        const list = buckets[b];
        if (list.length === 0) continue;
        ctx.fillStyle = bucketColors[b];
        ctx.globalAlpha = bucketAlphas[b];
        for (let j = 0; j < list.length; j++) {
          const c = list[j];
          ctx.fillText(c.ch, c.x, c.y);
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

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  return (
    <div className="relative w-full flex justify-center items-end overflow-hidden pointer-events-none">
      <canvas
        ref={canvasRef}
        aria-label="Electric Blue ASCII Glyph Portrait of Govardhan"
        className="w-[96vw] max-w-[440px] sm:max-w-[540px] md:max-w-[620px] lg:max-w-[660px] aspect-square block select-none"
      />
    </div>
  );
}
