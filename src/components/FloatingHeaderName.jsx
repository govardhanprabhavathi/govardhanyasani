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

  // Sequential scroll animation: Hero scrolls first (0 -> 120px), then name rises (120px -> 460px)
  const nameY = useTransform(scrollY, [0, 120, 460], ['0vh', '0vh', '-44vh'], { clamp: true });
  const nameScale = useTransform(scrollY, [0, 120, 460], [1, 1, 0.35], { clamp: true });

  return (
    <div
      className={`fixed inset-0 flex items-center justify-center pointer-events-none z-[9999] transition-opacity duration-1000 ease-out ${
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
        className="flex items-center justify-center origin-center will-change-transform pointer-events-none text-white"
      >
        <span
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white font-inter leading-none inline-block select-none"
          style={{
            letterSpacing: '-0.025em',
            fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',
            color: '#ffffff',
          }}
        >
          Govardhan
        </span>
      </motion.div>
    </div>
  );
}
