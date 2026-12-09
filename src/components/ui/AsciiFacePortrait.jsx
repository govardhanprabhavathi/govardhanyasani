import React, { useEffect, useRef } from 'react';
import asciiRefUrl from '../../assets/portrait/ASCII REF.jpeg';

const GLYPH_TIERS = [
  ['.', ',', ':', '-', '~', '_'],
  [':', ';', '-', '=', '~', '^', '!'],
  ['+', '*', '=', '/', '\\', '?', '(', ')', 'c', 'r'],
  ['#', '@', '%', '&', 'W', 'M', '8', '$', '0', 'X'],
];

const WILD_GLYPHS = '@#%&$08WM*+=/?~^!:.-';

const UNIQUE_GLYPHS = Array.from(
  new Set([...GLYPH_TIERS.flat(), ...WILD_GLYPHS.split('')])
);
const CHAR_TO_INDEX = new Map(UNIQUE_GLYPHS.map((ch, idx) => [ch, idx]));
const TIER_INDICES = GLYPH_TIERS.map((tier) => tier.map((ch) => CHAR_TO_INDEX.get(ch)));
const WILD_INDICES = WILD_GLYPHS.split('').map((ch) => CHAR_TO_INDEX.get(ch));

const BUCKET_COLORS = ['#0055FF', '#0D78FF', '#2494FF', '#58B4FF'];
const BUCKET_ALPHAS = [0.60, 0.80, 0.94, 1.0];

// Start loading & decoding ASCII portrait reference once at module evaluation so it is hot before scrolling down
let cachedAsciiImg = null;
let cachedAsciiPromise = null;

function loadAsciiReferenceImage() {
  if (cachedAsciiImg) return Promise.resolve(cachedAsciiImg);
  if (cachedAsciiPromise) return cachedAsciiPromise;

  cachedAsciiPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      cachedAsciiImg = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = asciiRefUrl;
    if (img.complete && img.naturalWidth > 0) {
      cachedAsciiImg = img;
      resolve(img);
    }
  });
  return cachedAsciiPromise;
}

function pickRandomGlyphIdx(tier) {
  if (Math.random() < 0.05) {
    return WILD_INDICES[Math.floor(Math.random() * WILD_INDICES.length)];
  }
  const jitterTier =
    Math.random() < 0.1
      ? Math.max(0, Math.min(3, tier + (Math.random() < 0.5 ? -1 : 1)))
      : tier;
  const pool = TIER_INDICES[jitterTier];
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildLowDetailPortraitBuffer(img) {
  // Smooth downsample removes fine pores/micro-noise while keeping clean facial planes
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

function buildGlyphAtlas(fontSize, cellSize, dpr) {
  const slotPx = Math.max(8, Math.ceil(cellSize * 1.45 * dpr));
  const cols = UNIQUE_GLYPHS.length;
  const rows = BUCKET_COLORS.length;

  const atlas = document.createElement('canvas');
  atlas.width = cols * slotPx;
  atlas.height = rows * slotPx;
  const aCtx = atlas.getContext('2d');
  if (!aCtx) return null;

  aCtx.font = `700 ${(fontSize * dpr).toFixed(2)}px "Inconsolata", ui-monospace, SFMono-Regular, Menlo, monospace`;
  aCtx.textAlign = 'center';
  aCtx.textBaseline = 'middle';

  for (let b = 0; b < rows; b++) {
    aCtx.fillStyle = BUCKET_COLORS[b];
    aCtx.globalAlpha = BUCKET_ALPHAS[b];
    const cy = b * slotPx + slotPx * 0.5;
    for (let g = 0; g < cols; g++) {
      const cx = g * slotPx + slotPx * 0.5;
      aCtx.fillText(UNIQUE_GLYPHS[g], cx, cy);
    }
  }
  aCtx.globalAlpha = 1;

  return { canvas: atlas, slotPx };
}

function buildPortraitCells(img, width, height, dpr, slotPx) {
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
  const halfSlot = slotPx * 0.5;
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

      const x = (col + 0.5) * cellW;
      const y = (row + 0.5) * cellH;

      cells.push({
        dx: Math.round(x * dpr - halfSlot),
        dy: Math.round(y * dpr - halfSlot),
        tier: bucket,
        sy: bucket * slotPx,
        glyphIdx: pickRandomGlyphIdx(bucket),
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
    let isDisposed = false;
    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let cells = [];
    let atlas = null;
    let fontSize = 4;
    let cellSize = 4.2;
    let lastDrawTime = -100;
    let rafId = null;
    let isVisible = false;
    let loadedImg = cachedAsciiImg;

    const refreshAtlas = () => {
      if (cssW <= 0 || cssH <= 0) return;
      atlas = buildGlyphAtlas(fontSize, cellSize, dpr);
    };

    const rebuild = () => {
      if (!loadedImg || isDisposed) return;
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(260, Math.round(rect.width));
      cssH = Math.max(260, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);

      const pitch = cssW < 480 ? 3.5 : 4.2;
      const cols = Math.max(96, Math.round(cssW / pitch));
      cellSize = cssH / cols;
      fontSize = Math.max(3.0, cellSize * 0.98);

      refreshAtlas();
      if (!atlas) return;

      const built = buildPortraitCells(loadedImg, cssW, cssH, dpr, atlas.slotPx);
      cells = built.cells;
      lastDrawTime = -100;
    };

    const renderFrame = (now, forcePaint = false) => {
      if (isDisposed) return;
      if (!forcePaint && !isVisible) {
        rafId = null;
        return;
      }

      if (cells.length === 0 || !atlas) {
        rafId = null;
        return;
      }

      if (!forcePaint && !reducedMotion && now - lastDrawTime < 34) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      lastDrawTime = now;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const atlasCanvas = atlas.canvas;
      const slotPx = atlas.slotPx;
      const shouldAnimate = !reducedMotion && isVisible;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (shouldAnimate && now >= cell.nextFlip) {
          cell.glyphIdx = pickRandomGlyphIdx(cell.tier);
          cell.nextFlip = now + cell.period * (0.65 + Math.random() * 0.7);
        }
        ctx.drawImage(
          atlasCanvas,
          cell.glyphIdx * slotPx,
          cell.sy,
          slotPx,
          slotPx,
          cell.dx,
          cell.dy,
          slotPx,
          slotPx
        );
      }

      if (!reducedMotion && isVisible) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null && isVisible && loadedImg && !isDisposed) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    loadAsciiReferenceImage().then((img) => {
      if (isDisposed || !img) return;
      loadedImg = img;
      rebuild();
      renderFrame(performance.now(), true);
      startLoop();
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (isDisposed || !loadedImg || cssW <= 0) return;
        refreshAtlas();
        renderFrame(performance.now(), true);
      });
    }

    const resizeObserver = new ResizeObserver(() => {
      if (loadedImg) {
        rebuild();
        renderFrame(performance.now(), true);
      }
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible) {
          if (loadedImg && cells.length === 0) {
            rebuild();
          }
          renderFrame(performance.now(), true);
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: '650px 0px', threshold: 0.01 }
    );
    intersectionObserver.observe(canvas);

    return () => {
      isDisposed = true;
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
