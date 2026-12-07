import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import Preloader from './components/Preloader';
import Hero from './components/Hero';
import StatementSection from './components/StatementSection';
import AudioSynthesizerSection from './components/AudioSynthesizerSection';
import ProjectsBentoSection from './components/ProjectsBentoSection';
import FloatingHeaderName from './components/FloatingHeaderName';
import RollingTicker from './components/RollingTicker';
import VoiceChatWidget from './components/VoiceChatWidget';
import SkillsCapsulesSection from './components/SkillsCapsulesSection';
import GitHubContributionsSection from './components/GitHubContributionsSection';
import GitHubRhythmSection from './components/GitHubRhythmSection';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

const loadProjectRoom3D = () => import('./components/ProjectRoom3D/ProjectRoom3D');
const ProjectRoom3D = lazy(loadProjectRoom3D);

export default function App() {
  const [preloaderKey, setPreloaderKey] = useState(0);
  const [isPreloaderActive, setIsPreloaderActive] = useState(true);
  const [isHeroRevealed, setIsHeroRevealed] = useState(false);
  const [canMount3D, setCanMount3D] = useState(false);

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

  // Lock scrolling completely until the Preloader fades out and reveals the Hero
  useEffect(() => {
    if (isHeroRevealed) return;

    window.scrollTo(0, 0);
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    const preventScrollKeys = (e) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        e.preventDefault();
      }
    };
    const preventWheelOrTouch = (e) => e.preventDefault();

    window.addEventListener('wheel', preventWheelOrTouch, { passive: false });
    window.addEventListener('touchmove', preventWheelOrTouch, { passive: false });
    window.addEventListener('keydown', preventScrollKeys);

    return () => {
      html.style.overflow = prevHtmlOverflow || '';
      body.style.overflow = prevBodyOverflow || '';
      window.removeEventListener('wheel', preventWheelOrTouch);
      window.removeEventListener('touchmove', preventWheelOrTouch);
      window.removeEventListener('keydown', preventScrollKeys);
    };
  }, [isHeroRevealed]);

  // Defer 3D Room chunk download & WebGL initialization until after Dot's entrance wave (~3.8s) or when scrolling near #3d-room
  useEffect(() => {
    if (isPreloaderActive || !isHeroRevealed || canMount3D) return;

    let cancelled = false;
    const start3D = () => {
      if (cancelled) return;
      loadProjectRoom3D();
      setCanMount3D(true);
    };

    const timerId = setTimeout(start3D, 3400);

    const handleScroll = () => {
      if (window.scrollY > window.innerHeight * 0.6) {
        start3D();
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      cancelled = true;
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
      <FloatingHeaderName isRevealed={isHeroRevealed} />

      {/* 
        TOP SOLID ROLLING TICKER BANNER:
        Rendered at z-[10000] cleanly OVER the vertical grid lines
      */}
      <RollingTicker isRevealed={isHeroRevealed} />

      {/* Main Content Sections in New Sequential Order */}
      <main className="w-full">
        {/* 1. Hero Section */}
        <Hero isRevealed={isHeroRevealed} />

        {/* 2. Statement Section */}
        <StatementSection />

        {/* 3. Audio Workstation (My Vibe / Music Console Section) */}
        <section className="relative z-30 w-full bg-black flex flex-col items-center justify-center pt-16 sm:pt-24 pb-16 sm:pb-24">
          <AudioSynthesizerSection />
        </section>

        {/* 4. Interactive 3D Project Room: Built So Far */}
        {canMount3D ? (
          <Suspense fallback={<div className="w-full h-screen bg-black" />}>
            <ProjectRoom3D />
          </Suspense>
        ) : (
          <div className="w-full h-screen bg-black" />
        )}

        {/* 5. Bento Grid Projects & Contact Showcase (kept out of cv-auto so WebGL canvas sizes immediately) */}
        <ProjectsBentoSection />

        {/* 6. Technical Stack & Skills Capsules (Powering the Build) */}
        <div className="cv-auto">
          <SkillsCapsulesSection />
        </div>

        {/* 7. Live GitHub Contributions Activity Section */}
        <GitHubContributionsSection />

        {/* 8. GitHub Weekly Coding Rhythm Section */}
        <GitHubRhythmSection />
      </main>

      {/* Floating Voice & Chat AI Agent (Dot) */}
      <VoiceChatWidget isRevealed={isHeroRevealed} />

      {/* Vercel Web Analytics & Speed Insights */}
      <Analytics />
      <SpeedInsights />
    </div>
  );
}
