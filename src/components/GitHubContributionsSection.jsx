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

const GITHUB_MASK_URL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23fff' fill-rule='evenodd' clip-rule='evenodd' d='M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z'/%3E%3C/svg%3E")`;

function GrainyShimmerGithubLogo() {
  return (
    <div
      className="relative w-9 h-9 sm:w-11 sm:h-11 bg-gradient-to-br from-[#E6F7FF] via-[#38BDF8] to-[#0055FF]"
      style={{
        WebkitMaskImage: GITHUB_MASK_URL,
        maskImage: GITHUB_MASK_URL,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
      }}
    >
      <GrainyBlobs
        variant="text-shimmer"
        palette="electric-blue"
        interactive={false}
      />
    </div>
  );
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
        {/* Small Grainy Electric-Blue Shimmer GitHub Logo with soft outer glow */}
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
          style={{
            filter:
              'drop-shadow(0 0 14px rgba(56, 189, 248, 0.58)) drop-shadow(0 0 30px rgba(0, 85, 255, 0.52))',
          }}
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
          <div className="h-5 mt-2.5 flex items-center justify-center text-[11px] sm:text-xs font-medium text-sky-300/85">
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

        {/* Grainy Slow-Shimmering Metrics Block (Electric Blue Gradient + Glow) */}
        <div className="relative isolate bg-black overflow-hidden w-full max-w-lg px-10 py-8 flex flex-col items-center">
          {/* Primary Total Metric */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="relative z-0 flex flex-col items-center text-center"
          >
            <a
              href={`https://github.com/${GITHUB_USERNAME}`}
              target="_blank"
              rel="noopener noreferrer"
              title={`View @${GITHUB_USERNAME} on GitHub`}
              className="group inline-flex flex-col items-center cursor-pointer"
            >
              <div
                style={{
                  filter:
                    'drop-shadow(0 0 18px rgba(56, 189, 248, 0.55)) drop-shadow(0 0 40px rgba(0, 85, 255, 0.55))',
                }}
                className="transition-transform duration-200 group-hover:scale-[1.03]"
              >
                <div className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-none bg-gradient-to-b from-[#FFFFFF] via-[#B8EEFF] to-[#1D7AFC] bg-clip-text text-transparent">
                  <AnimatedCounter value={stats.total} active={isInView} />
                </div>
              </div>
              <p
                style={{
                  filter: 'drop-shadow(0 0 10px rgba(56, 189, 248, 0.35))',
                }}
                className="mt-2.5 text-xs sm:text-sm font-medium tracking-wide bg-gradient-to-b from-[#E0F4FF] via-[#7DD3FC] to-[#1D7AFC] bg-clip-text text-transparent"
              >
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
                style={{
                  filter:
                    'drop-shadow(0 0 12px rgba(56, 189, 248, 0.48)) drop-shadow(0 0 24px rgba(0, 85, 255, 0.45))',
                }}
              >
                <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-none bg-gradient-to-b from-[#FFFFFF] via-[#B8EEFF] to-[#1D7AFC] bg-clip-text text-transparent">
                  <AnimatedCounter value={stats.maxStreak} active={isInView} />
                </div>
              </div>
              <span className="mt-1.5 text-[11px] sm:text-xs font-medium bg-gradient-to-b from-[#E0F4FF] via-[#7DD3FC] to-[#1D7AFC] bg-clip-text text-transparent">
                day streak
              </span>
            </div>

            <div className="flex flex-col items-center">
              <div
                style={{
                  filter:
                    'drop-shadow(0 0 12px rgba(56, 189, 248, 0.48)) drop-shadow(0 0 24px rgba(0, 85, 255, 0.45))',
                }}
              >
                <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-none bg-gradient-to-b from-[#FFFFFF] via-[#B8EEFF] to-[#1D7AFC] bg-clip-text text-transparent">
                  <AnimatedCounter value={stats.bestDay.count} active={isInView} />
                </div>
              </div>
              <span className="mt-1.5 text-[11px] sm:text-xs font-medium bg-gradient-to-b from-[#E0F4FF] via-[#7DD3FC] to-[#1D7AFC] bg-clip-text text-transparent">
                best day, {formatDayMonth(stats.bestDay.date)}
              </span>
            </div>

            <div className="flex flex-col items-center">
              <div
                style={{
                  filter:
                    'drop-shadow(0 0 12px rgba(56, 189, 248, 0.48)) drop-shadow(0 0 24px rgba(0, 85, 255, 0.45))',
                }}
              >
                <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-none bg-gradient-to-b from-[#FFFFFF] via-[#B8EEFF] to-[#1D7AFC] bg-clip-text text-transparent">
                  <AnimatedCounter value={stats.activePct} suffix="%" active={isInView} />
                </div>
              </div>
              <span className="mt-1.5 text-[11px] sm:text-xs font-medium bg-gradient-to-b from-[#E0F4FF] via-[#7DD3FC] to-[#1D7AFC] bg-clip-text text-transparent">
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
