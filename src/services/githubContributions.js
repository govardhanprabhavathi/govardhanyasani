import { useState, useEffect } from 'react';

export const GITHUB_USERNAME = 'govardhanprabhavathi';
const CACHE_KEY = 'gh_contrib_v1_govardhanprabhavathi';
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

export const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const WEEKDAY_NAMES_SUNDAY_FIRST = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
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

export function useGitHubContributions() {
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
        // Keep verified fallback snapshot when offline/unreachable
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  return contributions;
}

export function computeGitHubStats(contributions) {
  let total = 0;
  let activeDays = 0;
  let maxStreak = 0;
  let run = 0;
  let bestDay = { count: 0, date: '' };

  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0]; // Sun(0)..Sat(6)
  const monthMap = new Map();
  let bestWeek = 0;
  let currentWeek = 0;

  for (const day of contributions) {
    const dt = new Date(`${day.date}T00:00:00Z`);
    const dow = dt.getUTCDay();

    total += day.count;
    weekdayTotals[dow] += day.count;

    const ym = day.date.slice(0, 7);
    monthMap.set(ym, (monthMap.get(ym) || 0) + day.count);

    // Mon(1) starts ISO week
    if (dow === 1) {
      if (currentWeek > bestWeek) bestWeek = currentWeek;
      currentWeek = 0;
    }
    currentWeek += day.count;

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
  if (currentWeek > bestWeek) bestWeek = currentWeek;

  // Find best month
  let bestMonth = { count: 0, monthName: 'November' };
  for (const [ym, sum] of monthMap.entries()) {
    if (sum > bestMonth.count) {
      const mIdx = Number(ym.slice(5, 7)) - 1;
      bestMonth = {
        count: sum,
        monthName: MONTHS_FULL[mIdx] || 'November',
      };
    }
  }

  // Order Monday(1) .. Sunday(0) for chart M T W T F S S
  const monToSunOrder = [1, 2, 3, 4, 5, 6, 0];
  const weekdayBars = monToSunOrder.map((dow) => ({
    dow,
    short: WEEKDAY_NAMES_SUNDAY_FIRST[dow][0],
    name: WEEKDAY_NAMES_SUNDAY_FIRST[dow],
    count: weekdayTotals[dow],
    pct: total > 0 ? Math.round((weekdayTotals[dow] / total) * 100) : 0,
  }));

  const maxWeekday = weekdayBars.reduce((acc, b) => (b.count > acc.count ? b : acc), weekdayBars[0]);
  const minWeekday = weekdayBars.reduce((acc, b) => (b.count < acc.count ? b : acc), weekdayBars[0]);

  const activePct = contributions.length
    ? Math.round((activeDays / contributions.length) * 100)
    : 0;
  const avgActiveDay = activeDays > 0 ? Math.round(total / activeDays) : 0;

  return {
    total,
    maxStreak,
    bestDay,
    activePct,
    weekdayBars,
    maxWeekday,
    minWeekday,
    bestMonth,
    bestWeek,
    avgActiveDay,
  };
}
