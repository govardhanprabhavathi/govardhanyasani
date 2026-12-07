import React, { useState, useEffect } from 'react';

export default function AnimatedCounter({ value, suffix = '', active }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active) return;
    let rafId = null;
    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [value, active]);

  return (
    <span className="tabular-nums">
      {active ? display : 0}
      {suffix}
    </span>
  );
}
