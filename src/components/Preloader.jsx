import React, { useEffect, useRef, useState } from 'react';

/**
 * Premium 1O9 Shimmer (Dual Cycle) + Cinematic Optical Zoom Preloader
 * 
 * - Pure Black Backdrop (#000000) at top-layer z-[999999]
 * - 100% Pure Vector Path Geometry (Zero web font loading delay or layout shifts)
 * - "1O9" emerges with a gentle fade-in (1000ms)
 * - Electric blue & diamond white shimmer sweeps across 1 -> ● -> 9 TWICE (2000ms)
 * - Solid white layer smoothly transitions to 100% brilliant white (#FFFFFF)
 * - Holds steady in pure white for 350ms
 * - GPU hardware-accelerated optical zoom-in (800ms) into the solid white '●', blanketing the viewport in white
 * - Full cross-browser SVG mask compatibility (WebKit, Safari, iOS, Chrome, Firefox)
 * - Built-in safety fallback watchdog so it never traps the user on backgrounded tabs or slow devices
 */
export default function Preloader({ onComplete }) {
  const logoRef = useRef(null);
  const whiteLayerRef = useRef(null);
  const shimmerRectRef = useRef(null);
  const whiteFlashRef = useRef(null);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const el = logoRef.current;
    const whiteLayer = whiteLayerRef.current;
    const shimmer = shimmerRectRef.current;
    const whiteFlash = whiteFlashRef.current;
    if (!el || !shimmer || !whiteLayer) return;

    let isMounted = true;
    let fallbackTimeout = null;
    let holdTimeout = null;
    const activeAnimations = [];

    const safeComplete = () => {
      if (!isMounted) return;
      setIsFinished(true);
      if (onComplete) onComplete();
    };

    // Safety watchdog: ensure preloader never hangs indefinitely (e.g. background tab throttling)
    fallbackTimeout = setTimeout(() => {
      safeComplete();
    }, 5500);

    try {
      // Step 1: Gentle container emergence (1000ms)
      const fadeAnimation = el.animate(
        [
          { opacity: 0, transform: 'scale(0.90) translate3d(0,0,0)' },
          { opacity: 1, transform: 'scale(1) translate3d(0,0,0)' },
        ],
        {
          duration: 1000,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'forwards',
        }
      );
      activeAnimations.push(fadeAnimation);

      // Step 2: Solid white layer fades in over the dark metallic base (2000ms)
      const whiteFadeAnimation = whiteLayer.animate(
        [
          { opacity: 0 },
          { opacity: 0.25, offset: 0.3 },
          { opacity: 0.65, offset: 0.6 },
          { opacity: 1, offset: 0.9 },
          { opacity: 1, offset: 1.0 },
        ],
        {
          duration: 2000,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          fill: 'forwards',
        }
      );
      activeAnimations.push(whiteFadeAnimation);

      // Step 3: Shimmer beam sweeps from left to right TWICE (2 iterations of 1000ms each = 2000ms)
      const shimmerAnimation = shimmer.animate(
        [
          { transform: 'translateX(-420px) translate3d(0,0,0)', opacity: 0 },
          { transform: 'translateX(-120px) translate3d(0,0,0)', opacity: 1, offset: 0.25 },
          { transform: 'translateX(180px) translate3d(0,0,0)', opacity: 1, offset: 0.75 },
          { transform: 'translateX(450px) translate3d(0,0,0)', opacity: 0 },
        ],
        {
          duration: 1000,
          iterations: 2,
          easing: 'cubic-bezier(0.35, 0, 0.25, 1)',
          fill: 'forwards',
        }
      );
      activeAnimations.push(shimmerAnimation);

      shimmerAnimation.onfinish = () => {
        if (!isMounted) return;

        // Step 4: Steady hold in solid pure white (350ms)
        holdTimeout = setTimeout(() => {
          if (!isMounted) return;

          // Step 5: GPU hardware-accelerated optical zoom directly into the solid white '●'
          const zoomAnimation = el.animate(
            [
              { transform: 'scale(1) translate3d(0,0,0)', opacity: 1 },
              { transform: 'scale(75) translate3d(0,0,0)', opacity: 1 },
            ],
            {
              duration: 800,
              easing: 'cubic-bezier(0.7, 0, 0.15, 1)', // Punchy exponential rush
              fill: 'forwards',
            }
          );
          activeAnimations.push(zoomAnimation);

          // White blanket overlay triggers in sync with the high-speed rush
          if (whiteFlash) {
            const flashAnimation = whiteFlash.animate(
              [
                { opacity: 0 },
                { opacity: 0, offset: 0.4 },
                { opacity: 1, offset: 0.85 },
                { opacity: 1, offset: 1.0 },
              ],
              {
                duration: 800,
                easing: 'cubic-bezier(0.7, 0, 0.15, 1)',
                fill: 'forwards',
              }
            );
            activeAnimations.push(flashAnimation);
          }

          zoomAnimation.onfinish = () => {
            if (!isMounted) return;
            if (fallbackTimeout) clearTimeout(fallbackTimeout);
            safeComplete();
          };
        }, 350);
      };
    } catch (err) {
      console.error('Preloader animation error, triggering fallback:', err);
      safeComplete();
    }

    return () => {
      isMounted = false;
      if (fallbackTimeout) clearTimeout(fallbackTimeout);
      if (holdTimeout) clearTimeout(holdTimeout);
      activeAnimations.forEach(anim => {
        try {
          anim.cancel();
        } catch (e) {
          // ignore on unmount
        }
      });
    };
  }, [onComplete]);

  if (isFinished) return null;

  return (
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-black overflow-hidden pointer-events-auto select-none"
      style={{
        backgroundColor: '#000000',
      }}
    >
      {/* Full-viewport white blanket layer for seamless handoff during optical zoom */}
      <div
        ref={whiteFlashRef}
        className="absolute inset-0 bg-white pointer-events-none"
        style={{ opacity: 0 }}
      />

      {/* Centered Scalable Vector "1O9" Container */}
      <div className="relative flex items-center justify-center w-full h-full pointer-events-none">
        <div
          ref={logoRef}
          className="flex items-center justify-center"
          style={{
            transformOrigin: '50% 50%',
            willChange: 'transform, opacity',
            opacity: 0,
            transform: 'scale(0.90) translate3d(0,0,0)',
          }}
        >
          {/*
            Exact 100% Pure Vector 1O9 Logo with Crisp Edges (Zero WebFont Dependency)
            ViewBox 0 0 420 160, center at (210, 76)
          */}
          <svg
            viewBox="0 0 420 160"
            className="w-20 h-8 sm:w-24 sm:h-9 md:w-28 md:h-11 overflow-visible"
            style={{
              shapeRendering: 'geometricPrecision',
            }}
          >
            <defs>
              {/* Exact Geometric Mask of 1, ●, and 9 using pure SVG paths */}
              <mask
                id="govMask"
                maskUnits="userSpaceOnUse"
                maskContentUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="420"
                height="160"
              >
                {/* Digit '1' */}
                <path d="M 98 56 L 126 34 L 148 34 L 148 118 L 124 118 L 124 56 Z" fill="#FFFFFF"/>

                {/* Center Dot ● */}
                <circle cx="210" cy="76" r="38" fill="#FFFFFF"/>

                {/* Digit '9' */}
                <path
                  fillRule="evenodd"
                  d="M 296 34 C 322 34 340 52 340 76 C 340 98 326 118 296 118 C 280 118 268 110 262 100 L 280 88 C 284 94 290 98 298 98 C 310 98 316 88 316 78 C 310 83 303 86 295 86 C 275 86 258 71 258 53 C 258 37 274 34 296 34 Z M 296 52 C 287 52 280 58 280 66 C 280 74 287 80 296 80 C 305 80 316 74 316 66 C 316 58 305 52 296 52 Z"
                  fill="#FFFFFF"
                />
              </mask>

              {/* Electric Blue Shimmer Light Beam Gradient */}
              <linearGradient id="shimmerBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0066FF" stopOpacity="0" />
                <stop offset="20%" stopColor="#0066FF" stopOpacity="0.7" />
                <stop offset="40%" stopColor="#38BDF8" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.95" />
                <stop offset="80%" stopColor="#0066FF" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#0066FF" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Base Layer: Metallic dark #242424 */}
            <rect
              x="0"
              y="0"
              width="420"
              height="160"
              fill="#242424"
              mask="url(#govMask)"
            />

            {/* Solid Pure White Layer: Fades in smoothly to solid pure white */}
            <rect
              ref={whiteLayerRef}
              x="0"
              y="0"
              width="420"
              height="160"
              fill="#FFFFFF"
              mask="url(#govMask)"
              style={{ opacity: 0, willChange: 'opacity' }}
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
