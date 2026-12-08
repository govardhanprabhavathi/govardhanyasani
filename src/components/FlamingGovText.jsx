import React, { useEffect, useRef } from 'react';

function buildGovMaskCanvas(width, height) {
  const off = document.createElement('canvas');
  off.width = Math.max(256, Math.round(width));
  off.height = Math.max(128, Math.round(height));
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return off;

  ctx.clearRect(0, 0, off.width, off.height);

  // Monumental Unbounded 900 geometric display typography centered horizontally & vertically
  const targetWidth = off.width * 0.74;
  let fontSize = Math.round(off.height * 0.66);
  ctx.font = `900 ${fontSize}px "Unbounded", "Inter", sans-serif`;
  const measured = ctx.measureText('GOV').width || 1;
  if (measured > targetWidth) {
    fontSize = Math.floor(fontSize * (targetWidth / measured));
  }

  ctx.font = `900 ${fontSize}px "Unbounded", "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('GOV', off.width * 0.5, off.height * 0.52);

  // Scan exact painted alpha islands for G, O, V so Dot stays strictly within letter bounds
  const imgData = ctx.getImageData(0, 0, off.width, off.height).data;
  const islands = [];
  let inRun = false;
  let runStart = 0;
  let runMinY = off.height;

  for (let x = 0; x < off.width; x++) {
    let colTop = -1;
    for (let y = 0; y < off.height; y++) {
      if (imgData[(y * off.width + x) * 4 + 3] > 64) {
        colTop = y;
        break;
      }
    }
    if (colTop >= 0) {
      if (!inRun) {
        inRun = true;
        runStart = x;
        runMinY = colTop;
      } else if (colTop < runMinY) {
        runMinY = colTop;
      }
    } else if (inRun) {
      if (x - runStart >= 6) {
        islands.push({
          cx: ((runStart + x - 1) * 0.5) / off.width,
          topY: runMinY / off.height,
        });
      }
      inRun = false;
    }
  }
  if (inRun && off.width - runStart >= 6) {
    islands.push({
      cx: ((runStart + off.width - 1) * 0.5) / off.width,
      topY: runMinY / off.height,
    });
  }

  if (islands.length >= 3) {
    off._govSpots = {
      gx: islands[0].cx,
      ox: islands[1].cx,
      vx: islands[2].cx,
      gTop: islands[0].topY,
      oTop: islands[1].topY,
      vTop: islands[2].topY,
    };
  } else {
    const gWidth = ctx.measureText('G').width;
    const goWidth = ctx.measureText('GO').width;
    const govMetrics = ctx.measureText('GOV');
    const totalWidth = govMetrics.width || 1;
    const startX = off.width * 0.5 - totalWidth * 0.5;
    const ascent = govMetrics.actualBoundingBoxAscent || fontSize * 0.37;
    const fallbackTop = Math.max(0.05, (off.height * 0.52 - ascent) / off.height);
    off._govSpots = {
      gx: (startX + gWidth * 0.5) / off.width,
      ox: (startX + (gWidth + goWidth) * 0.5) / off.width,
      vx: (startX + (goWidth + totalWidth) * 0.5) / off.width,
      gTop: fallbackTop,
      oTop: fallbackTop,
      vTop: fallbackTop,
    };
  }

  return off;
}

function buildGrainOverlayTile() {
  const size = 128;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tCtx = tile.getContext('2d');
  if (!tCtx) return tile;

  const imgData = tCtx.createImageData(size, size);
  const data = imgData.data;
  let seed = 48271;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < data.length; i += 4) {
    const r = rand();
    if (r < 0.28) {
      // Crisp deep shadow grain pixel
      data[i] = 4;
      data[i + 1] = 10;
      data[i + 2] = 56;
      data[i + 3] = Math.round(145 + rand() * 85);
    } else if (r > 0.80) {
      // Crisp bright icy/white stipple sparkle pixel
      data[i] = 225;
      data[i + 1] = 250;
      data[i + 2] = 255;
      data[i + 3] = Math.round(115 + rand() * 115);
    } else if (r > 0.60) {
      // Electric cyan grain pixel
      data[i] = 0;
      data[i + 1] = 212;
      data[i + 2] = 255;
      data[i + 3] = Math.round(70 + rand() * 80);
    } else {
      data[i + 3] = 0;
    }
  }

  tCtx.putImageData(imgData, 0, 0);
  return tile;
}

export default function FlamingGovText() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const grainTile = buildGrainOverlayTile();
    let grainPattern = ctx.createPattern(grainTile, 'repeat');

    let cssW = 624;
    let cssH = 195;
    let dpr = 1;
    let maskCanvas = null;
    let rafId = null;
    let isVisible = false;
    let lastDrawTime = -100;
    const startTime = performance.now();

    let targetPtrX = 0.5;
    let targetPtrY = 0.5;
    let curPtrX = 0.5;
    let curPtrY = 0.5;
    let targetHover = 0;
    let curHover = 0;

    const syncTextureAndSize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = Math.max(240, Math.round(rect.width));
      cssH = Math.max(105, Math.round(rect.height));
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      grainPattern = ctx.createPattern(grainTile, 'repeat');

      maskCanvas = buildGovMaskCanvas(canvas.width, canvas.height);
      if (maskCanvas._govSpots) {
        canvas.dataset.govSpots = JSON.stringify(maskCanvas._govSpots);
      }
    };

    const drawFrame = (now) => {
      if (!maskCanvas) return;

      if (!reducedMotion && now - lastDrawTime < 28) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }
      lastDrawTime = now;

      const t = reducedMotion ? 1.8 : (now - startTime) * 0.001;
      curPtrX += (targetPtrX - curPtrX) * 0.085;
      curPtrY += (targetPtrY - curPtrY) * 0.085;
      curHover += (targetHover - curHover) * 0.085;

      ctx.save();
      ctx.clearRect(0, 0, cssW, cssH);

      // 1. Paint flowing deep-blue -> electric-blue -> icy-cyan blobs across canvas
      const baseGrad = ctx.createLinearGradient(0, 0, cssW, cssH);
      baseGrad.addColorStop(0, '#07124A');
      baseGrad.addColorStop(0.5, '#054BE6');
      baseGrad.addColorStop(1, '#081858');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, cssW, cssH);

      const blobs = [
        {
          x: cssW * (0.24 + 0.16 * Math.sin(t * 0.72)),
          y: cssH * (0.48 + 0.26 * Math.cos(t * 0.61)),
          r: cssW * 0.34,
          c0: 'rgba(217, 250, 255, 0.96)',
          c1: 'rgba(0, 218, 255, 0.80)',
          c2: 'rgba(5, 87, 245, 0)',
        },
        {
          x: cssW * (0.56 + 0.18 * Math.cos(t * 0.58 + 1.4)),
          y: cssH * (0.52 + 0.24 * Math.sin(t * 0.81 + 0.8)),
          r: cssW * 0.32,
          c0: 'rgba(180, 245, 255, 0.92)',
          c1: 'rgba(0, 174, 255, 0.78)',
          c2: 'rgba(10, 20, 90, 0)',
        },
        {
          x: cssW * (0.80 + 0.12 * Math.sin(t * 0.66 + 2.6)),
          y: cssH * (0.45 + 0.28 * Math.cos(t * 0.54 + 2.0)),
          r: cssW * 0.28,
          c0: 'rgba(225, 252, 255, 0.94)',
          c1: 'rgba(20, 185, 255, 0.72)',
          c2: 'rgba(5, 65, 210, 0)',
        },
      ];

      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        const rg = ctx.createRadialGradient(b.x, b.y, b.r * 0.05, b.x, b.y, b.r);
        rg.addColorStop(0, b.c0);
        rg.addColorStop(0.42, b.c1);
        rg.addColorStop(1, b.c2);
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, cssW, cssH);
      }

      if (curHover > 0.02) {
        const hx = curPtrX * cssW;
        const hy = curPtrY * cssH;
        const hr = cssW * 0.22;
        const hg = ctx.createRadialGradient(hx, hy, 2, hx, hy, hr);
        hg.addColorStop(0, `rgba(235, 254, 255, ${(0.9 * curHover).toFixed(3)})`);
        hg.addColorStop(0.5, `rgba(0, 215, 255, ${(0.55 * curHover).toFixed(3)})`);
        hg.addColorStop(1, 'rgba(0, 102, 255, 0)');
        ctx.fillStyle = hg;
        ctx.fillRect(0, 0, cssW, cssH);
      }

      // 2. Overlay organic multi-layer shifting stipple grain inside GOV
      if (grainPattern) {
        ctx.save();
        ctx.globalAlpha = 0.85;
        ctx.translate(Math.sin(t * 2.1) * 24, Math.cos(t * 1.7) * 24);
        ctx.fillStyle = grainPattern;
        ctx.fillRect(-32, -32, cssW + 64, cssH + 64);
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.translate(Math.cos(t * 2.8) * 18, Math.sin(t * 2.4) * 18);
        ctx.fillStyle = grainPattern;
        ctx.fillRect(-32, -32, cssW + 64, cssH + 64);
        ctx.restore();
      }

      // 3. Crisp destination-in mask keeps everything 100% locked inside "GOV" letterforms
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(maskCanvas, 0, 0, cssW, cssH);
      ctx.restore();

      if (isVisible && !reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null && isVisible && !reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    syncTextureAndSize();
    drawFrame(performance.now());
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        syncTextureAndSize();
        drawFrame(performance.now());
      });
    }

    const resizeObserver = new ResizeObserver(() => {
      syncTextureAndSize();
      drawFrame(performance.now());
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible) {
          drawFrame(performance.now());
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: '250px 0px', threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetPtrX = (e.clientX - rect.left) / rect.width;
      targetPtrY = (e.clientY - rect.top) / rect.height;
      targetHover = 1;
    };
    const onPointerLeave = () => {
      targetHover = 0;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto px-2 sm:px-6 flex justify-center">
      <canvas
        id="gov-wordmark-canvas"
        ref={canvasRef}
        aria-label="GOV — Grainy Electric Blue & White Shimmer Typography"
        className="w-full h-[105px] sm:h-[145px] md:h-[175px] lg:h-[195px] block"
      />
    </div>
  );
}
