import React from 'react';

/**
 * Full-Width Solid Energetic Blue Rolling Ticker Component
 * 
 * - Extends edge-to-edge across the entire screen (100% width)
 * - Solid energetic electric blue background (#0066FF)
 * - Crisp white rolling marquee text with seamless infinite loop
 */
export default function RollingTicker() {
  const tickerItems = [
    "HELLO WORLD, I'M GOVARDHAN",
    "AI ARCHITECT & SOFTWARE ENGINEER BY PASSION",
    "I LOVE BUILDING AMAZING EXPERIENCES & TESTING WHAT'S POSSIBLE",
    "SHIPPING HIGH-IMPACT SOFTWARE & INTELLIGENT APPS"
  ];

  return (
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
  );
}
