import React, { useEffect, useRef, useState } from 'react';

/**
 * Premium 1O9 Shimmer (Dual Cycle) + Cinematic Optical Zoom Preloader
 * 
 * - Pure Black Backdrop (#000000) at top-layer z-[999999]
 * - 100% razor-sharp, flat crisp monochrome edges
 * - "1O9" emerges with a gentle fade-in (1200ms)
 * - Electric blue & diamond white shimmer sweeps across 1 -> ● -> 9 TWICE (2200ms)
 * - Solid white layer smoothly transitions to 100% brilliant white (#FFFFFF)
 * - Holds steady in pure white for 500ms
 * - GPU-safe optical zoom-in (1100ms) into the solid white '●', blanketing the viewport in white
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

    // Safety watchdog: ensure preloader never hangs (2500ms max)
    fallbackTimeout = setTimeout(() => {
      safeComplete();
    }, 2500);

    try {
      // Step 1: Rapid container emergence (350ms)
      const fadeAnimation = el.animate(
        [
          { opacity: 0, transform: 'scale(0.88)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        {
          duration: 350,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'forwards',
        }
      );
      activeAnimations.push(fadeAnimation);

      // Step 2: Solid white layer fades in over the dark metallic base in sync with shimmer (700ms)
      const whiteFadeAnimation = whiteLayer.animate(
        [
          { opacity: 0 },
          { opacity: 0.25, offset: 0.25 },
          { opacity: 0.7, offset: 0.6 },
          { opacity: 1.0, offset: 0.88 },
          { opacity: 1.0, offset: 1.0 },
        ],
        {
          duration: 700,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          fill: 'forwards',
        }
      );
      activeAnimations.push(whiteFadeAnimation);

      // Step 3: Fast, energetic shimmer beam sweep across 1O9 (700ms)
      const shimmerAnimation = shimmer.animate(
        [
          { transform: 'translateX(-420px)', opacity: 0 },
          { transform: 'translateX(-120px)', opacity: 1, offset: 0.25 },
          { transform: 'translateX(180px)', opacity: 1, offset: 0.75 },
          { transform: 'translateX(450px)', opacity: 0 },
        ],
        {
          duration: 700,
          iterations: 1,
          easing: 'cubic-bezier(0.35, 0, 0.25, 1)',
          fill: 'forwards',
        }
      );
      activeAnimations.push(shimmerAnimation);

      let zoomStarted = false;
      const triggerZoomPhase = () => {
        if (zoomStarted || !isMounted) return;
        zoomStarted = true;

        // Step 4: Snappy hold (60ms) before expansion
        holdTimeout = setTimeout(() => {
          if (!isMounted) return;

          // Step 5: Smooth optical zoom directly into the center circular '●' (750ms)
          const zoomAnimation = el.animate(
            [
              { transform: 'scale(1)', opacity: 1 },
              { transform: 'scale(350)', opacity: 1 },
            ],
            {
              duration: 750,
              easing: 'cubic-bezier(0.55, 0, 0.15, 1)',
              fill: 'forwards',
            }
          );
          activeAnimations.push(zoomAnimation);

          // White blanket overlay triggers in sync with the optical rush
          if (whiteFlash) {
            const flashAnimation = whiteFlash.animate(
              [
                { opacity: 0 },
                { opacity: 0, offset: 0.4 },
                { opacity: 1, offset: 0.88 },
                { opacity: 1, offset: 1.0 },
              ],
              {
                duration: 750,
                easing: 'cubic-bezier(0.55, 0, 0.15, 1)',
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

          // Deterministic completion timeout in case of background tab throttling
          setTimeout(() => {
            if (!isMounted) return;
            safeComplete();
          }, 800);
        }, 60);
      };

      shimmerAnimation.onfinish = triggerZoomPhase;
      // Guarantee trigger at 720ms even if WAAPI callback is delayed
      setTimeout(triggerZoomPhase, 720);
    } catch (err) {
      // Fallback in case browser does not support Web Animations API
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

      {/* Centered Scalable Vector "GOV" Container */}
      <div className="relative flex items-center justify-center w-full h-full pointer-events-none">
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
              {/* Exact Geometric Mask of 1, ●, and 9 using 100% pure SVG vector geometry (Zero Font Dependency / No Tofu Glitch) */}
              <mask
                id="govMask"
                maskUnits="userSpaceOnUse"
                maskContentUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="420"
                height="160"
              >
                {/* Digit '1': Crisp Bold Vector */}
                <path d="M 94 62 L 120 36 L 146 36 L 146 124 L 120 124 L 120 62 Z" fill="#FFFFFF"/>

                {/* Center: PROPER PERFECT CIRCLE (Exact geometric circle) */}
                <circle cx="210" cy="80" r="44" fill="#FFFFFF"/>

                {/* Digit '9': High-precision geometric glyph */}
                <path
                  fillRule="evenodd"
                  d="
                    M 300 36
                    C 324.5 36 344 55.5 344 80
                    C 344 103 328 124 298 124
                    C 281 124 268 115 262 104
                    L 282 91
                    C 285.5 96.5 291 101 298 101
                    C 310 101 319 91 319 79
                    C 313.5 84 306.5 87 298 87
                    C 275 87 258 70 258 52
                    C 258 37 274 36 300 36 Z
                    M 298 54
                    C 289 54 282 60.5 282 68
                    C 282 75.5 289 82 298 82
                    C 307 82 319 75.5 319 68
                    C 319 60.5 307 54 298 54 Z
                  "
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
