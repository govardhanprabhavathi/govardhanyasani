import React from 'react';
import { motion } from 'framer-motion';

/**
 * Cute Small 3D Animated Blue Character Button for Friday AI
 * Combines ChatGPT's luminous 3D blue orb depth with Metamuse-style expressive character charm.
 * Pure GPU-composited CSS/SVG (zero extra WebGL context or heavy blur filters).
 */
export default function FridayCharacterButton({ onClick }) {
  return (
    <aside aria-label="AI Assistant" className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9999] font-inter">
      <motion.button
        type="button"
        onClick={onClick}
        aria-label="Open Chat with Friday AI"
        initial={{ scale: 0, opacity: 0, y: 28 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 18, stiffness: 260, delay: 0.25 }}
        whileHover={{ scale: 1.1, y: -3, rotate: [0, -4, 4, 0] }}
        whileTap={{ scale: 0.92 }}
        className="group relative flex flex-col items-center justify-center w-14 h-16 sm:w-16 sm:h-[72px] cursor-pointer select-none focus:outline-none"
      >
        {/* Soft Blue Ambient Halo */}
        <div
          className="absolute inset-0 top-1 rounded-full pointer-events-none transition-opacity duration-300 opacity-75 group-hover:opacity-100"
          style={{
            background: 'radial-gradient(circle at 50% 48%, rgba(0, 102, 255, 0.42) 0%, rgba(56, 189, 248, 0.16) 45%, transparent 72%)',
          }}
        />

        {/* Floating Cute 3D Blue Buddy */}
        <div className="relative flex items-center justify-center friday-buddy-float">
          {/* Tiny Cute 3D Ear Nubs */}
          <span
            className="absolute -left-1 top-3.5 w-2.5 h-3.5 rounded-full pointer-events-none transition-transform duration-300 group-hover:-rotate-12"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #60A5FA 0%, #0055FF 65%, #0A1E5E 100%)',
              boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.6), 0 2px 4px rgba(0,0,0,0.45)',
            }}
          />
          <span
            className="absolute -right-1 top-3.5 w-2.5 h-3.5 rounded-full pointer-events-none transition-transform duration-300 group-hover:rotate-12"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #60A5FA 0%, #0055FF 65%, #0A1E5E 100%)',
              boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.6), 0 2px 4px rgba(0,0,0,0.45)',
            }}
          />

          {/* Tiny Glowing 3D Antenna Sprout */}
          <div className="absolute -top-2.5 flex flex-col items-center pointer-events-none">
            <span
              className="w-2 h-2 rounded-full friday-antenna-pulse"
              style={{
                background: 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #38BDF8 55%, #0055FF 100%)',
                boxShadow: '0 0 8px rgba(56, 189, 248, 0.9)',
              }}
            />
            <span className="w-[2px] h-1.5 bg-sky-300/85 rounded-full -mt-0.5" />
          </div>

          {/* 3D Glossy Blue Sphere Body */}
          <div
            className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden flex items-center justify-center"
            style={{
              background:
                'radial-gradient(circle at 32% 26%, #60A5FA 0%, #0066FF 34%, #0044DD 68%, #071952 100%)',
              boxShadow:
                '0 10px 24px rgba(0, 85, 255, 0.5), inset -5px -7px 12px rgba(4, 14, 48, 0.72), inset 4px 4px 10px rgba(186, 230, 253, 0.65)',
            }}
          >
            {/* Internal Swirling ChatGPT-Style Blue Aurora Wave */}
            <div
              className="absolute -inset-3 rounded-full pointer-events-none friday-orb-swirl opacity-75"
              style={{
                background:
                  'conic-gradient(from 40deg, transparent 0deg, rgba(125, 211, 252, 0.55) 75deg, rgba(255, 255, 255, 0.35) 120deg, transparent 190deg, rgba(0, 102, 255, 0.4) 280deg, transparent 360deg)',
              }}
            />

            {/* Top-Left 3D Glass Specular Highlight */}
            <div
              className="absolute top-1.5 left-2 w-5 h-2.5 rounded-full pointer-events-none -rotate-[24deg]"
              style={{
                background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0) 100%)',
              }}
            />

            {/* Cute Expressive Visor & Face */}
            <div className="relative z-10 flex flex-col items-center justify-center mt-0.5 transition-transform duration-200 group-hover:scale-105">
              {/* Blinking Glossy Eyes */}
              <div className="flex items-center gap-2.5 sm:gap-3 friday-eyes-blink">
                <div className="relative w-2 h-2.5 sm:w-2.5 sm:h-3 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]">
                  <span className="absolute top-0.5 left-0.5 w-[3px] h-[3px] rounded-full bg-[#0044CC]" />
                </div>
                <div className="relative w-2 h-2.5 sm:w-2.5 sm:h-3 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]">
                  <span className="absolute top-0.5 left-0.5 w-[3px] h-[3px] rounded-full bg-[#0044CC]" />
                </div>
              </div>

              {/* Cute Soft Smile Arc */}
              <svg
                viewBox="0 0 20 10"
                className="w-3.5 h-2 sm:w-4 sm:h-2 mt-1 overflow-visible"
                fill="none"
              >
                <path
                  d="M4 2.5C6 6.5 14 6.5 16 2.5"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.92"
                />
              </svg>
            </div>

            {/* Subtle Bottom Rim Reflection */}
            <div
              className="absolute bottom-1 inset-x-3 h-2 rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(125, 211, 252, 0.45) 0%, transparent 75%)',
              }}
            />
          </div>
        </div>

        {/* Ground Shadow Breathing in Sync */}
        <div
          className="w-8 h-1.5 sm:w-9 sm:h-1.5 rounded-full mt-1 pointer-events-none friday-shadow-breathe"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0, 102, 255, 0.55) 0%, rgba(0, 0, 0, 0.4) 55%, transparent 80%)',
          }}
        />
      </motion.button>
    </aside>
  );
}
