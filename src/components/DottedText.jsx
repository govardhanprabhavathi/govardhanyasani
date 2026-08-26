import React, { useRef, useEffect } from 'react';

export default function DottedText({
  lines = ["Ready", "When You Are"],
  className = "w-full flex flex-col items-end text-right"
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const render = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;

      const isMobile = window.innerWidth < 640;
      const isTablet = window.innerWidth >= 640 && window.innerWidth < 1024;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      // Reduced dot density: chunkier, bolder circular dot matrix matching the reference
      const step = isMobile ? 9.2 : isTablet ? 13.8 : 18.8;
      const radius = step * 0.46;
      const fontSize = isMobile ? 56 : isTablet ? 84 : 114;
      const lineHeight = fontSize * 0.98;
      const font = `900 ${fontSize}px "Inter", system-ui, -apple-system, sans-serif`;

      // Offscreen canvas for typography rasterization & pixel sampling
      const offscreen = document.createElement('canvas');
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;
      offCtx.font = font;

      let maxTextW = 0;
      lines.forEach((line) => {
        const metrics = offCtx.measureText(line);
        if (metrics.width > maxTextW) maxTextW = metrics.width;
      });

      const padX = Math.ceil(step * 2);
      const padY = Math.ceil(step * 2);
      const totalW = Math.ceil(maxTextW + padX * 2);
      const totalH = Math.ceil(lines.length * lineHeight + padY * 2);

      offscreen.width = totalW;
      offscreen.height = totalH;

      // Render bold source text
      offCtx.font = font;
      offCtx.fillStyle = '#FFFFFF';
      offCtx.textBaseline = 'top';
      offCtx.textAlign = 'right';

      lines.forEach((line, idx) => {
        offCtx.fillText(line, totalW - padX, padY + idx * lineHeight);
      });

      // Sample raster pixel data
      const imgData = offCtx.getImageData(0, 0, totalW, totalH).data;

      // Configure high-DPI visible canvas
      canvas.width = Math.floor(totalW * dpr);
      canvas.height = Math.floor(totalH * dpr);
      canvas.style.width = `${totalW}px`;
      canvas.style.height = `${totalH}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, totalW, totalH);
      ctx.fillStyle = '#000000';

      // Draw crisp black circular dots at grid intersections
      for (let y = step / 2; y < totalH; y += step) {
        for (let x = step / 2; x < totalW; x += step) {
          const sampleX = Math.floor(x);
          const sampleY = Math.floor(y);
          const pixelIdx = (sampleY * totalW + sampleX) * 4;
          const alpha = imgData[pixelIdx + 3];

          if (alpha > 75) {
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    render();

    window.addEventListener('resize', render);
    if (document.fonts) {
      document.fonts.ready.then(render);
    }
    return () => window.removeEventListener('resize', render);
  }, [lines]);

  return (
    <div ref={containerRef} className={className}>
      <canvas
        ref={canvasRef}
        className="block select-none pointer-events-none max-w-full h-auto"
        aria-label={lines.join(' ')}
      />
    </div>
  );
}
