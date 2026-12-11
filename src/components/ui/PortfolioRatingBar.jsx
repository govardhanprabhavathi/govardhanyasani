import React, { useEffect, useId, useState } from 'react';
import { motion } from 'framer-motion';
import {
  fetchPortfolioRatings,
  submitPortfolioRating,
} from '../../services/ratingsService';

const RATING_LABELS = {
  1: 'Needs work',
  2: 'Okay',
  3: 'Good',
  4: 'Great!',
  5: 'Loved it!',
};

const STAR_OUTLINE_PATH =
  'M24.00 4.00 L29.53 16.90 L43.50 18.17 L32.94 27.40 L36.05 41.08 L24.00 33.90 L11.95 41.08 L15.06 27.40 L4.50 18.17 L18.47 16.90 Z';

function Realistic3DStar({ isLit, uid }) {
  const bodyGradId = isLit ? `${uid}-gold-body` : `${uid}-silver-body`;
  const strokeColor = isLit ? '#B45309' : '#CBD5E1';

  return (
    <svg
      viewBox="0 0 48 48"
      className={`w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 overflow-visible transition-all duration-200 ${
        isLit
          ? 'drop-shadow-[0_6px_12px_rgba(180,83,9,0.28)]'
          : 'drop-shadow-[0_2px_6px_rgba(15,23,42,0.08)]'
      }`}
      aria-hidden="true"
    >
      {/* Sculpted outer 3D metallic star base */}
      <path
        d={STAR_OUTLINE_PATH}
        fill={`url(#${bodyGradId})`}
        stroke={strokeColor}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />

      {/* Left/Top studio key-light bevel facets */}
      <path
        d="M24 24.5 L18.47 16.90 L24 4.00 Z M24 24.5 L4.50 18.17 L18.47 16.90 Z M24 24.5 L29.53 16.90 L43.50 18.17 Z M24 24.5 L11.95 41.08 L15.06 27.40 Z"
        fill={isLit ? 'rgba(255, 252, 235, 0.44)' : 'rgba(255, 255, 255, 0.72)'}
      />

      {/* Mid-angle side facets */}
      <path
        d="M24 24.5 L24 4.00 L29.53 16.90 Z M24 24.5 L15.06 27.40 L4.50 18.17 Z"
        fill={isLit ? 'rgba(253, 224, 71, 0.16)' : 'rgba(241, 245, 249, 0.25)'}
      />

      {/* Deep bottom/right sculpted shadow facets */}
      <path
        d="M24 24.5 L43.50 18.17 L32.94 27.40 Z M24 24.5 L32.94 27.40 L36.05 41.08 Z M24 24.5 L36.05 41.08 L24 33.90 Z M24 24.5 L24 33.90 L11.95 41.08 Z"
        fill={isLit ? 'rgba(120, 53, 15, 0.28)' : 'rgba(100, 116, 139, 0.20)'}
      />

      {/* Glossy specular bevel highlight along upper ridges */}
      <path
        d="M6.2 18.3 L18.9 17.1 L24 5.5 L29.1 17.1"
        fill="none"
        stroke={isLit ? 'rgba(255, 255, 255, 0.78)' : 'rgba(255, 255, 255, 0.90)'}
        strokeWidth="1.0"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PortfolioRatingBar() {
  const uid = useId().replace(/:/g, '');
  const [stats, setStats] = useState({ total: 0, average: 0, counts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } });
  const [userRating, setUserRating] = useState(null);
  const [hoveredStar, setHoveredStar] = useState(null);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    const syncRatings = () => {
      fetchPortfolioRatings().then(({ stats: loadedStats, userRating: savedVote }) => {
        if (!mounted) return;
        if (loadedStats) setStats(loadedStats);
        setUserRating(savedVote ?? null);
      });
    };

    syncRatings();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncRatings();
      }
    };
    window.addEventListener('focus', syncRatings);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      mounted = false;
      window.removeEventListener('focus', syncRatings);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  const handleSelectStar = async (star) => {
    if (isSaving) return;
    setIsSaving(true);
    setUserRating(star);
    setJustSubmitted(true);

    try {
      const result = await submitPortfolioRating(star);
      if (result?.stats) setStats(result.stats);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (!justSubmitted) return;
    const t = setTimeout(() => setJustSubmitted(false), 2600);
    return () => clearTimeout(t);
  }, [justSubmitted]);

  const activeStar = hoveredStar ?? userRating ?? 0;
  const topLabel = hoveredStar
    ? `${hoveredStar}/5 — ${RATING_LABELS[hoveredStar]}`
    : justSubmitted
    ? `Thanks for the ${userRating}/5!`
    : userRating
    ? `You rated ${userRating}/5`
    : 'Rate my portfolio';

  return (
    <div
      className="mt-9 sm:mt-12 md:mt-14 flex flex-col items-center gap-2.5 select-none"
      data-testid="portfolio-rating-bar"
    >
      {/* Shared SVG gradient definitions for realistic 3D gold & silver finishes */}
      <svg aria-hidden="true" className="w-0 h-0 absolute overflow-hidden">
        <defs>
          <linearGradient id={`${uid}-gold-body`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#FFF7CC" />
            <stop offset="28%" stopColor="#FCD34D" />
            <stop offset="65%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id={`${uid}-silver-body`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#F1F5F9" />
            <stop offset="72%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
      </svg>

      {/* Small label cleanly positioned above the stars */}
      <span
        aria-live="polite"
        className={`text-[11px] sm:text-xs font-medium tracking-wide transition-colors duration-200 ${
          hoveredStar || justSubmitted ? 'text-black' : 'text-zinc-500'
        }`}
      >
        {topLabel}
      </span>

      {/* Big uncapsuled 3D sculpted 5-Star Row */}
      <div
        role="radiogroup"
        aria-label="Rate Govardhan's portfolio out of 5 stars"
        className="flex items-center justify-center gap-2 sm:gap-3.5"
        onMouseLeave={() => setHoveredStar(null)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const isLit = star <= activeStar;
          const isFocusedTarget = hoveredStar === star;
          const isSelected = userRating === star;

          return (
            <motion.button
              key={star}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`Rate ${star} out of 5 stars`}
              title={`${star} ${star === 1 ? 'Star' : 'Stars'} — ${RATING_LABELS[star]}`}
              disabled={isSaving}
              onMouseEnter={() => setHoveredStar(star)}
              onFocus={() => setHoveredStar(star)}
              onBlur={() => setHoveredStar(null)}
              onClick={() => handleSelectStar(star)}
              whileHover={{ scale: 1.16, y: -3 }}
              whileTap={{ scale: 0.88 }}
              animate={
                justSubmitted && star <= (userRating || 0)
                  ? { scale: [1, 1.22, 1], rotate: [0, -5, 0] }
                  : { scale: isFocusedTarget ? 1.14 : 1 }
              }
              transition={{ type: 'spring', stiffness: 420, damping: 20, delay: justSubmitted ? star * 0.035 : 0 }}
              className="p-0.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0055FF]/40 cursor-pointer disabled:opacity-70"
            >
              <Realistic3DStar isLit={isLit} uid={uid} />
            </motion.button>
          );
        })}
      </div>

      {/* Subtle plain aggregate caption underneath when ratings exist */}
      {stats.total > 0 && (
        <span className="text-[11px] font-mono text-zinc-400">
          {stats.average.toFixed(1)} avg · {stats.total} {stats.total === 1 ? 'rating' : 'ratings'}
        </span>
      )}
    </div>
  );
}
