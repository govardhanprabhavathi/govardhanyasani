import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Full-Width Solid Energetic Blue Rolling Ticker Component
 * 
 * - Rendered at z-[10000] to sit cleanly ABOVE the vertical grid lines
 * - Extends edge-to-edge across the entire screen (100% width)
 * - Solid energetic electric blue background (#0066FF)
 * - Crisp white rolling marquee text with seamless infinite loop
 * - Natural 1:1 scroll progression matching hero scroll
 */
export default function RollingTicker({ isRevealed = true, isHeaderDocked = false }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (value) => -value);

  const tickerItems = [
    "HELLO WORLD, I'M GOVARDHAN",
    "AI ARCHITECT & SOFTWARE ENGINEER BY PASSION",
    "I LOVE BUILDING AMAZING EXPERIENCES & TESTING WHAT'S POSSIBLE",
    "SHIPPING HIGH-IMPACT SOFTWARE & INTELLIGENT APPS"
  ];

  return (
    <motion.div
      style={{ 
        y,
        transform: 'translate3d(0, 0, 0)',
        backfaceVisibility: 'hidden',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: isRevealed ? 1 : 0 }}
      transition={{ duration: 0.75, delay: 0.05, ease: [0.33, 0, 0.2, 1] }}
      className={`fixed left-0 right-0 w-full z-[10000] pointer-events-auto select-none transition-[top] duration-500 ease-out ${
        isHeaderDocked ? 'top-14 sm:top-16 md:top-[68px]' : 'top-4 sm:top-6 md:top-8'
      }`}
    >
      <div className="w-full bg-[#0066FF] overflow-hidden">
        <div className="relative w-full h-5 sm:h-[22px] md:h-6 flex items-center overflow-hidden">
          <div className="animate-rolling-ticker flex items-center whitespace-nowrap cursor-default">
            {/* First loop instance */}
            <div className="flex items-center space-x-5 sm:space-x-7 pr-5 sm:pr-7">
              {tickerItems.map((item, index) => (
                <React.Fragment key={`ticker-1-${index}`}>
                  <span className="text-[10px] sm:text-[11px] md:text-xs font-semibold tracking-wider text-white select-none leading-none">
                    {item}
                  </span>
                  <span className="text-white/80 text-[9px] sm:text-[10px] md:text-[11px] select-none leading-none" aria-hidden="true">
                    ✦
                  </span>
                </React.Fragment>
              ))}
            </div>

            {/* Duplicate loop instance for seamless infinite scrolling */}
            <div className="flex items-center space-x-5 sm:space-x-7 pr-5 sm:pr-7" aria-hidden="true">
              {tickerItems.map((item, index) => (
                <React.Fragment key={`ticker-2-${index}`}>
                  <span className="text-[10px] sm:text-[11px] md:text-xs font-semibold tracking-wider text-white select-none leading-none">
                    {item}
                  </span>
                  <span className="text-white/80 text-[9px] sm:text-[10px] md:text-[11px] select-none leading-none" aria-hidden="true">
                    ✦
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
