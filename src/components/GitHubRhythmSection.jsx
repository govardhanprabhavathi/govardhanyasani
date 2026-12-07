import React, { useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import GrainyBlobs from './GrainyBlobs';
import AnimatedCounter from './AnimatedCounter';
import {
  useGitHubContributions,
  computeGitHubStats,
} from '../services/githubContributions';

// Interior shading per bar (Mon..Sun) matching the reference mint -> amber -> crimson/plum spectrum
const CAPSULE_SHADES = [
  'linear-gradient(175deg, #A4E09E 0%, #8BD186 100%)', // Mon (pastel mint green)
  'linear-gradient(150deg, #9EE09A 0%, #83D48B 65%, #37B36E 100%)', // Tue (mint -> emerald edge)
  'linear-gradient(160deg, #F09B38 0%, #DE7324 100%)', // Wed (amber-orange)
  'linear-gradient(155deg, #E87424 0%, #C94127 100%)', // Thu (burnt tangerine)
  'linear-gradient(152deg, #EA4B1E 0%, #C73222 52%, #68173F 100%)', // Fri (crimson -> plum)
  'radial-gradient(circle at 50% 50%, #3E0F2A 40%, #631845 100%)', // Sat (resting day plum ring)
  'linear-gradient(138deg, #F04B1A 0%, #DF3B19 32%, #7D1B41 62%, #470F2B 100%)', // Sun (peak day beam)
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
      {/* Content Layer in Reference Coral / Mint / Sunset Palette -> Multiplied by Fine Warm Grain */}
      <div className="relative z-0 w-full max-w-3xl flex flex-col items-center">
        {/* Editorial Serif Title */}
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl sm:text-5xl md:text-[54px] font-normal tracking-tight text-[#E87A54] text-center leading-tight"
          style={{
            fontFamily: '"Instrument Serif", Georgia, serif',
            textShadow: '0 0 18px rgba(232, 122, 84, 0.25)',
          }}
        >
          I&apos;m a {stats.maxWeekday.name} Person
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
                    className="w-8 sm:w-12 md:w-14 min-h-[32px] sm:min-h-[48px] md:min-h-[56px] rounded-full border-[1.5px] border-[#FF6B1A] cursor-pointer focus:outline-none"
                    style={{
                      background: CAPSULE_SHADES[idx],
                      boxShadow:
                        '0 0 12px rgba(255, 107, 26, 0.9), 0 0 26px rgba(255, 58, 12, 0.7), 0 0 46px rgba(162, 34, 152, 0.65), inset 0 0 12px rgba(255, 90, 20, 0.45)',
                    }}
                  />
                </div>
                <span className="text-[11px] sm:text-xs font-medium tracking-wider text-[#D16E4F]">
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
          className="mt-5 sm:mt-6 text-center text-xs sm:text-sm leading-relaxed text-[#DA7656] min-h-[44px] flex flex-col items-center justify-center"
        >
          {hoveredBar ? (
            <p className="font-medium text-[#F59B78]">
              {hoveredBar.name}: {hoveredBar.count} contributions ({hoveredBar.pct}% of year)
            </p>
          ) : (
            <>
              <p>
                {stats.maxWeekday.pct}% of my year landed on a {stats.maxWeekday.name}.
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
              className="text-3xl sm:text-4xl md:text-[42px] font-normal tracking-tight leading-none text-[#E87A54]"
              style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
            >
              <AnimatedCounter value={stats.bestMonth.count} active={isInView} />
            </div>
            <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#C86A4D] leading-snug max-w-[130px]">
              in {stats.bestMonth.monthName}, my best month
            </span>
          </div>

          <div className="flex flex-col items-center">
            <div
              className="text-3xl sm:text-4xl md:text-[42px] font-normal tracking-tight leading-none text-[#E87A54]"
              style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
            >
              <AnimatedCounter value={stats.bestWeek} active={isInView} />
            </div>
            <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#C86A4D] leading-snug">
              in my best week
            </span>
          </div>

          <div className="flex flex-col items-center">
            <div
              className="text-3xl sm:text-4xl md:text-[42px] font-normal tracking-tight leading-none text-[#E87A54]"
              style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
            >
              <AnimatedCounter value={stats.avgActiveDay} active={isInView} />
            </div>
            <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#C86A4D] leading-snug">
              a day, when on
            </span>
          </div>
        </motion.div>
      </div>

      {/* Unified Section-Wide WebGL Fine Grain + Slow Neutral Shimmer */}
      <GrainyBlobs
        variant="text-shimmer"
        palette="warm-shimmer"
        interactive={false}
        style={{ mixBlendMode: 'multiply' }}
        className="z-10"
      />
    </section>
  );
}
