import React, { useState, useMemo, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import GrainyBlobs from './GrainyBlobs';
import AnimatedCounter from './AnimatedCounter';
import {
  GITHUB_USERNAME,
  MONTHS_SHORT,
  useGitHubContributions,
  computeGitHubStats,
} from '../services/githubContributions';

function formatDayMonth(isoDate) {
  if (!isoDate) return '';
  const [, m, d] = isoDate.split('-').map(Number);
  return `${d} ${MONTHS_SHORT[m - 1] || ''}`;
}

function formatFullDate(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${d} ${MONTHS_SHORT[m - 1] || ''} ${y}`;
}

function groupIntoWeeks(contributions) {
  if (!contributions.length) return [];
  const firstDow = new Date(`${contributions[0].date}T00:00:00Z`).getUTCDay();
  const padded = [];
  for (let i = 0; i < firstDow; i++) padded.push(null);
  for (const day of contributions) padded.push(day);
  while (padded.length % 7 !== 0) padded.push(null);

  const weeks = [];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7));
  }
  return weeks;
}

function getCellClass(level, isBest) {
  if (isBest) {
    return 'bg-[#E6F7FF] shadow-[0_0_14px_rgba(56,189,248,0.95)]';
  }
  switch (level) {
    case 4:
      return 'bg-[#66DCFF] shadow-[0_0_10px_rgba(0,170,255,0.68)]';
    case 3:
      return 'bg-[#0099FF] shadow-[0_0_7px_rgba(0,136,255,0.42)]';
    case 2:
      return 'bg-[#0055FF]';
    case 1:
      return 'bg-[#072B7A]';
    default:
      return 'bg-white/[0.045]';
  }
}

export default function GitHubContributionsSection() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' });
  const contributions = useGitHubContributions();
  const [hoveredDay, setHoveredDay] = useState(null);

  const stats = useMemo(() => computeGitHubStats(contributions), [contributions]);
  const weeks = useMemo(() => groupIntoWeeks(contributions), [contributions]);

  return (
    <section
      ref={sectionRef}
      id="contributions"
      className="relative w-full bg-black text-white font-inter select-none overflow-hidden py-16 sm:py-24 md:py-28 px-4 sm:px-8 flex flex-col items-center justify-center"
    >
      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center">
        {/* Small Grainy Blue Shimmer GitHub Logo */}
        <motion.a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          title={`View @${GITHUB_USERNAME} on GitHub`}
          aria-label={`View ${GITHUB_USERNAME} on GitHub`}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          style={{ filter: 'drop-shadow(0 0 14px rgba(0, 128, 255, 0.45))' }}
          className="mb-7 sm:mb-9 inline-flex items-center justify-center cursor-pointer"
        >
          <GrainyShimmerGithubLogo />
        </motion.a>
        {/* 53-Week × 7-Row Contribution Heatmap Grid */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          <div
            className="grid gap-[2px] sm:gap-[3px] md:gap-[4px] w-full"
            style={{
              gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
            }}
            onMouseLeave={() => setHoveredDay(null)}
          >
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-[2px] sm:gap-[3px] md:gap-[4px]">
                {week.map((day, dIdx) =>
                  day ? (
                    <button
                      key={day.date}
                      type="button"
                      onMouseEnter={() => setHoveredDay(day)}
                      onFocus={() => setHoveredDay(day)}
                      onClick={() => setHoveredDay(day)}
                      aria-label={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatFullDate(day.date)}`}
                      className={`w-full aspect-square rounded-[2px] sm:rounded-[3px] transition-transform duration-150 hover:scale-125 hover:z-20 focus:outline-none focus:ring-1 focus:ring-sky-300 cursor-pointer ${getCellClass(
                        day.level,
                        stats.bestDay.count > 0 && day.date === stats.bestDay.date
                      )}`}
                    />
                  ) : (
                    <div key={`pad-${wIdx}-${dIdx}`} className="w-full aspect-square" />
                  )
                )}
              </div>
            ))}
          </div>

          {/* Discreet hover detail line (fixed height so zero layout shift) */}
          <div className="h-5 mt-2.5 flex items-center justify-center text-[11px] sm:text-xs font-medium text-sky-300/80">
            {hoveredDay ? (
              <span>
                <span className="text-white font-semibold">{hoveredDay.count}</span>{' '}
                contribution{hoveredDay.count === 1 ? '' : 's'} on {formatFullDate(hoveredDay.date)}
              </span>
            ) : (
              <span className="text-transparent select-none" aria-hidden="true">
                ·
              </span>
            )}
          </div>
        </motion.div>

        {/* Grainy Slow-Shimmering Metrics Block (WebGL Masked) */}
        <div className="relative isolate bg-black overflow-hidden w-full max-w-lg px-8 py-6 flex flex-col items-center">
          {/* Primary Total Metric */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="relative z-0 mt-1 sm:mt-2 flex flex-col items-center text-center"
          >
            <a
              href={`https://github.com/${GITHUB_USERNAME}`}
              target="_blank"
              rel="noopener noreferrer"
              title={`View @${GITHUB_USERNAME} on GitHub`}
              className="group inline-flex flex-col items-center cursor-pointer"
            >
              <div
                className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-none text-white transition-transform duration-200 group-hover:scale-[1.03]"
                style={{
                  textShadow: '0 0 22px rgba(56, 189, 248, 0.5)',
                }}
              >
                <AnimatedCounter value={stats.total} active={isInView} />
              </div>
              <p className="mt-2 text-xs sm:text-sm font-medium tracking-wide text-[#BEE8FF] group-hover:text-white transition-colors">
                contributions in 12 months
              </p>
            </a>
          </motion.div>

          {/* 3 Secondary Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="relative z-0 mt-8 sm:mt-10 w-full grid grid-cols-3 gap-4 text-center"
          >
            <div className="flex flex-col items-center">
              <div
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-none text-white"
                style={{
                  textShadow: '0 0 14px rgba(56, 189, 248, 0.42)',
                }}
              >
                <AnimatedCounter value={stats.maxStreak} active={isInView} />
              </div>
              <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#B0E2FF]">
                day streak
              </span>
            </div>

            <div className="flex flex-col items-center">
              <div
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-none text-white"
                style={{
                  textShadow: '0 0 14px rgba(56, 189, 248, 0.42)',
                }}
              >
                <AnimatedCounter value={stats.bestDay.count} active={isInView} />
              </div>
              <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#B0E2FF]">
                best day, {formatDayMonth(stats.bestDay.date)}
              </span>
            </div>

            <div className="flex flex-col items-center">
              <div
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-none text-white"
                style={{
                  textShadow: '0 0 14px rgba(56, 189, 248, 0.42)',
                }}
              >
                <AnimatedCounter value={stats.activePct} suffix="%" active={isInView} />
              </div>
              <span className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#B0E2FF]">
                of days active
              </span>
            </div>
          </motion.div>

          {/* WebGL Grainy Slow-Shimmer Mask Overlay */}
          <GrainyBlobs
            variant="text-shimmer"
            palette="electric-blue"
            interactive={false}
            style={{ mixBlendMode: 'multiply' }}
            className="z-10"
          />
        </div>
      </div>
    </section>
  );
}
