import React, { useEffect, useRef } from 'react';
import { mountGrainyBlobs } from './grainy-blobs';

export function GrainyBlobs({
  variant = 'hero-arcs',
  palette = 'cyan',
  interactive = true,
  className,
  style,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    return mountGrainyBlobs(container, canvas, {
      variant,
      palette,
      interactive,
    });
  }, [variant, palette, interactive]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}

export default GrainyBlobs;
