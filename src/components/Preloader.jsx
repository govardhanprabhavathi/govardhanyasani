import React, { useEffect, useRef, useState } from 'react';

/**
 * Premium GOV Shimmer (Dual Cycle) + Cinematic Optical Zoom Preloader
 * 
 * - Pure Black Backdrop (#000000)
 * - Zero outer glow/shadow — 100% razor-sharp, flat crisp monochrome edges
 * - "GOV" emerges with a gentle fade-in (1200ms)
 * - Metallic silver-to-white shimmer sweeps across G -> ● -> V TWICE
 * - Resolves into crisp, solid pure white (#FFFFFF)
 * - Holds steady for 800ms
 * - Paced, majestic exponential zoom-in (1700ms) directly into the solid white '●',
 *   completely blanketing the viewport in white before seamlessly revealing the website.
 */
export default function Preloader({ onComplete }) {
  const logoRef = useRef(null);
  const baseRectRef = useRef(null);
  const shimmerRectRef = useRef(null);
  const backdropRef = useRef(null);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const el = logoRef.current;
    const base = baseRectRef.current;
    const shimmer = shimmerRectRef.current;
    if (!el || !shimmer || !base) return;

    let isMounted = true;

    // Step 1: Gentle container emergence (1200ms)
    const fadeAnimation = el.animate(
      [
        { opacity: 0, transform: 'scale(0.88)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      {
        duration: 1200,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'forwards',
      }
    );

    // Step 2: Base layer transitions to solid brilliant white across the 2 shimmer cycles
    const baseColorAnimation = base.animate(
      [
        { fill: '#242424' },
        { fill: '#555555', offset: 0.3 },
        { fill: '#999999', offset: 0.6 },
        { fill: '#ffffff', offset: 0.9 },
        { fill: '#ffffff', offset: 1.0 },
      ],
      {
        duration: 2200,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        fill: 'forwards',
      }
    );

    // Step 3: Shimmer beam sweeps from left to right TWICE (2 iterations of 1100ms each)
    const shimmerAnimation = shimmer.animate(
      [
        { transform: 'translateX(-420px)', opacity: 0 },
        { transform: 'translateX(-120px)', opacity: 1, offset: 0.25 },
        { transform: 'translateX(180px)', opacity: 1, offset: 0.75 },
        { transform: 'translateX(450px)', opacity: 0 },
      ],
      {
        duration: 1100,
        iterations: 2,
        easing: 'cubic-bezier(0.35, 0, 0.25, 1)',
        fill: 'forwards',
      }
    );

    shimmerAnimation.onfinish = () => {
      if (!isMounted) return;

      // Step 4: Steady hold in solid pure white for 800ms
      const holdTimeout = setTimeout(() => {
        if (!isMounted) return;

        // Step 5: Cinematic zoom-in (1700ms) directly into the solid white '●'
        const zoomAnimation = el.animate(
          [
            { transform: 'scale(1)', opacity: 1 },
            { transform: 'scale(700)', opacity: 1 },
          ],
          {
            duration: 1700,
            easing: 'cubic-bezier(0.65, 0, 0.18, 1)', // Smooth exponential acceleration
            fill: 'forwards',
          }
        );

        zoomAnimation.onfinish = () => {
          if (!isMounted) return;
          setIsFinished(true);
          if (onComplete) onComplete();
        };
      }, 800);

      return () => clearTimeout(holdTimeout);
    };

    return () => {
      isMounted = false;
      try {
        fadeAnimation.cancel();
        baseColorAnimation.cancel();
        shimmerAnimation.cancel();
      } catch (e) {
        // ignore on unmount
      }
    };
  }, [onComplete]);

  if (isFinished) return null;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black overflow-hidden pointer-events-none select-none"
      style={{
        backgroundColor: '#000000',
      }}
    >
      {/* Centered Scalable Vector "GOV" Container */}
      <div className="relative flex items-center justify-center w-full h-full">
        <div
          ref={logoRef}
          className="flex items-center justify-center"
          style={{
            transformOrigin: '50% 50%',
            willChange: 'transform, opacity',
            opacity: 0,
            transform: 'scale(0.88)',
          }}
        >
          {/*
            Exact Product Sans Bold "GOV" with Crisp Edges (Zero Glow/Shadow)
            ViewBox 0 0 420 160, center at (210, 80)
          */}
          <svg
            viewBox="0 0 420 160"
            className="w-20 h-8 sm:w-24 sm:h-9 md:w-28 md:h-11 overflow-visible"
            style={{
              shapeRendering: 'geometricPrecision',
            }}
          >
            <defs>
              {/* Exact Geometric Mask of G, ●, and V */}
              <mask id="govMask">
                {/* Letter 'G' */}
                <g transform="translate(8.57, 8.57) scale(0.285714)">
                  <path
                    d="M 250 40 
                       C 134 40, 40 134, 40 250 
                       C 40 366, 134 460, 250 460 
                       C 334 460, 405 410, 436 338 
                       C 445 316, 450 293, 450 268 
                       L 450 232 
                       L 250 232 
                       L 250 310 
                       L 368 310 
                       C 350 355, 305 385, 250 385 
                       C 175.5 385, 115 324.5, 115 250 
                       C 115 175.5, 175.5 115, 250 115 
                       C 287 115, 320 129.5, 344.5 153.5 
                       L 398 99.5 
                       C 359 63, 307.5 40, 250 40 Z"
                    fill="#FFFFFF"
                  />
                </g>

                {/* Solid White Filled Circle 'O' */}
                <circle
                  cx="210"
                  cy="80"
                  r="59"
                  fill="#FFFFFF"
                />

                {/* Letter 'V' */}
                <path
                  d="M 283 20 
                     L 312 20 
                     L 341.5 105 
                     L 371 20 
                     L 400 20 
                     L 355 140 
                     L 328 140 Z"
                  fill="#FFFFFF"
                />
              </mask>

              {/* Shimmer Light Beam Gradient */}
              <linearGradient id="shimmerBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="35%" stopColor="#ffffff" stopOpacity="0.4" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="65%" stopColor="#ffffff" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Base Layer: Animates from metallic dark to solid pure white */}
            <rect
              ref={baseRectRef}
              x="0"
              y="0"
              width="420"
              height="160"
              fill="#242424"
              mask="url(#govMask)"
            />

            {/* Shimmer Layer: Sweeping radiant light beam from left to right (2 Cycles) */}
            <g mask="url(#govMask)">
              <rect
                ref={shimmerRectRef}
                x="0"
                y="0"
                width="350"
                height="160"
                fill="url(#shimmerBeam)"
                style={{
                  willChange: 'transform, opacity',
                  mixBlendMode: 'screen',
                }}
              />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
