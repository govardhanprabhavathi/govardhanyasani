import React, { useEffect, useRef, useState } from 'react';

/**
 * Premium 1O9 Shimmer (Dual Cycle) + Cinematic Optical Zoom + Smooth Hero Dissolve Preloader
 *
 * - Pure Black Backdrop (#000000) at top-layer z-[999999]
 * - "1O9" emerges crisply (650ms)
 * - Diagonal electric blue & diamond white shimmer sweeps across 1 -> ● -> 9 TWICE
 * - Solid white layer transitions "1O9" to 100% pure white (#FFFFFF) after the second sweep
 * - Holds steady in pure white (300ms)
 * - GPU-safe optical zoom-in centered on '●', smoothly blanketing the viewport in white
 * - Reveals Hero behind the solid white veil, waits for paint, then dissolves whiteFlash smoothly (850ms)
 */
export default function Preloader({ onReveal, onComplete }) {
  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const whiteLayerRef = useRef(null);
  const shimmerGradRef = useRef(null);
  const whiteFlashRef = useRef(null);
  const onRevealRef = useRef(onReveal);
  const onCompleteRef = useRef(onComplete);
  const [isFinished, setIsFinished] = useState(false);

  onRevealRef.current = onReveal;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const container = containerRef.current;
    const el = logoRef.current;
    const whiteLayer = whiteLayerRef.current;
    const shimmerGrad = shimmerGradRef.current;
    const whiteFlash = whiteFlashRef.current;
    if (!container || !el || !shimmerGrad || !whiteLayer || !whiteFlash) return;

    let isMounted = true;
    let hasRevealed = false;
    let fallbackTimeout = null;
    let holdTimeout = null;
    let shimmerRafId = null;
    let revealRaf1 = null;
    let revealRaf2 = null;
    const activeAnimations = [];

    const triggerReveal = () => {
      if (!isMounted || hasRevealed) return;
      hasRevealed = true;
      if (onRevealRef.current) onRevealRef.current();
    };

    const safeComplete = () => {
      if (!isMounted) return;
      triggerReveal();
      setIsFinished(true);
      if (onCompleteRef.current) onCompleteRef.current();
    };

    // Safety watchdog: ensure preloader never hangs indefinitely (e.g. background tab throttling)
    fallbackTimeout = setTimeout(() => {
      safeComplete();
    }, 7500);

    try {
      // Step 1: Swift, crisp container emergence (650ms) so "1O9" is visible for both shimmer sweeps
      const fadeAnimation = el.animate(
        [
          { opacity: 0, transform: 'scale(0.9)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        {
          duration: 650,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'forwards',
        }
      );
      activeAnimations.push(fadeAnimation);

      // Step 2: Dual-cycle diagonal shimmer sweep across 1 -> ● -> 9 via SVG gradientTransform
      // Keeps dark #242424 base exposed during both sweeps for maximum electric-blue & white contrast
      const SHIMMER_DELAY = 220;
      const SWEEP_DURATION = 900;
      const SWEEP_GAP = 60;
      const SWEEP_2_START = SWEEP_DURATION + SWEEP_GAP;
      const TOTAL_SHIMMER_MS = SWEEP_2_START + SWEEP_DURATION;
      const START_X = -200;
      const END_X = 400;

      const easeInOutCubic = (t) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      let shimmerStartTime = null;
      let whiteFadeStarted = false;

      const startWhiteSolidification = () => {
        if (whiteFadeStarted || !isMounted) return;
        whiteFadeStarted = true;
        // Step 3: Smoothly fill "1O9" to pure solid #FFFFFF as the 2nd sweep completes
        const whiteFadeAnimation = whiteLayer.animate(
          [
            { opacity: 0 },
            { opacity: 1 },
          ],
          {
            duration: 550,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'forwards',
          }
        );
        activeAnimations.push(whiteFadeAnimation);
      };

      const startZoomAndDissolve = () => {
        if (!isMounted) return;

        // Step 4: Hold steady in pure white (300ms)
        holdTimeout = setTimeout(() => {
          if (!isMounted) return;

          // Step 5: Smooth GPU-safe optical zoom centered on the '●' circle (50% 46.25%)
          const zoomAnimation = el.animate(
            [
              { transform: 'scale(1)', opacity: 1 },
              { transform: 'scale(75)', opacity: 1 },
            ],
            {
              duration: 950,
              easing: 'cubic-bezier(0.7, 0, 0.15, 1)',
              fill: 'forwards',
            }
          );
          activeAnimations.push(zoomAnimation);

          // White blanket ramps cleanly into full #FFFFFF before zoom reaches max scale
          const flashAnimation = whiteFlash.animate(
            [
              { opacity: 0 },
              { opacity: 0, offset: 0.42 },
              { opacity: 1, offset: 0.86 },
              { opacity: 1, offset: 1.0 },
            ],
            {
              duration: 950,
              easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
              fill: 'forwards',
            }
          );
          activeAnimations.push(flashAnimation);

          zoomAnimation.onfinish = () => {
            if (!isMounted) return;

            // Remove heavy zoomed SVG and black backdrop now that whiteFlash covers 100% of viewport
            el.style.display = 'none';
            container.style.backgroundColor = 'transparent';
            container.style.pointerEvents = 'none';

            // Reveal Hero + FloatingHeaderName + RollingTicker behind the solid white veil
            triggerReveal();

            // Wait 2 animation frames so React commits and GPU paints the Hero before dissolving
            revealRaf1 = requestAnimationFrame(() => {
              revealRaf2 = requestAnimationFrame(() => {
                if (!isMounted) return;

                // Step 6: Single-layer GPU opacity dissolve into the Hero section (850ms)
                const dissolveAnimation = whiteFlash.animate(
                  [
                    { opacity: 1 },
                    { opacity: 0 },
                  ],
                  {
                    duration: 850,
                    easing: 'cubic-bezier(0.33, 0, 0.2, 1)',
                    fill: 'forwards',
                  }
                );
                activeAnimations.push(dissolveAnimation);

                dissolveAnimation.onfinish = () => {
                  if (!isMounted) return;
                  if (fallbackTimeout) clearTimeout(fallbackTimeout);
                  safeComplete();
                };
              });
            });
          };
        }, 300);
      };

      const stepShimmer = (timestamp) => {
        if (!isMounted) return;
        if (shimmerStartTime === null) shimmerStartTime = timestamp;

        const elapsed = timestamp - shimmerStartTime - SHIMMER_DELAY;
        if (elapsed < 0) {
          shimmerGrad.setAttribute('gradientTransform', `translate(${START_X}, 0)`);
          shimmerRafId = requestAnimationFrame(stepShimmer);
          return;
        }

        if (elapsed >= TOTAL_SHIMMER_MS - 300) {
          startWhiteSolidification();
        }

        if (elapsed < SWEEP_DURATION) {
          const progress = easeInOutCubic(elapsed / SWEEP_DURATION);
          const tx = START_X + (END_X - START_X) * progress;
          shimmerGrad.setAttribute('gradientTransform', `translate(${tx.toFixed(2)}, 0)`);
          shimmerRafId = requestAnimationFrame(stepShimmer);
        } else if (elapsed < SWEEP_2_START) {
          shimmerGrad.setAttribute('gradientTransform', `translate(${START_X}, 0)`);
          shimmerRafId = requestAnimationFrame(stepShimmer);
        } else if (elapsed < TOTAL_SHIMMER_MS) {
          const progress = easeInOutCubic((elapsed - SWEEP_2_START) / SWEEP_DURATION);
          const tx = START_X + (END_X - START_X) * progress;
          shimmerGrad.setAttribute('gradientTransform', `translate(${tx.toFixed(2)}, 0)`);
          shimmerRafId = requestAnimationFrame(stepShimmer);
        } else {
          shimmerGrad.setAttribute('gradientTransform', `translate(${END_X}, 0)`);
          startWhiteSolidification();
          startZoomAndDissolve();
        }
      };

      shimmerRafId = requestAnimationFrame(stepShimmer);
    } catch (err) {
      // Fallback in case browser does not support Web Animations API
      console.error('Preloader animation error, triggering fallback:', err);
      safeComplete();
    }

    return () => {
      isMounted = false;
      if (fallbackTimeout) clearTimeout(fallbackTimeout);
      if (holdTimeout) clearTimeout(holdTimeout);
      if (shimmerRafId) cancelAnimationFrame(shimmerRafId);
      if (revealRaf1) cancelAnimationFrame(revealRaf1);
      if (revealRaf2) cancelAnimationFrame(revealRaf2);
      activeAnimations.forEach((anim) => {
        try {
          anim.cancel();
        } catch (e) {
          // ignore on unmount
        }
      });
    };
  }, []);

  if (isFinished) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[999999] flex items-center justify-center overflow-hidden pointer-events-auto select-none"
      style={{
        backgroundColor: '#000000',
      }}
    >
      {/* Full-viewport white blanket layer for seamless optical zoom & smooth hero dissolve */}
      <div
        ref={whiteFlashRef}
        className="fixed inset-0 bg-white pointer-events-none z-20"
        style={{
          opacity: 0,
          willChange: 'opacity',
          transform: 'translate3d(0, 0, 0)',
        }}
      />

      {/* Centered Scalable Vector "1O9" Container */}
      <div className="relative z-10 flex items-center justify-center w-full h-full pointer-events-none">
        <div
          ref={logoRef}
          className="flex items-center justify-center"
          style={{
            transformOrigin: '50% 46.25%',
            willChange: 'transform, opacity',
            opacity: 0,
            transform: 'scale(0.9)',
          }}
        >
          {/*
            Exact Open Sauce Sans Bold "1O9" with Crisp Edges
            ViewBox 0 0 420 160, center of '●' at (210, 74)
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

              {/* Diagonal Electric Blue & Diamond White Shimmer Beam Gradient */}
              <linearGradient
                ref={shimmerGradRef}
                id="shimmerBeam"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="180"
                y2="55"
                gradientTransform="translate(-200, 0)"
              >
                <stop offset="0%" stopColor="#0066FF" stopOpacity="0" />
                <stop offset="22%" stopColor="#0066FF" stopOpacity="0.85" />
                <stop offset="40%" stopColor="#38BDF8" stopOpacity="0.98" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.98" />
                <stop offset="78%" stopColor="#0066FF" stopOpacity="0.85" />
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

            {/* Shimmer Layer: Sweeping diagonal light beam across 1 -> ● -> 9 */}
            <rect
              x="0"
              y="0"
              width="420"
              height="160"
              fill="url(#shimmerBeam)"
              mask="url(#govMask)"
            />

            {/* Solid Pure White Layer: Fades in smoothly after 2nd shimmer sweep */}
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
          </svg>
        </div>
      </div>
    </div>
  );
}
