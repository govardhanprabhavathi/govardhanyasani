import React from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';

/**
 * Global Persistent Header Name with Negative / Inverted Blend Mode:
 * 
 * - Applied `mix-blend-mode: difference` directly to the fixed top-layer container with `color: #ffffff`
 * - Pure white (#ffffff) over black (#000000) => White (#ffffff)
 * - Pure white (#ffffff) over white (#ffffff) => Black (#000000)
 * - Grid lines strictly mapped to the exact edges of the text on both mobile and desktop
 * - Spring-damped scroll physics for buttery-smooth, jitter-free and jump-free scroll up/down
 */
export default function FloatingHeaderName({ isRevealed }) {
  const { scrollY } = useScroll();

  // High-performance spring damper eliminates mobile address bar jitter and sudden scroll reversal jumps
  const smoothScrollY = useSpring(scrollY, {
    stiffness: 380,
    damping: 38,
    mass: 0.1,
    restDelta: 0.001,
  });

  // Grid lines fade out smoothly on scroll (0px -> 160px)
  const gridOpacity = useTransform(smoothScrollY, [0, 160], [1, 0]);

  // Smooth continuous scroll progression: Stationary in hero (0 -> 80px), then glides to top header (80px -> 420px)
  const nameY = useTransform(smoothScrollY, [0, 80, 420], ['0vh', '0vh', '-44vh'], { clamp: true });
  const nameScale = useTransform(smoothScrollY, [0, 80, 420], [1, 1, 0.35], { clamp: true });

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
