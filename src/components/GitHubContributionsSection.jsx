import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import GrainyBlobs from './GrainyBlobs';

const GITHUB_USERNAME = 'govardhanprabhavathi';
const CACHE_KEY = 'gh_contrib_v1_govardhanprabhavathi';
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

// Compact verified fallback snapshot (2025-12-07 .. 2026-12-07)
const FALLBACK_START = '2025-12-07';
const FALLBACK_END = '2026-12-07';
const FALLBACK_NONZERO = [
  ['2026-04-14', 5, 3], ['2026-04-15', 3, 2], ['2026-04-17', 2, 1], ['2026-04-18', 6, 3],
  ['2026-04-19', 7, 4], ['2026-04-23', 1, 1], ['2026-04-24', 2, 1], ['2026-04-26', 6, 3],
  ['2026-04-28', 2, 1], ['2026-05-01', 3, 2], ['2026-05-06', 2, 1], ['2026-05-08', 2, 1],
  ['2026-05-14', 3, 2], ['2026-05-15', 1, 1], ['2026-05-20', 2, 1], ['2026-05-22', 9, 4],
  ['2026-05-23', 14, 4], ['2026-05-24', 5, 3], ['2026-05-25', 1, 1], ['2026-05-27', 2, 1],
  ['2026-06-10', 1, 1], ['2026-06-13', 1, 1], ['2026-06-15', 4, 2], ['2026-06-16', 8, 4],
  ['2026-06-17', 6, 3], ['2026-06-18', 3, 2], ['2026-06-21', 1, 1], ['2026-06-24', 2, 1],
  ['2026-06-28', 1, 1], ['2026-08-02', 1, 1], ['2026-08-03', 5, 3], ['2026-08-04', 4, 2],
  ['2026-08-05', 5, 3], ['2026-08-11', 2, 1], ['2026-08-14', 4, 2], ['2026-08-16', 4, 2],
  ['2026-08-27', 2, 1], ['2026-09-02', 1, 1], ['2026-09-06', 8, 4], ['2026-09-07', 2, 1],
  ['2026-10-05', 1, 1], ['2026-10-18', 1, 1], ['2026-10-19', 2, 1], ['2026-10-25', 5, 3],
  ['2026-10-26', 9, 4], ['2026-10-27', 1, 1], ['2026-10-29', 10, 4], ['2026-10-30', 14, 4],
  ['2026-10-31', 1, 1], ['2026-11-01', 7, 4], ['2026-11-03', 6, 3], ['2026-11-04', 1, 1],
  ['2026-11-06', 1, 1], ['2026-11-08', 1, 1], ['2026-11-09', 14, 4], ['2026-11-10', 2, 1],
  ['2026-11-11', 2, 1], ['2026-11-12', 3, 2], ['2026-11-13', 2, 1], ['2026-11-14', 1, 1],
  ['2026-11-23', 4, 2], ['2026-11-24', 2, 1], ['2026-11-26', 5, 3], ['2026-11-27', 5, 3],
  ['2026-11-28', 1, 1], ['2026-11-29', 23, 4], ['2026-11-30', 2, 1], ['2026-12-02', 1, 1],
  ['2026-12-06', 1, 1], ['2026-12-07', 2, 1],
];

function buildFallbackDays() {
  const map = new Map(FALLBACK_NONZERO.map(([d, count, level]) => [d, { count, level }]));
  const days = [];
  const cursor = new Date(`${FALLBACK_START}T00:00:00Z`);
  const end = new Date(`${FALLBACK_END}T00:00:00Z`);
  while (cursor <= end) {
    const iso = cursor.toISOString().slice(0, 10);
    const entry = map.get(iso);
    days.push({
      date: iso,
      count: entry ? entry.count : 0,
      level: entry ? entry.level : 0,
    });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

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

function computeStats(contributions) {
  let total = 0;
  let activeDays = 0;
  let maxStreak = 0;
  let run = 0;
  let bestDay = { count: 0, date: '' };

  for (const day of contributions) {
    total += day.count;
    if (day.count > 0) {
      activeDays += 1;
      run += 1;
      if (run > maxStreak) maxStreak = run;
    } else {
      run = 0;
    }
    if (day.count > bestDay.count) {
      bestDay = { count: day.count, date: day.date };
    }
  }

  const activePct = contributions.length
    ? Math.round((activeDays / contributions.length) * 100)
    : 0;

  return { total, maxStreak, bestDay, activePct };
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

function AnimatedCounter({ value, suffix = '', active }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active) return;
    let rafId = null;
    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [value, active]);

  return (
    <span className="tabular-nums">
      {active ? display : 0}
      {suffix}
    </span>
  );
}

const GITHUB_MASK_URL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23fff' fill-rule='evenodd' clip-rule='evenodd' d='M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z'/%3E%3C/svg%3E")`;

function GrainyShimmerGithubLogo() {
  return (
    <div
      className="relative w-9 h-9 sm:w-11 sm:h-11"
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

  const [contributions, setContributions] = useState(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (
          parsed &&
          Array.isArray(parsed.contributions) &&
          Date.now() - parsed.ts < CACHE_TTL_MS
        ) {
          return parsed.contributions;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return buildFallbackDays();
  });

  const [hoveredDay, setHoveredDay] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.contributions) || !data.contributions.length) {
          return;
        }
        setContributions(data.contributions);
        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ ts: Date.now(), contributions: data.contributions })
          );
        } catch {
          // Ignore storage quota errors
        }
      })
      .catch(() => {
        // Keep baked-in verified snapshot on offline/network errors
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const stats = useMemo(() => computeStats(contributions), [contributions]);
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
