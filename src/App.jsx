import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import Preloader from './components/layout/Preloader';
import Hero from './components/sections/Hero';
import StatementSection from './components/sections/StatementSection';
import FloatingHeaderName from './components/layout/FloatingHeaderName';
import RollingTicker from './components/layout/RollingTicker';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

const loadAudioSynthesizer = () => import('./components/sections/AudioSynthesizerSection');
const loadProjectRoom3D = () => import('./components/ProjectRoom3D/ProjectRoom3D');
const loadProjectsBento = () => import('./components/sections/ProjectsBentoSection');
const loadSkillsCapsules = () => import('./components/sections/SkillsCapsulesSection');
const loadGitHubParticle = () => import('./components/sections/GitHubParticleSection');
const loadNextIdea = () => import('./components/sections/NextIdeaSection');
const loadBlueRise = () => import('./components/sections/BlueRiseSection');
const loadSilverHound = () => import('./components/sections/SilverHoundSection');
const loadVoiceChatWidget = () => import('./components/voice/VoiceChatWidget');

const AudioSynthesizerSection = lazy(loadAudioSynthesizer);
const ProjectRoom3D = lazy(loadProjectRoom3D);
const ProjectsBentoSection = lazy(loadProjectsBento);
const SkillsCapsulesSection = lazy(loadSkillsCapsules);
const GitHubParticleSection = lazy(loadGitHubParticle);
const NextIdeaSection = lazy(loadNextIdea);
const BlueRiseSection = lazy(loadBlueRise);
const SilverHoundSection = lazy(loadSilverHound);
const VoiceChatWidget = lazy(loadVoiceChatWidget);

