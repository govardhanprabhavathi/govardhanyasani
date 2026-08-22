import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Global Persistent Header Name with Negative / Inverted Blend Mode:
 * 
 * - Applied `mix-blend-mode: difference` directly to the fixed top-layer container with `color: #ffffff`
 * - Pure white (#ffffff) over black (#000000) => White (#ffffff)
 * - Pure white (#ffffff) over white (#ffffff) => Black (#000000)
 * - Rises smoothly from center (120px -> 460px) and stays pinned as global header across all sections
 */
export default function FloatingHeaderName({ isRevealed }) {
  const { scrollY } = useScroll();

  // Grid lines fade out smoothly on scroll (0px -> 180px)
  const gridOpacity = useTransform(scrollY, [0, 180], [1, 0]);

  // Sequential scroll animation: Hero scrolls first (0 -> 120px), then name rises (120px -> 460px)
  const nameY = useTransform(scrollY, [0, 120, 460], ['0vh', '0vh', '-44vh'], { clamp: true });
  const nameScale = useTransform(scrollY, [0, 120, 460], [1, 1, 0.35], { clamp: true });

  return (
    <div
      className={`fixed inset-0 h-[100dvh] flex items-center justify-center pointer-events-none z-[9999] transition-opacity duration-1000 ease-out ${
        isRevealed ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        mixBlendMode: 'difference',
        color: '#ffffff',
        transitionDuration: '1200ms',
        transitionDelay: '150ms',
      }}
    >
      <motion.div
        style={{
          y: nameY,
          scale: nameScale,
        }}
        className="relative inline-flex items-center justify-center px-4 py-2 sm:px-6 sm:py-3 origin-center will-change-transform pointer-events-none text-white"
      >
        <span
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-none inline-block select-none whitespace-nowrap"
          style={{
            letterSpacing: '-0.025em',
            fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',
            color: '#ffffff',
          }}
        >
          Govardhan
        </span>

        {/* 
          RESPONSIVE STATIONARY DOUBLE GRID LINES
          Directly wraps around the name container with exact symmetrical padding.
          Fades out smoothly on scroll (0 -> 180px).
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
