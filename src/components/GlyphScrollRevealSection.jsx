import React, { useRef, useEffect } from 'react';
import { useScroll, useSpring } from 'framer-motion';
import tickManImg from '../tick man.png';

const TARGET_LINES = [
  "The",
  "next idea",
  "could start here"
];

const GLYPHS = ['*', '&', '!', '/', '_', '+', '@', '$', '<', '>', '(', ')', '%', '0', '#', '?', '~', '='];

// Pre-computed shuffled reveal ranks for scattered organic glyph decoding
// Spaces mapped to -1, 25 letters shuffled across all 3 lines
const REVEAL_RANKS = [
  12,  4, 20,        // T, h, e (Line 1)
   7, 18,  1, 14, -1,// n, e, x, t, ' '
  22,  9,  3, 16,    // i, d, e, a (Line 2)
  11,  0, 24,  6, 17, -1, // c, o, u, l, d, ' '
  19,  2, 13, 21,  8, -1, // s, t, a, r, t, ' '
  15, 23,  5, 10     // h, e, r, e (Line 3)
];

const TOTAL_LETTERS = 25;
const STEP = 0.58 / TOTAL_LETTERS;
const SCRAMBLE_WINDOW = STEP * 1.8;

const CLASS_RESOLVED = "inline-block text-[#0055FF] font-extrabold select-none";
const CLASS_SCRAMBLING = "inline-block text-[#0055FF] opacity-90 font-extrabold select-none scale-[1.03]";
const CLASS_EMERGING = "inline-block text-[#B0B8C8] opacity-80 font-bold select-none";
const CLASS_PLACEHOLDER = "inline-block text-[#DDE2EC] opacity-55 font-medium select-none";

// Build static metadata once outside component
let _charCounter = 0;
const LINES_DATA = TARGET_LINES.map((line) =>
  line.split('').map((char) => {
    const globalIdx = _charCounter++;
    return { char, globalIdx };
  })
);

export default function GlyphScrollRevealSection() {
  const containerRef = useRef(null);
  const charRefs = useRef([]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'start 0.20']
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
    restDelta: 0.001
  });

  // Update glyph spans directly via DOM refs on scroll change — zero React re-renders
  useEffect(() => {
    const applyProgress = (progressVal) => {
      for (let lineIdx = 0; lineIdx < LINES_DATA.length; lineIdx++) {
        const line = LINES_DATA[lineIdx];
        for (let i = 0; i < line.length; i++) {
          const { char, globalIdx } = line[i];
          if (char === ' ') continue;
          const node = charRefs.current[globalIdx];
          if (!node) continue;

          const rank = REVEAL_RANKS[globalIdx] >= 0 ? REVEAL_RANKS[globalIdx] : globalIdx;
          const start = 0.02 + rank * STEP;
          const resolve = start + SCRAMBLE_WINDOW;

          let nextText;
          let nextClass;
          if (progressVal >= resolve) {
            nextText = char;
            nextClass = CLASS_RESOLVED;
          } else if (progressVal >= start) {
            const scrambleSeed = Math.floor((progressVal * 400 + globalIdx * 7) % GLYPHS.length);
            nextText = GLYPHS[scrambleSeed];
            nextClass = CLASS_SCRAMBLING;
          } else if (progressVal >= start - 0.04) {
            nextText = GLYPHS[(globalIdx * 3) % GLYPHS.length];
            nextClass = CLASS_EMERGING;
          } else {
            nextText = GLYPHS[(globalIdx * 5) % GLYPHS.length];
            nextClass = CLASS_PLACEHOLDER;
          }

          if (node.textContent !== nextText) node.textContent = nextText;
          if (node.className !== nextClass) node.className = nextClass;
        }
      }
    };

    applyProgress(smoothProgress.get());
    return smoothProgress.on('change', applyProgress);
  }, [smoothProgress]);

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-white text-black font-inter select-none -mt-1 sm:-mt-2 pt-16 sm:pt-24 md:pt-28 lg:pt-32 pb-16 sm:pb-24 md:pb-28 overflow-hidden z-20"
    >
      <div className="w-full max-w-7xl mx-auto pl-10 pr-6 sm:px-12 md:px-16 lg:px-24 xl:px-32 flex flex-col items-center">
        
        {/* Responsive Content Row: Side-by-side on desktop (md+), Stacked on mobile */}
        <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-6 sm:gap-8 md:gap-12 lg:gap-16">
          
          {/* Left Column: Glyph Reveal Headline */}
          <div className="flex-1 flex flex-col items-start text-left shrink-0">
            <h2 className="text-[38px] sm:text-5xl md:text-[42px] lg:text-[52px] xl:text-[62px] font-extrabold tracking-tight leading-[1.10] md:leading-[1.12] text-left flex flex-col items-start">
              {LINES_DATA.map((lineChars, lineIdx) => (
                <div key={lineIdx} className="flex whitespace-nowrap items-baseline text-left">
                  {lineChars.map(({ char, globalIdx }) =>
                    char === ' ' ? (
                      <span key={globalIdx} className="inline-block w-[0.28em]">&nbsp;</span>
                    ) : (
                      <span
                        key={globalIdx}
                        ref={(el) => { charRefs.current[globalIdx] = el; }}
                        className={CLASS_PLACEHOLDER}
                        style={{ letterSpacing: '-0.025em' }}
                      >
                        {GLYPHS[(globalIdx * 5) % GLYPHS.length]}
                      </span>
                    )
                  )}
                </div>
              ))}
            </h2>
          </div>

          {/* Right Column on Desktop / Below Headline on Mobile: Tick Man Illustration */}
          <div className="w-full md:w-auto flex justify-start md:justify-end items-start md:items-center mt-3 sm:mt-5 md:mt-0 -ml-2 sm:-ml-3 md:ml-0 select-none pointer-events-none shrink-0">
            <img
              src={tickManImg}
              alt="Tick Man Character Illustration"
              className="w-[280px] sm:w-[340px] md:w-[320px] lg:w-[400px] xl:w-[440px] max-w-[90vw] h-auto object-contain select-none pointer-events-none"
              loading="lazy"
              decoding="async"
            />
          </div>

        </div>

      </div>
    </section>
  );
}
