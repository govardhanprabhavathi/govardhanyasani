import React from 'react';
import { RotateCcw } from 'lucide-react';

export default function Navbar({ isScrolled, onReplayAnimation }) {
  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 h-20 flex items-center justify-between px-6 sm:px-10 transition-all duration-500 pointer-events-none ${
        isScrolled
          ? 'bg-black/80 backdrop-blur-md border-b border-white/10'
          : 'bg-transparent'
      }`}
    >
      {/* Left Area: Available Status Tag */}
      <div className={`transition-opacity duration-500 pointer-events-auto ${isScrolled ? 'opacity-100' : 'opacity-0 sm:opacity-70'}`}>
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5 backdrop-blur-md text-xs font-medium text-neutral-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="hidden sm:inline">Available for Opportunities</span>
          <span className="sm:hidden">Available</span>
        </div>
      </div>

      {/* Center Area: Space reserved for the docked Govardhan® name */}
      <div className="h-full flex items-center justify-center pointer-events-auto">
        {/* Placeholder center anchor */}
      </div>

      {/* Right Area: Replay and Contact */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <button
          onClick={onReplayAnimation}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/20 bg-black/60 hover:bg-white hover:text-black text-white text-xs font-medium tracking-wide transition-all duration-300 shadow-md"
          title="Replay intro animation (or press 'R')"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">Replay</span>
        </button>

        <a
          href="mailto:govardhanprabhavathi@gmail.com"
          className="hidden sm:inline-flex items-center px-4 py-1.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors"
        >
          Contact
        </a>
      </div>
    </header>
  );
}
