import React, { useRef, useEffect, useState } from 'react';
import { useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Copy, Check } from 'lucide-react';
import { FLOATING_MONOCHROME_ICONS } from '../ui/MonochromeTechIcons';
import { GOVARDHAN_PROFILE } from '../../data/govardhanProfile';
import PortfolioRatingBar from '../ui/PortfolioRatingBar';

const HEADLINE_TEXT = 'The Next Idea Could Start Here';
const CHARS = HEADLINE_TEXT.split('');

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function buildUPath(sideY, valleyY) {
  const shoulderY = sideY + 14;
  return `M -240 ${sideY.toFixed(1)} L 0 ${sideY.toFixed(1)} C 190 ${shoulderY.toFixed(1)}, 320 ${valleyY.toFixed(1)}, 720 ${valleyY.toFixed(1)} C 1120 ${valleyY.toFixed(1)}, 1250 ${shoulderY.toFixed(1)}, 1440 ${sideY.toFixed(1)} L 1680 ${sideY.toFixed(1)} L 1680 680 L -240 680 Z`;
}

export default function NextIdeaSection({
  showBlueAsciiMode = true,
  onToggleBlueAsciiMode,
}) {
  const sectionRef = useRef(null);
  const lineRef = useRef(null);
  const charRefs = useRef([]);
  const nextElementRef = useRef(null);
  const iconRefs = useRef([]);
  const blueWaveWrapRef = useRef(null);
  const blueAuraPathRef = useRef(null);
  const blueMainPathRef = useRef(null);
  const blueDeepPathRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const email = GOVARDHAN_PROFILE.personal.email;
  const githubUrl = GOVARDHAN_PROFILE.personal.links.github;
  const linkedinUrl = GOVARDHAN_PROFILE.personal.links.linkedin;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.75', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const total = CHARS.length;

    const applyProgress = (rawP) => {
      const p = reducedMotion ? 1 : clamp01(rawP);

      // Phase 1 (0 -> 0.48): Line rolls left into center while letters pan up/down alternately
      const formP = clamp01(p / 0.48);
      const lineOffsetVw = (1 - easeOutCubic(formP)) * 32;

      if (lineRef.current) {
        lineRef.current.style.transform = `translate3d(${lineOffsetVw.toFixed(3)}vw, 0, 0)`;
      }

      for (let i = 0; i < total; i++) {
        const el = charRefs.current[i];
        if (!el) continue;

        const start = (i / total) * 0.30;
        const end = Math.min(0.48, start + 0.18);
        const charRaw = clamp01((p - start) / Math.max(0.01, end - start));
        const charEase = easeOutCubic(charRaw);

        // Alternate pan direction: even indices pan up from below, odd indices pan down from above
        const dir = i % 2 === 0 ? 1 : -1;
        const offsetPx = dir * 72 * (1 - charEase);

        el.style.transform = `translate3d(0, ${offsetPx.toFixed(2)}px, 0)`;
        el.style.opacity = Math.pow(charEase, 1.35).toFixed(3);

        // Shimmer electric blue while panning in, turning crisp black upon joining the line
        if (charEase >= 0.99) {
          el.style.color = '#000000';
          el.style.textShadow = 'none';
        } else {
          const shimmer = 0.5 + 0.5 * Math.sin(charRaw * Math.PI * 3.5 + i * 1.15);
          const blackBlend = clamp01((charEase - 0.82) / 0.17);
          const keepBlue = 1 - blackBlend;

          const r = Math.round(56 * shimmer * keepBlue);
          const g = Math.round((85 + 104 * shimmer) * keepBlue);
          const b = Math.round((255 - 7 * shimmer) * keepBlue);
          const glowAlpha = (0.42 * (0.6 + 0.4 * shimmer) * keepBlue).toFixed(3);

          el.style.color = `rgb(${r}, ${g}, ${b})`;
          el.style.textShadow = glowAlpha > 0.01 ? `0 0 14px rgba(0, 102, 255, ${glowAlpha})` : 'none';
        }
      }

      // Phase 2 (0.50 -> 0.72): Strictly after headline finishes forming, next element enters below
      if (nextElementRef.current) {
        const nextRaw = clamp01((p - 0.50) / 0.22);
        const nextEase = easeOutCubic(nextRaw);
        const nextY = (1 - nextEase) * 56;
        const nextScale = 0.96 + 0.04 * nextEase;

        nextElementRef.current.style.opacity = nextEase.toFixed(3);
        nextElementRef.current.style.transform = `translate3d(0, ${nextY.toFixed(2)}px, 0) scale(${nextScale.toFixed(4)})`;
        nextElementRef.current.style.pointerEvents = nextEase > 0.2 ? 'auto' : 'none';
      }

      // Phase 2B (0.50 -> 0.78): Staggered pop-up of pure black tool/tech logos above headline
      for (let i = 0; i < FLOATING_MONOCHROME_ICONS.length; i++) {
        const iconEl = iconRefs.current[i];
        if (!iconEl) continue;

        const item = FLOATING_MONOCHROME_ICONS[i];
        const iconStart = 0.50 + item.delay * 0.42;
        const iconRaw = clamp01((p - iconStart) / 0.12);
        const popScale = iconRaw === 0 ? 0.35 : 0.35 + 0.65 * easeOutBack(iconRaw);
        const popOpacity = clamp01(iconRaw * 1.45);
        const popY = (1 - easeOutCubic(iconRaw)) * 18;

        iconEl.style.opacity = popOpacity.toFixed(3);
        iconEl.style.transform = `translate3d(0, ${popY.toFixed(2)}px, 0) scale(${popScale.toFixed(4)}) rotate(${item.rotate}deg)`;
      }

      // Phase 3 (0.70 -> 0.98): Electric blue U-shape rises smoothly from the bottom sides when toggle is ON
      if (blueWaveWrapRef.current) {
        if (!showBlueAsciiMode) {
          blueWaveWrapRef.current.style.opacity = '0';
        } else {
          const uRaw = clamp01((p - 0.70) / 0.28);
          const uEase = easeOutCubic(uRaw);
          const sideY = 560 - uEase * 500;   // rises smoothly to 60 on left & right sides
          const valleyY = 580 - uEase * 225; // smoothly settles around 355 in center, leaving generous room for dense gradual black fade

          blueWaveWrapRef.current.style.opacity = clamp01(uRaw * 2.2).toFixed(3);
          if (blueAuraPathRef.current) {
            blueAuraPathRef.current.setAttribute('d', buildUPath(sideY - 28, valleyY - 24));
          }
          if (blueMainPathRef.current) {
            blueMainPathRef.current.setAttribute('d', buildUPath(sideY, valleyY));
          }
          if (blueDeepPathRef.current) {
            blueDeepPathRef.current.setAttribute('d', buildUPath(sideY + 75, valleyY + 55));
          }
        }
      }
    };

    applyProgress(smoothProgress.get());
    return smoothProgress.on('change', applyProgress);
  }, [smoothProgress, showBlueAsciiMode]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      ref={sectionRef}
      id="next-idea"
      className={`relative w-full ${showBlueAsciiMode ? 'h-[245vh]' : 'h-[155vh]'} bg-white text-black font-inter select-none -mt-1 sm:-mt-2 z-20`}
    >
      <div className="sticky top-0 w-full h-screen h-[100dvh] flex flex-col items-center justify-center overflow-hidden px-2 sm:px-4 pt-16 sm:pt-20 md:pt-24">
        {/* Pure Monochrome Black Tool/Tech Logos Popping Across White Space (No Backgrounds) */}
        <div className="absolute inset-0 pointer-events-none z-0">
          {FLOATING_MONOCHROME_ICONS.map(
            ({ id, label, Icon, posClass, sizeClass, floatDuration }, idx) => (
              <div key={id} className={`absolute ${posClass} pointer-events-auto`}>
                <div
                  ref={(el) => {
                    iconRefs.current[idx] = el;
                  }}
                  style={{ opacity: 0 }}
                  className="will-change-transform"
                >
                  <div
                    title={label}
                    style={{ animationDuration: floatDuration, animationDelay: `${idx * 0.25}s` }}
                    className="animate-icon-float text-black/85 hover:text-black flex items-center justify-center transition-all duration-200 hover:scale-110 cursor-default"
                  >
                    <Icon className={sizeClass} />
                  </div>
                </div>
              </div>
            )
          )}
        </div>

        {/* Stage 1: Rolling Headline with Alternating Vertical Letter Pans (no clipping box) */}
        <div className="relative z-10 w-full flex items-center justify-center overflow-visible py-4 sm:py-6">
          <h2
            ref={lineRef}
            className="font-extrabold text-black whitespace-nowrap will-change-transform flex items-baseline justify-center text-[clamp(1.42rem,5.7vw,5.85rem)] leading-[1.12]"
            style={{ letterSpacing: '-0.04em' }}
          >
            {CHARS.map((char, idx) =>
              char === ' ' ? (
                <span key={`space-${idx}`} className="inline-block w-[0.22em]">
                  &nbsp;
                </span>
              ) : (
                <span
                  key={`char-${idx}`}
                  ref={(el) => {
                    charRefs.current[idx] = el;
                  }}
                  className="inline-block will-change-transform"
                  style={{ opacity: 0 }}
                >
                  {char}
                </span>
              )
            )}
          </h2>
        </div>

        {/* Stage 2: Next Element (Enters strictly after headline finishes forming) */}
        <div
          ref={nextElementRef}
          className="relative z-10 mt-6 sm:mt-9 w-full max-w-2xl px-4 flex flex-col items-center text-center will-change-transform"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <p className="text-sm sm:text-base md:text-lg text-zinc-600 font-medium max-w-md mb-5 sm:mb-6">
            Open to building ambitious AI products, interactive web experiences, and full-stack systems.
          </p>

          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-black hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold transition cursor-pointer shadow-sm"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-white" />}
              <span>{copied ? 'Email Copied' : email}</span>
            </button>

            <div className="flex items-center justify-center gap-2.5 sm:gap-3">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full bg-zinc-100 hover:bg-zinc-200 border border-black/10 text-black text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                <span>GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full bg-[#0077B5] hover:bg-[#00669c] text-white text-xs sm:text-sm font-semibold transition cursor-pointer shadow-sm"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              {/* Small Toggle Pill Beside LinkedIn: ON = Blue Rise & ASCII Art, OFF = Alternate Section */}
              <button
                type="button"
                role="switch"
                aria-checked={showBlueAsciiMode}
                aria-label={showBlueAsciiMode ? 'Switch next section to alternate view' : 'Switch next section to blue rise and ASCII art view'}
                title={showBlueAsciiMode ? 'Blue Rise & ASCII Art: ON' : 'Blue Rise & ASCII Art: OFF'}
                onClick={onToggleBlueAsciiMode}
                className={`relative inline-flex items-center shrink-0 w-12 h-[34px] sm:w-14 sm:h-[40px] rounded-full p-1 transition-colors duration-300 cursor-pointer border ${
                  showBlueAsciiMode
                    ? 'bg-[#0055FF] border-[#0055FF] shadow-[0_4px_14px_rgba(0,85,255,0.32)]'
                    : 'bg-zinc-200 border-black/10 hover:bg-zinc-300'
                }`}
              >
                <span
                  className={`inline-block w-[24px] h-[24px] sm:w-[30px] sm:h-[30px] rounded-full bg-white shadow-sm transition-transform duration-300 ease-out ${
                    showBlueAsciiMode ? 'translate-x-[14px] sm:translate-x-[16px]' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Interactive 5-Star Portfolio Rating positioned cleanly in the gap below links */}
            <PortfolioRatingBar />
          </div>
        </div>

        {/* Phase 3: Feather-Soft Electric Blue U-Shape Rising from Bottom Edges & Blending into Black (Only when ON) */}
        {showBlueAsciiMode && (
          <div
            ref={blueWaveWrapRef}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[52vh] sm:h-[58vh] z-[5] overflow-hidden"
          >
          <svg
            viewBox="0 0 1440 520"
            preserveAspectRatio="none"
            className="w-full h-full block"
            aria-hidden="true"
          >
            <defs>
              <filter id="nextBlueAuraBlur" x="-30%" y="-40%" width="160%" height="180%">
                <feGaussianBlur stdDeviation="46" />
              </filter>
              <filter id="nextBlueMainBlur" x="-30%" y="-40%" width="160%" height="180%">
                <feGaussianBlur stdDeviation="30" />
              </filter>
              <filter id="nextBlueDeepBlur" x="-30%" y="-40%" width="160%" height="180%">
                <feGaussianBlur stdDeviation="34" />
              </filter>

              <linearGradient id="nextBlueAuraGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.4" />
                <stop offset="38%" stopColor="#0066FF" stopOpacity="0.55" />
                <stop offset="72%" stopColor="#00194D" stopOpacity="0.92" />
                <stop offset="88%" stopColor="#000000" stopOpacity="1" />
                <stop offset="100%" stopColor="#000000" stopOpacity="1" />
              </linearGradient>

              <linearGradient id="nextBlueMainGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#006BFF" />
                <stop offset="30%" stopColor="#0052F5" />
                <stop offset="56%" stopColor="#002278" />
                <stop offset="76%" stopColor="#00061A" />
                <stop offset="90%" stopColor="#000000" />
                <stop offset="100%" stopColor="#000000" />
              </linearGradient>

              <linearGradient id="nextBlueDeepGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#001A5C" stopOpacity="0.72" />
                <stop offset="45%" stopColor="#00061A" stopOpacity="0.96" />
                <stop offset="75%" stopColor="#000000" stopOpacity="1" />
                <stop offset="100%" stopColor="#000000" stopOpacity="1" />
              </linearGradient>
            </defs>

            <path
              ref={blueAuraPathRef}
              d={buildUPath(532, 556)}
              fill="url(#nextBlueAuraGrad)"
              filter="url(#nextBlueAuraBlur)"
            />
            <path
              ref={blueMainPathRef}
              d={buildUPath(560, 580)}
              fill="url(#nextBlueMainGrad)"
              filter="url(#nextBlueMainBlur)"
            />
            <path
              ref={blueDeepPathRef}
              d={buildUPath(635, 635)}
              fill="url(#nextBlueDeepGrad)"
              filter="url(#nextBlueDeepBlur)"
            />
          </svg>

          {/* Tall multi-stop gradual black fade so blue densifies smoothly into pure #000000 with zero horizontal seam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 sm:h-52"
            style={{
              background:
                'linear-gradient(to top, #000000 0%, #000000 24%, rgba(0, 0, 0, 0.94) 42%, rgba(0, 0, 0, 0.76) 60%, rgba(0, 0, 0, 0.42) 78%, rgba(0, 0, 0, 0.14) 90%, rgba(0, 0, 0, 0) 100%)',
            }}
          />
        </div>
        )}
      </div>
    </section>
  );
}
