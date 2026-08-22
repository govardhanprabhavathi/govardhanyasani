import React from 'react';

/**
 * Stack Section:
 * Next section scroll room following the audio synthesizer console
 */
export default function StackSection() {
  return (
    <section className="relative z-20 w-full min-h-[100vh] bg-black text-white font-inter select-none overflow-hidden">
      {/* Subtle fine film grain */}
      <div 
        className="absolute inset-0 opacity-[0.035] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
        }}
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-12 md:px-20 pt-20 pb-40 flex flex-col items-center justify-start text-center relative z-10">
        <div className="h-[60vh] w-full pointer-events-none" />
      </div>
    </section>
  );
}
