import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import tickManImg from '../tick man.png';
import whatIDoGif from '../what I do.gif';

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

export default function GlyphScrollRevealSection() {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'start 0.20']
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
    restDelta: 0.0001
  });

  const [progressVal, setProgressVal] = useState(0);

  useEffect(() => {
    return smoothProgress.on('change', (latest) => {
      setProgressVal(latest);
    });
  }, [smoothProgress]);

  // Flatten all characters with line indices
  let charCounter = 0;
  const linesData = TARGET_LINES.map((line) => {
    return line.split('').map((char) => {
      const globalIdx = charCounter;
      charCounter++;
      return { char, globalIdx };
    });
  });

  const totalLetters = 25; // non-space count

  // Render a character directly and deterministically with randomized reveal order
  const renderChar = (targetChar, globalIdx) => {
    if (targetChar === ' ') {
      return <span key={globalIdx} className="inline-block w-[0.28em]">&nbsp;</span>;
    }

    const rank = REVEAL_RANKS[globalIdx] >= 0 ? REVEAL_RANKS[globalIdx] : globalIdx;
    const step = 0.58 / totalLetters;
    const start = 0.02 + rank * step;
    const scrambleWindow = step * 1.8;
    const resolve = start + scrambleWindow;

    if (progressVal >= resolve) {
      // 100% Fully Resolved Solid Royal Electric Blue
      return (
        <span
          key={globalIdx}
          className="inline-block text-[#0055FF] font-extrabold select-none will-change-transform"
          style={{ letterSpacing: '-0.025em' }}
        >
          {targetChar}
        </span>
      );
    } else if (progressVal >= start) {
      // Actively Scrambling in Electric Blue without interval lag
      const scrambleSeed = Math.floor((progressVal * 400 + globalIdx * 7) % GLYPHS.length);
      const glyph = GLYPHS[scrambleSeed];
      return (
        <span
          key={globalIdx}
          className="inline-block text-[#0055FF] opacity-90 font-extrabold select-none will-change-transform scale-[1.03]"
          style={{ letterSpacing: '-0.025em' }}
        >
          {glyph}
        </span>
      );
    } else if (progressVal >= start - 0.04) {
      // Emerging visible grey glyph
      const glyph = GLYPHS[(globalIdx * 3) % GLYPHS.length];
      return (
        <span
          key={globalIdx}
          className="inline-block text-[#B0B8C8] opacity-80 font-bold select-none"
          style={{ letterSpacing: '-0.025em' }}
        >
          {glyph}
        </span>
      );
    } else {
      // Faint light grey glyph placeholder
      const glyph = GLYPHS[(globalIdx * 5) % GLYPHS.length];
      return (
        <span
          key={globalIdx}
          className="inline-block text-[#DDE2EC] opacity-55 font-medium select-none"
          style={{ letterSpacing: '-0.025em' }}
        >
          {glyph}
        </span>
      );
    }
  };

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-white text-black font-inter select-none -mt-1 sm:-mt-2 pt-16 sm:pt-24 md:pt-28 lg:pt-32 pb-0 overflow-hidden z-20"
    >
      <div className="w-full max-w-7xl mx-auto pl-10 pr-6 sm:px-12 md:px-16 lg:px-24 xl:px-32 flex flex-col items-center pb-0">
        
        {/* Responsive Content Row: Side-by-side on desktop (md+), Stacked on mobile */}
        <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-6 sm:gap-8 md:gap-12 lg:gap-16">
          
          {/* Left Column: Glyph Reveal Headline */}
          <div className="flex-1 flex flex-col items-start text-left shrink-0">
            <h2 className="text-[38px] sm:text-5xl md:text-[42px] lg:text-[52px] xl:text-[62px] font-extrabold tracking-tight leading-[1.10] md:leading-[1.12] text-left flex flex-col items-start">
              {linesData.map((lineChars, lineIdx) => (
                <div key={lineIdx} className="flex whitespace-nowrap items-baseline text-left">
                  {lineChars.map(({ char, globalIdx }) => renderChar(char, globalIdx))}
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
              loading="eager"
            />
          </div>

        </div>

        {/* Massive Right-Aligned Black Typography: "Ready \n When You Are" */}
        <div className="w-full mt-6 sm:mt-10 md:mt-12 text-right flex flex-col items-end">
          <h3 
            className="text-[56px] sm:text-7xl md:text-7xl lg:text-8xl xl:text-9xl 2xl:text-[124px] font-black tracking-tight text-black select-none leading-[0.94] md:leading-[0.95] text-right"
            style={{ letterSpacing: '-0.04em' }}
          >
            <span className="block">Ready</span>
            <span className="block">When You Are</span>
          </h3>
        </div>

        {/* What I Do Animation GIF (Starts Immediately at Contact Section Edge) */}
        <div className="w-full mt-6 sm:mt-8 md:mt-10 flex justify-end items-end select-none pointer-events-none pb-0 mb-0">
          <img
            src={whatIDoGif}
            alt="What I Do Animation"
            className="w-[300px] sm:w-[380px] md:w-[520px] lg:w-[620px] xl:w-[700px] max-w-[90vw] h-auto object-contain select-none pointer-events-none mix-blend-multiply block -mb-1"
            loading="eager"
          />
        </div>

      </div>
    </section>
  );
}
