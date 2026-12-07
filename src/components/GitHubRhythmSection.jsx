import React, { useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import GrainyBlobs from './GrainyBlobs';
import AnimatedCounter from './AnimatedCounter';
import {
  useGitHubContributions,
  computeGitHubStats,
} from '../services/githubContributions';

// Interior shading per bar (Mon..Sun) designed for multiply blend under electric-blue shimmer
const CAPSULE_SHADES = [
  'linear-gradient(175deg, #F5FBFF 0%, #D2EEFF 100%)', // Mon
  'linear-gradient(160deg, #E8F7FF 0%, #BCE6FF 65%, #7CC8FF 100%)', // Tue
  'linear-gradient(170deg, #D9F2FF 0%, #99D5FF 100%)', // Wed
  'linear-gradient(165deg, #BBE4FF 0%, #73C2FF 100%)', // Thu
  'linear-gradient(148deg, #7AC6FF 0%, #2478E0 52%, #0B2559 100%)', // Fri
  'radial-gradient(circle at 50% 50%, #050B1C 44%, #1A52AD 100%)', // Sat (resting day)
  'linear-gradient(138deg, #C9EEFF 0%, #56B2FF 28%, #103A87 68%, #071433 100%)', // Sun (peak day)
];

export default function GitHubRhythmSection() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' });
  const contributions = useGitHubContributions();
  const stats = useMemo(() => computeGitHubStats(contributions), [contributions]);
  const [hoveredBar, setHoveredBar] = useState(null);

  const maxCount = Math.max(1, stats.maxWeekday.count);
  const minCount = stats.minWeekday.count;

  return (
    <section
      ref={sectionRef}
      id="coding-rhythm"
      className="relative isolate w-full bg-black text-white font-inter select-none overflow-hidden py-16 sm:py-24 md:py-28 px-4 sm:px-8 flex flex-col items-center justify-center"
    >
      {/* Content Layer in White/Cyan Tones -> Multiplied by WebGL Grainy Shimmer */}
      <div className="relative z-0 w-full max-w-3xl flex flex-col items-center">
        {/* Editorial Serif Title */}
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl sm:text-5xl md:text-[54px] font-normal tracking-tight text-white text-center leading-tight"
          style={{
            fontFamily: '"Instrument Serif", Georgia, serif',
            textShadow: '0 0 18px rgba(56, 189, 248, 0.35)',
          }}
        >
          You&apos;re a {stats.maxWeekday.name} person
        </motion.h2>

        {/* 7 Vertical Capsule Bars: M T W T F S S */}
        <div
          className="mt-10 sm:mt-12 w-full flex items-end justify-center gap-3 sm:gap-5 md:gap-7 h-[155px] sm:h-[200px] md:h-[225px]"
          onMouseLeave={() => setHoveredBar(null)}
        >
          {stats.weekdayBars.map((bar, idx) => {
            const span = Math.max(1, maxCount - minCount);
            const ratio = Math.max(0, Math.min(1, (bar.count - minCount) / span));
            // Height percentage within container so lowest bar forms a clean glowing circle
            const heightPct = 26 + ratio * 68;

            return (
              <div
                key={bar.name}
                className="flex flex-col items-center justify-end h-full"
              >
                <div className="flex-1 w-full flex items-end justify-center pb-3">
                  <motion.button
                    type="button"
                    onMouseEnter={() => setHoveredBar(bar)}
                    onFocus={() => setHoveredBar(bar)}
                    onClick={() => setHoveredBar(bar)}
                    aria-label={`${bar.name}: ${bar.count} contributions (${bar.pct}%)`}
                    initial={{ height: '26%', opacity: 0.35 }}
                    animate={
                      isInView
                        ? { height: `${heightPct.toFixed(1)}%`, opacity: 1 }
                        : { height: '26%', opacity: 0.35 }
                    }
                    transition={{
                      duration: 0.75,
                      delay: idx * 0.055,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ scale: 1.05 }}
                    className="w-8 sm:w-12 md:w-14 min-h-[32px] sm:min-h-[48px] md:min-h-[56px] rounded-full border-[1.5px] border-white cursor-pointer focus:outline-none"
                    style={{
                      background: CAPSULE_SHADES[idx],
                      boxShadow:
                        '0 0 18px rgba(255, 255, 255, 0.65), 0 0 36px rgba(56, 189, 248, 0.8), inset 0 0 12px rgba(186, 230, 253, 0.35)',
                    }}
                  />
                </div>
                <span className="text-[11px] sm:text-xs font-medium tracking-wider text-[#B6E4FF]">
                  {bar.short}
                </span>
              </div>
            );
          })}
        </div>

        {/* Summary Lines / Interactive Bar Hover Detail */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="mt-5 sm:mt-6 text-center text-xs sm:text-sm leading-relaxed text-[#BDE6FF] min-h-[44px] flex flex-col items-center justify-center"
        >
          {hoveredBar ? (
            <p className="font-medium text-white">
              {hoveredBar.name}: {hoveredBar.count} contributions ({hoveredBar.pct}% of year)
            </p>
          ) : (
            <>
              <p>
                {stats.maxWeekday.pct}% of your year landed on a {stats.maxWeekday.name}.
              </p>
              <p>{stats.minWeekday.name}s were for resting.</p>
            </>
          )}
        </motion.div>

        {/* Bottom 3-Column Serif Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, delay: 0.22 }}
          className="mt-8 sm:mt-10 w-full max-w-md sm:max-w-lg grid grid-cols-3 gap-4 text-center"
        >
          <div className="flex flex-col items-center">
            <div
              className="text-3xl sm:text-4xl md:text-[42px] font-normal tracking-tight leading-none text-white"
              style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
            >
              <AnimatedCounter value={stats.bestMonth.count} active={isInView} />
            </div>
            <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#B0E2FF] leading-snug max-w-[130px]">
              in {stats.bestMonth.monthName}, your best month
            </span>
          </div>

          <div className="flex flex-col items-center">
            <div
              className="text-3xl sm:text-4xl md:text-[42px] font-normal tracking-tight leading-none text-white"
              style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
            >
              <AnimatedCounter value={stats.bestWeek} active={isInView} />
            </div>
            <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#B0E2FF] leading-snug">
              in your best week
            </span>
          </div>

          <div className="flex flex-col items-center">
            <div
              className="text-3xl sm:text-4xl md:text-[42px] font-normal tracking-tight leading-none text-white"
              style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
            >
              <AnimatedCounter value={stats.avgActiveDay} active={isInView} />
            </div>
            <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#B0E2FF] leading-snug">
              a day, when on
            </span>
          </div>
        </motion.div>
      </div>

      {/* Unified Section-Wide WebGL Fine Grain + Slow Electric-Blue Shimmer */}
      <GrainyBlobs
        variant="text-shimmer"
        palette="electric-blue"
        interactive={false}
        style={{ mixBlendMode: 'multiply' }}
        className="z-10"
      />
    </section>
  );
}
