import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';

const getHeaderTargetY = () => {
  if (typeof window === 'undefined') return -380;
  const headerCenterFromTop = window.innerWidth < 640 ? 26 : 32;
  return -(window.innerHeight / 2 - headerCenterFromTop);
};

/**
 * Global Persistent Header Name with Negative / Inverted Blend Mode:
 * 
 * - Applied `mix-blend-mode: difference` directly to the fixed top-layer container with `color: #ffffff`
 * - Pure white (#ffffff) over black (#000000) => White (#ffffff)
 * - Pure white (#ffffff) over white (#ffffff) => Black (#000000)
 * - Grid lines strictly mapped to the exact edges of the text on both mobile and desktop
 * - Slides smoothly from Hero center into top header (80px -> 420px), then stays permanently pinned
 *   at the header across all scroll positions (scrolling up or down) until an explicit intro replay.
 */
export default function FloatingHeaderName({ isRevealed, onDockChange }) {
  const { scrollY } = useScroll();
  const isDockedRef = useRef(false);

  // Raw hero-to-header transition progress (0 = Hero center, 1 = Pinned in header)
  const rawProgress = useMotionValue(0);
  const headerTargetY = useMotionValue(getHeaderTargetY());

  // Spring-smoothed progress prevents jumps or abrupt breaks during fast scroll
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 320,
    damping: 36,
    mass: 0.12,
    restDelta: 0.001,
  });

  // Reset dock state only when intro is explicitly hidden/replayed
  useEffect(() => {
    if (!isRevealed) {
      isDockedRef.current = false;
      rawProgress.set(0);
      onDockChange?.(false);
    }
  }, [isRevealed, rawProgress, onDockChange]);

  // Keep header Y accurately anchored to top edge on resize / mobile bar changes
  useEffect(() => {
    const syncHeaderY = () => {
      headerTargetY.set(getHeaderTargetY());
    };
    syncHeaderY();
    window.addEventListener('resize', syncHeaderY, { passive: true });
    return () => window.removeEventListener('resize', syncHeaderY);
  }, [headerTargetY]);

  // Track scroll and permanently pin once slid into the header
  useEffect(() => {
    const updateFromScroll = (latest) => {
      if (isDockedRef.current) return;

      const p = Math.min(1, Math.max(0, (latest - 80) / 340));
      rawProgress.set(p);

      if (p >= 1) {
        isDockedRef.current = true;
        rawProgress.set(1);
        onDockChange?.(true);
      }
    };

    updateFromScroll(scrollY.get());
    return scrollY.on('change', updateFromScroll);
  }, [scrollY, rawProgress, onDockChange]);

  // Grid lines fade out smoothly during the first part of scroll (0 -> ~180px)
  const gridOpacity = useTransform(smoothProgress, [0, 0.3], [1, 0]);

  // Smooth continuous glide from Hero center (0px) to fixed top header center
  const nameY = useTransform([smoothProgress, headerTargetY], ([p, targetY]) => p * targetY);
  const nameScale = useTransform(smoothProgress, [0, 1], [1, 0.35]);

  return (
    <div
      className={`fixed inset-0 w-full h-full overflow-hidden flex items-center justify-center pointer-events-none z-[9999] transition-opacity ${
        isRevealed ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        mixBlendMode: 'difference',
        color: '#ffffff',
        transitionDuration: '750ms',
        transitionDelay: '0ms',
        transitionTimingFunction: 'cubic-bezier(0.33, 0, 0.2, 1)',
        transform: 'translate3d(0,0,0)',
        backfaceVisibility: 'hidden',
      }}
    >
      <motion.div
        style={{
          y: nameY,
          scale: nameScale,
        }}
        className="relative inline-flex items-center justify-center p-0 origin-center will-change-transform pointer-events-none text-white select-none"
      >
        <span
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-none inline-block select-none whitespace-nowrap p-0 m-0"
          style={{
            letterSpacing: '-0.025em',
            fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',
            color: '#ffffff',
          }}
        >
          Govardhan
        </span>

        {/* 
          RESPONSIVE DOUBLE GRID LINES STRICTLY MAPPED TO EXACT TEXT EDGES
          - Left double vertical lines right on left edge (0px & -3px)
          - Right double vertical lines right on right edge (0px & +3px)
          - Top double horizontal lines right on top edge (0px & -3px)
          - Bottom double horizontal lines right on bottom edge (0px & +3px)
          - Fades out smoothly on scroll (0 -> 160px)
        */}
        <motion.div
          style={{ opacity: gridOpacity }}
          className="absolute inset-0 pointer-events-none"
        >
          {/* Left Double Vertical Line (0px & -3px) */}
          <div className="absolute top-[-100vh] bottom-[-100vh] left-0 w-[1px] bg-white/20 pointer-events-none" />
          <div className="absolute top-[-100vh] bottom-[-100vh] -left-[3px] w-[1px] bg-white/20 pointer-events-none" />

          {/* Right Double Vertical Line (0px & +3px) */}
          <div className="absolute top-[-100vh] bottom-[-100vh] right-0 w-[1px] bg-white/20 pointer-events-none" />
          <div className="absolute top-[-100vh] bottom-[-100vh] -right-[3px] w-[1px] bg-white/20 pointer-events-none" />

          {/* Top Double Horizontal Line (0px & -3px) */}
          <div className="absolute top-0 -left-[100vw] -right-[100vw] h-[1px] bg-white/20 pointer-events-none" />
          <div className="absolute -top-[3px] -left-[100vw] -right-[100vw] h-[1px] bg-white/20 pointer-events-none" />

          {/* Bottom Double Horizontal Line (0px & +3px) */}
          <div className="absolute bottom-0 -left-[100vw] -right-[100vw] h-[1px] bg-white/20 pointer-events-none" />
          <div className="absolute -bottom-[3px] -left-[100vw] -right-[100vw] h-[1px] bg-white/20 pointer-events-none" />
        </motion.div>
      </motion.div>
    </div>
  );
}
