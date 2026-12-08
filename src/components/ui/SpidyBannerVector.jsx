import React, { useRef, useEffect } from 'react';
import SPIDY_GRID from '../../assets/projects/spidyGridData.json';

export default function SpidyBannerVector({ className = "w-full h-auto block select-none" }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = SPIDY_GRID[0].length; // 94
    const rows = SPIDY_GRID.length;    // 18
    const baseW = 940;
    const baseH = 180;
    const pitch = 10;
    const baseSize = 8.4;
    const radius = 1.8;

    // State for all 1,692 boxes
    const boxes = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        boxes.push({
          r,
          c,
          isRed: SPIDY_GRID[r][c] === 1,
          x: c * pitch + (pitch - baseSize) / 2,
          y: r * pitch + (pitch - baseSize) / 2,
          intensity: 0,
        });
      }
    }

    let mouseX = -9999;
    let mouseY = -9999;
    let isHovered = false;
    const shockwaves = [];
    let animationFrameId = null;

    const updatePointer = (clientX, clientY) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = baseW / rect.width;
      const scaleY = baseH / rect.height;
      mouseX = (clientX - rect.left) * scaleX;
      mouseY = (clientY - rect.top) * scaleY;
      isHovered = true;
    };

    const handlePointerMove = (e) => {
      updatePointer(e.clientX, e.clientY);
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handlePointerLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
      isHovered = false;
    };

    const triggerShockwave = (clientX, clientY) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = baseW / rect.width;
      const scaleY = baseH / rect.height;
      const clickX = (clientX - rect.left) * scaleX;
      const clickY = (clientY - rect.top) * scaleY;
      shockwaves.push({ 
        x: clickX, 
        y: clickY, 
        radius: 0, 
        maxRadius: 540, 
        speed: 2.4, // Realistic slow wave propagation
        strength: 1.0 
      });
    };

    const handlePointerDown = (e) => {
      triggerShockwave(e.clientX, e.clientY);
    };

    const handleTouchStart = (e) => {
      if (e.touches && e.touches[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        triggerShockwave(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave);
    container.addEventListener('pointerdown', handlePointerDown);
    container.addEventListener('touchmove', handleTouchMove, { passive: true });
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchend', handlePointerLeave);

    let cachedWidth = 0;
    let isInView = false;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.width !== cachedWidth) {
        cachedWidth = rect.width;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.width * (baseH / baseW) * dpr);
      }
    };

    const startRenderLoop = () => {
      if (animationFrameId === null && isInView) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Animation Render Loop
    const render = (timestamp) => {
      if (!canvas || !container) return;
      if (cachedWidth > 0 && canvas.width > 0) {
        const scaleFactor = canvas.width / baseW;
        ctx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);

        // Clear background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, baseW, baseH);

        // Update shockwaves smoothly
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const sw = shockwaves[i];
          sw.radius += sw.speed;
          sw.strength = Math.max(0, Math.pow(1 - sw.radius / sw.maxRadius, 1.4));
          if (sw.radius > sw.maxRadius) {
            shockwaves.splice(i, 1);
          }
        }

        const hoverRadius = 75; // Soft fluid radius

        // Path batching containers for high-performance single-pass rendering
        const blackPath = new Path2D();
        const redPath = new Path2D();

        let anyActive = isHovered || shockwaves.length > 0;

        // Calculate all 1692 boxes with wave indentation
        for (let i = 0; i < boxes.length; i++) {
          const box = boxes[i];
          const centerX = box.x + baseSize / 2;
          const centerY = box.y + baseSize / 2;

          let targetIntensity = 0;

          // Organic fluid wavy flow around cursor
          if (isHovered) {
            const dx = centerX - mouseX;
            const dy = centerY - mouseY;
            const dist = Math.hypot(dx, dy);
            if (dist < hoverRadius) {
              const norm = dist / hoverRadius;
              const falloff = (Math.cos(norm * Math.PI) + 1) / 2;
              const waveHarmonic = Math.cos(norm * Math.PI * 2.2 - timestamp * 0.0035) * 0.25 + 0.75;
              targetIntensity = Math.max(targetIntensity, falloff * waveHarmonic);
            }
          }

          // Harmonic click shockwave ripples
          for (let s = 0; s < shockwaves.length; s++) {
            const sw = shockwaves[s];
            const dist = Math.hypot(centerX - sw.x, centerY - sw.y);
            const waveDist = dist - sw.radius;
            const waveWidth = 46;

            if (Math.abs(waveDist) < waveWidth) {
              const envelope = (Math.cos((waveDist / waveWidth) * Math.PI) + 1) / 2;
              const sineWave = Math.sin(waveDist * 0.12) * 0.4 + 0.6;
              const wavePower = envelope * sineWave * sw.strength;
              targetIntensity = Math.max(targetIntensity, wavePower);
            }
          }

          box.intensity += (targetIntensity - box.intensity) * 0.065;
          if (box.intensity > 0.002) {
            anyActive = true;
          } else {
            box.intensity = 0;
          }

          const pushScale = 1.0 - box.intensity * 0.42;
          const w = baseSize * pushScale;
          const h = baseSize * pushScale;
          const x = centerX - w / 2;
          const y = centerY - h / 2;
          const r = Math.max(1.0, radius * pushScale);

          const targetPath = box.isRed ? redPath : blackPath;
          targetPath.roundRect(x, y, w, h, r);
        }

        // Render black boxes in 1 draw call
        ctx.fillStyle = '#0B0B10';
        ctx.fill(blackPath);

        // Render red spider emblem boxes in 1 draw call
        ctx.fillStyle = '#FF1515';
        ctx.fill(redPath);

        if (isInView && anyActive) {
          animationFrameId = requestAnimationFrame(render);
        } else {
          animationFrameId = null;
        }
      } else {
        animationFrameId = null;
      }
    };

    const wakeInteractive = () => {
      startRenderLoop();
    };
    container.addEventListener('pointerenter', wakeInteractive, { passive: true });
    container.addEventListener('pointermove', wakeInteractive, { passive: true });
    container.addEventListener('pointerdown', wakeInteractive);
    container.addEventListener('touchstart', wakeInteractive, { passive: true });

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isInView = Boolean(entry?.isIntersecting);
        if (isInView) {
          render(performance.now());
        } else if (animationFrameId !== null) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
      },
      { rootMargin: '200px 0px', threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    // Immediate crisp frame 0 render
    render(performance.now());

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      if (container) {
        container.removeEventListener('pointerenter', wakeInteractive);
        container.removeEventListener('pointermove', wakeInteractive);
        container.removeEventListener('pointerdown', wakeInteractive);
        container.removeEventListener('touchstart', wakeInteractive);
        container.removeEventListener('pointermove', handlePointerMove);
        container.removeEventListener('pointerleave', handlePointerLeave);
        container.removeEventListener('pointerdown', handlePointerDown);
        container.removeEventListener('touchmove', handleTouchMove);
        container.removeEventListener('touchstart', handleTouchStart);
        container.removeEventListener('touchend', handlePointerLeave);
      }
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="w-full relative overflow-hidden cursor-pointer select-none bg-black"
      style={{ touchAction: 'none' }}
    >
      <canvas
        ref={canvasRef}
        className={className}
        style={{
          width: '100%',
          height: 'auto',
          aspectRatio: '940 / 180',
          display: 'block',
          cursor: 'pointer'
        }}
      />
    </div>
  );
}
