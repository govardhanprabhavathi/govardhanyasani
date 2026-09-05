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
export default function Preloader({ onStartReveal, onComplete }) {
  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const whiteLayerRef = useRef(null);
  const shimmerRectRef = useRef(null);
  const whiteFlashRef = useRef(null);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const el = logoRef.current;
    const whiteLayer = whiteLayerRef.current;
    const shimmer = shimmerRectRef.current;
    const whiteFlash = whiteFlashRef.current;
    if (!el || !shimmer || !whiteLayer) return;

    let isMounted = true;
    let fallbackTimeout = null;
    let holdTimeout = null;
    let dissolveTimeout = null;
    const activeAnimations = [];

    const safeComplete = () => {
      if (!isMounted) return;
      if (onStartReveal) onStartReveal();
      setIsFinished(true);
      if (onComplete) onComplete();
    };

    // Safety watchdog: ensure preloader never hangs indefinitely (e.g. background tab throttling)
    fallbackTimeout = setTimeout(() => {
      safeComplete();
    }, 8500);

    try {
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
      activeAnimations.push(fadeAnimation);

      // Step 2: Solid white layer fades in over the dark metallic base (2200ms)
      // Uses opacity transition on pure white vector paths for 100% GPU / WebKit compatibility
      const whiteFadeAnimation = whiteLayer.animate(
        [
          { opacity: 0 },
          { opacity: 0.25, offset: 0.3 },
          { opacity: 0.65, offset: 0.6 },
          { opacity: 1, offset: 0.9 },
          { opacity: 1, offset: 1.0 },
        ],
        {
          duration: 2200,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          fill: 'forwards',
        }
      );
      activeAnimations.push(whiteFadeAnimation);

      // Step 3: Shimmer beam sweeps from left to right TWICE (2 iterations of 1100ms each = 2200ms)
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
      activeAnimations.push(shimmerAnimation);

      shimmerAnimation.onfinish = () => {
        if (!isMounted) return;

        // Step 4: Steady hold in solid pure white (500ms)
        holdTimeout = setTimeout(() => {
          if (!isMounted) return;

          // Step 5: High-speed cinematic optical zoom directly into the solid white '●'
          // Fast, explosive exponential curve that rapidly blankets the screen in white
          const zoomAnimation = el.animate(
            [
              { transform: 'scale(1)', opacity: 1 },
              { transform: 'scale(350)', opacity: 1 },
            ],
            {
              duration: 1100,
              easing: 'cubic-bezier(0.7, 0, 0.15, 1)', // Fast, punchy exponential rush
              fill: 'forwards',
            }
          );
          activeAnimations.push(zoomAnimation);

          // White blanket overlay triggers in sync with the high-speed rush
          if (whiteFlash) {
            const flashAnimation = whiteFlash.animate(
              [
                { opacity: 0 },
                { opacity: 0, offset: 0.5 },
                { opacity: 1, offset: 0.9 },
                { opacity: 1, offset: 1.0 },
              ],
              {
                duration: 1100,
                easing: 'cubic-bezier(0.7, 0, 0.15, 1)',
                fill: 'forwards',
              }
            );
            activeAnimations.push(flashAnimation);
          }

          zoomAnimation.onfinish = () => {
            if (!isMounted) return;

            // Step 6: Full white screen appears & triggers hero reveal underneath
            if (onStartReveal) onStartReveal();

            // Hold full pure white screen for 160ms so it is clearly established
            dissolveTimeout = setTimeout(() => {
              if (!isMounted) return;

              // Step 7: Smooth cinematic dissolve / fade out (750ms) into the hero section
              if (container) {
                container.style.pointerEvents = 'none';

                const dissolveAnimation = container.animate(
                  [
                    { opacity: 1 },
                    { opacity: 0 },
                  ],
                  {
                    duration: 750,
                    easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
                    fill: 'forwards',
                  }
                );
                activeAnimations.push(dissolveAnimation);

                dissolveAnimation.onfinish = () => {
                  if (!isMounted) return;
                  if (fallbackTimeout) clearTimeout(fallbackTimeout);
                  safeComplete();
                };
              } else {
                safeComplete();
              }
            }, 160);
          };
        }, 500);
      };
    } catch (err) {
      // Fallback in case browser does not support Web Animations API
      console.error('Preloader animation error, triggering fallback:', err);
      safeComplete();
    }

    return () => {
      isMounted = false;
      if (fallbackTimeout) clearTimeout(fallbackTimeout);
      if (holdTimeout) clearTimeout(holdTimeout);
      if (dissolveTimeout) clearTimeout(dissolveTimeout);
      activeAnimations.forEach(anim => {
        try {
          anim.cancel();
        } catch (e) {
          // ignore on unmount
        }
      });
    };
  }, [onStartReveal, onComplete]);

  if (isFinished) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-black overflow-hidden pointer-events-auto select-none"
      style={{
        backgroundColor: '#000000',
        willChange: 'opacity',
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
              {/* Exact Geometric Mask of 1, ● (O), and 9 with userSpaceOnUse units for WebKit/Safari compatibility */}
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
                <text
                  x="130"
                  y="118"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="'Open Sauce Sans', 'Open Sauce One', 'Open Sauce Two', sans-serif"
                  fontWeight="800"
                  fontSize="120"
                >
                  1
                </text>

                {/* Center Letter 'O' from Open Sauce Sans */}
                <text
                  x="210"
                  y="118"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="'Open Sauce Sans', 'Open Sauce One', 'Open Sauce Two', sans-serif"
                  fontWeight="800"
                  fontSize="120"
                >
                  O
                </text>

                {/* Solid white fill for inner counter of 'O' */}
                <circle
                  cx="210"
                  cy="74"
                  r="37"
                  fill="#FFFFFF"
                />

                {/* Digit '9' with matching optical gap from O */}
                <text
                  x="306"
                  y="118"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="'Open Sauce Sans', 'Open Sauce One', 'Open Sauce Two', sans-serif"
                  fontWeight="800"
                  fontSize="120"
                >
                  9
                </text>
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
