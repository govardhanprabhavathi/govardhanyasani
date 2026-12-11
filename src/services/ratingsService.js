const USER_VOTE_STORAGE_KEY = 'gov_portfolio_user_rating_v2';
const LOCAL_STATS_STORAGE_KEY = 'gov_portfolio_rating_stats_v2';

const EMPTY_COUNTS = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

function createEmptyStats(mode = 'local') {
  return {
    total: 0,
    sum: 0,
    average: 0,
    counts: { ...EMPTY_COUNTS },
    mode,
  };
}

function normalizeStats(raw, mode = 'local') {
  if (!raw || typeof raw !== 'object') return createEmptyStats(mode);
  const counts = {
    1: Math.max(0, Number(raw.counts?.[1]) || 0),
    2: Math.max(0, Number(raw.counts?.[2]) || 0),
    3: Math.max(0, Number(raw.counts?.[3]) || 0),
    4: Math.max(0, Number(raw.counts?.[4]) || 0),
    5: Math.max(0, Number(raw.counts?.[5]) || 0),
  };
  const totalFromStars = counts[1] + counts[2] + counts[3] + counts[4] + counts[5];
  const total = totalFromStars > 0 ? totalFromStars : Math.max(0, Number(raw.total) || 0);
  const sumFromStars =
    counts[1] * 1 + counts[2] * 2 + counts[3] * 3 + counts[4] * 4 + counts[5] * 5;
  const sum = totalFromStars > 0 ? sumFromStars : Math.max(0, Number(raw.sum) || 0);
  const average = total > 0 ? Number((sum / total).toFixed(2)) : 0;

  return {
    total,
    sum,
    average,
    counts,
    mode: raw.mode || mode,
  };
}

export function getSavedVisitorRating() {
  try {
    localStorage.removeItem('gov_portfolio_user_rating_v1');
    localStorage.removeItem('gov_portfolio_rating_stats_v1');
    const val = Number(localStorage.getItem(USER_VOTE_STORAGE_KEY));
    return Number.isInteger(val) && val >= 1 && val <= 5 ? val : null;
  } catch {
    return null;
  }
}

function saveVisitorRating(rating) {
  try {
    localStorage.setItem(USER_VOTE_STORAGE_KEY, String(rating));
  } catch {
    // ignore storage quota errors
  }
}

function readLocalStats() {
  try {
    const raw = localStorage.getItem(LOCAL_STATS_STORAGE_KEY);
    return raw ? normalizeStats(JSON.parse(raw), 'local') : createEmptyStats('local');
  } catch {
    return createEmptyStats('local');
  }
}

function writeLocalStats(stats) {
  try {
    localStorage.setItem(LOCAL_STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage quota errors
  }
}

function applyRatingLocally(stats, rating, previousRating) {
  const next = normalizeStats(stats, stats?.mode || 'local');
  const counts = { ...next.counts };

  if (previousRating && counts[previousRating] > 0) {
    if (previousRating === rating) return next;
    counts[previousRating] -= 1;
    counts[rating] += 1;
  } else {
    counts[rating] += 1;
  }

  return normalizeStats({ counts, mode: next.mode }, next.mode);
}

export async function fetchPortfolioRatings() {
  let userRating = getSavedVisitorRating();
  const cachedLocal = readLocalStats();

  try {
    const res = await fetch('/api/ratings', { method: 'GET', headers: { Accept: 'application/json' } });
    if (res.ok) {
      const data = await res.json();
      if (data?.configured) {
        const synced = normalizeStats(data, data.mode || 'remote');
        if (synced.total === 0 && userRating !== null) {
          userRating = null;
          try {
            localStorage.removeItem(USER_VOTE_STORAGE_KEY);
          } catch {
            // ignore storage errors
          }
        }
        writeLocalStats(synced);
        return { stats: synced, userRating };
      }
    }
  } catch {
    // Offline or non-API static preview falls back seamlessly to cached local storage
  }

  return { stats: cachedLocal, userRating };
}

export async function submitPortfolioRating(rating) {
  const cleanRating = Number(rating);
  if (!Number.isInteger(cleanRating) || cleanRating < 1 || cleanRating > 5) {
    throw new Error('Rating must be between 1 and 5.');
  }

  const previousRating = getSavedVisitorRating();
  saveVisitorRating(cleanRating);

  // Optimistically compute local stats first
  const localUpdated = applyRatingLocally(readLocalStats(), cleanRating, previousRating);
  writeLocalStats(localUpdated);

  try {
    const res = await fetch('/api/ratings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ rating: cleanRating, previousRating }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.configured) {
        const remoteStats = normalizeStats(data, data.mode || 'remote');
        writeLocalStats(remoteStats);
        return { stats: remoteStats, userRating: cleanRating };
      }
    }
  } catch {
    // Fallback already saved locally
  }

  return { stats: localUpdated, userRating: cleanRating };
}