export default function App() {
  const [preloaderKey, setPreloaderKey] = useState(0);
  const [isPreloaderActive, setIsPreloaderActive] = useState(true);
  const [isHeroRevealed, setIsHeroRevealed] = useState(false);
  const [isHeaderDocked, setIsHeaderDocked] = useState(false);
  const [canMount3D, setCanMount3D] = useState(false);
  const [showBlueAsciiMode, setShowBlueAsciiMode] = useState(true);

  const handleHeroReveal = useCallback(() => {
    setIsHeroRevealed(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setIsHeroRevealed(true);
    setIsPreloaderActive(false);
  }, []);

  const handleReplayAnimation = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIsHeroRevealed(false);
    setIsPreloaderActive(true);
    setPreloaderKey(prev => prev + 1);
  }, []);

  // Strictly restrict all scrolling before the preloader finishes fading into the Hero/home page
  useEffect(() => {
    const isLocked = isPreloaderActive || !isHeroRevealed;
    if (!isLocked) return;

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyTouchAction = body.style.touchAction;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.touchAction = 'none';

    const BLOCKED_KEYS = new Set([
      'ArrowUp',
      'ArrowDown',
      'PageUp',
      'PageDown',
      'Home',
      'End',
      ' ',
      'Spacebar',
    ]);

    const preventScroll = (e) => {
      e.preventDefault();
    };

    const preventKeyScroll = (e) => {
      if (BLOCKED_KEYS.has(e.key)) {
        e.preventDefault();
      }
    };

    const clampTop = () => {
      if (window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventKeyScroll, { passive: false });
    window.addEventListener('scroll', clampTop, { passive: true });

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.touchAction = prevBodyTouchAction;
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventKeyScroll);
      window.removeEventListener('scroll', clampTop);
    };
  }, [isPreloaderActive, isHeroRevealed]);

  // Defer below-the-fold chunks & 3D Room WebGL initialization so Preloader & Hero render instantaneously
  useEffect(() => {
    if (isPreloaderActive || !isHeroRevealed) return;

    let cancelled = false;
    const warmChunks = () => {
      if (cancelled) return;
      loadVoiceChatWidget();
      loadAudioSynthesizer();
      loadProjectsBento();
      loadSkillsCapsules();
      loadGitHubParticle();
      loadNextIdea();
      loadBlueRise();
      loadSilverHound();
    };

    const idleId =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(warmChunks, { timeout: 1400 })
        : setTimeout(warmChunks, 600);

    const start3D = () => {
      if (cancelled || canMount3D) return;
      loadProjectRoom3D();
      setCanMount3D(true);
    };

    const timerId = setTimeout(start3D, 3200);

    const handleScroll = () => {
      if (window.scrollY > window.innerHeight * 0.5) {
        start3D();
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      cancelled = true;
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      } else {
        clearTimeout(idleId);
      }
      clearTimeout(timerId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isPreloaderActive, isHeroRevealed, canMount3D]);

  // Keyboard shortcut 'R' to replay intro
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'r' || e.key === 'R') {
        handleReplayAnimation();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleReplayAnimation]);

  return (
    <div className="relative w-full min-h-screen bg-black selection:bg-white selection:text-black font-inter text-white">
      {/* Launch Preloader */}
      {isPreloaderActive && (
        <Preloader
          key={preloaderKey}
          onReveal={handleHeroReveal}
          onComplete={handlePreloaderComplete}
        />
      )}

      {/* 
        GLOBAL TOP-LAYER FLOATING HEADER NAME:
        Rendered at root with z-[9999], morphs into header and stays permanently visible across all sections
      */}
      <FloatingHeaderName isRevealed={isHeroRevealed} onDockChange={setIsHeaderDocked} />

      {/* 
        TOP SOLID ROLLING TICKER BANNER:
        Rendered at z-[10000] cleanly OVER the vertical grid lines
      */}
      <RollingTicker isRevealed={isHeroRevealed} isHeaderDocked={isHeaderDocked} />

      {/* Main Content Sections in New Sequential Order */}
      <main className="w-full">
        {/* 1. Hero Section */}
        <Hero isRevealed={isHeroRevealed} />

        {/* 2. Statement Section */}
        <StatementSection />

        {/* 3. Audio Workstation (My Vibe / Music Console Section) */}
        <section className="cv-auto relative z-30 w-full bg-black flex flex-col items-center justify-center pt-16 sm:pt-24 pb-16 sm:pb-24">
          <Suspense fallback={<div className="w-full h-[380px]" />}>
            <AudioSynthesizerSection />
          </Suspense>
        </section>

        {/* 4. Interactive 3D Project Room: Built So Far */}
        {canMount3D ? (
          <Suspense fallback={<div className="w-full h-screen bg-black" />}>
            <ProjectRoom3D />
          </Suspense>
        ) : (
          <div className="w-full h-screen bg-black" />
        )}

        {/* 5. Bento Grid Projects & Contact Showcase */}
        <div className="cv-auto">
          <Suspense fallback={<div className="w-full min-h-[700px] bg-black" />}>
            <ProjectsBentoSection />
          </Suspense>
        </div>

        {/* 6. Technical Stack & Skills Capsules (Powering the Build) */}
        <div className="cv-auto">
          <Suspense fallback={<div className="w-full min-h-[420px] bg-black" />}>
            <SkillsCapsulesSection />
          </Suspense>
        </div>

        {/* 7. Interactive Particle-Morph GitHub Logo + Wine Glass Transition */}
        <div className="cv-auto">
          <Suspense fallback={<div className="w-full min-h-[560px] bg-black" />}>
            <GitHubParticleSection />
          </Suspense>
        </div>

        {/* 8. White Section: Rolling Pan-Up/Down Headline & Next Element */}
        <Suspense fallback={<div className="w-full h-[245vh] bg-white" />}>
          <NextIdeaSection
            showBlueAsciiMode={showBlueAsciiMode}
            onToggleBlueAsciiMode={() => setShowBlueAsciiMode((prev) => !prev)}
          />
        </Suspense>

        {/* 9. Conditional Ending Section: Blue Rise + ASCII Portrait (ON) vs Silver Hound Film-Grain Portrait (OFF) */}
        {showBlueAsciiMode ? (
          <div className="relative z-30 bg-black">
            <Suspense fallback={<div className="w-full min-h-[760px] bg-black" />}>
              <BlueRiseSection />
            </Suspense>
          </div>
        ) : (
          <div className="relative z-30 bg-white">
            <Suspense fallback={<div className="w-full min-h-[700px] bg-white" />}>
              <SilverHoundSection />
            </Suspense>
          </div>
        )}
      </main>

      {/* Floating Voice & Chat AI Agent (Dot) */}
      {isHeroRevealed && (
        <Suspense fallback={null}>
          <VoiceChatWidget isRevealed={isHeroRevealed} />
        </Suspense>
      )}

      {/* Vercel Web Analytics & Speed Insights */}
      <Analytics />
      <SpeedInsights />
    </div>
  );
}
