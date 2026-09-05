import React, { useState, useEffect, Suspense, lazy } from 'react';
import Preloader from './components/Preloader';
import Hero from './components/Hero';
import StatementSection from './components/StatementSection';
import AudioSynthesizerSection from './components/AudioSynthesizerSection';
import ProjectsBentoSection from './components/ProjectsBentoSection';
import FloatingHeaderName from './components/FloatingHeaderName';
import RollingTicker from './components/RollingTicker';
import VoiceChatWidget from './components/VoiceChatWidget';
import SkillsCapsulesSection from './components/SkillsCapsulesSection';
import GlyphScrollRevealSection from './components/GlyphScrollRevealSection';
import ContactSection from './components/ContactSection';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

const loadProjectRoom3D = () => import('./components/ProjectRoom3D/ProjectRoom3D');
const ProjectRoom3D = lazy(loadProjectRoom3D);

// Immediately prefetch 3D Room chunk in background idle time
if (typeof window !== 'undefined') {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => { loadProjectRoom3D(); });
  } else {
    setTimeout(() => { loadProjectRoom3D(); }, 100);
  }
}

export default function App() {
  const [preloaderKey, setPreloaderKey] = useState(0);
  const [isPreloaderActive, setIsPreloaderActive] = useState(true);
  const [isHeroRevealed, setIsHeroRevealed] = useState(false);

  const handleStartReveal = () => {
    setIsHeroRevealed(true);
  };

  const handlePreloaderComplete = () => {
    setIsPreloaderActive(false);
    setIsHeroRevealed(true);
  };

  const handleReplayAnimation = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIsHeroRevealed(false);
    setIsPreloaderActive(true);
    setPreloaderKey(prev => prev + 1);
  };

  // Keyboard shortcut 'R' to replay intro
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'r' || e.key === 'R') {
        handleReplayAnimation();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="relative w-full min-h-screen bg-black selection:bg-white selection:text-black font-inter text-white">
      {/* Launch Preloader */}
      {isPreloaderActive && (
        <Preloader
          key={preloaderKey}
          onStartReveal={handleStartReveal}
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
        <Suspense fallback={<div className="w-full h-screen bg-black" />}>
          <ProjectRoom3D />
        </Suspense>

        {/* 5. Bento Grid Projects & Contact Showcase */}
        <div className="cv-auto">
          <ProjectsBentoSection />
        </div>

        {/* 6. Technical Stack & Skills Capsules (Powering the Build) */}
        <div className="cv-auto">
          <SkillsCapsulesSection />
        </div>

        {/* 7. Vision & Concept: Glyph Scroll Reveal Section */}
        <div className="cv-auto">
          <GlyphScrollRevealSection />
        </div>

        {/* 8. Black Background Contact & Footer Section */}
        <div className="cv-auto">
          <ContactSection />
        </div>
      </main>

      {/* Floating Voice & Chat AI Agent (Friday) */}
      <VoiceChatWidget isRevealed={isHeroRevealed} />

      {/* Vercel Web Analytics & Speed Insights */}
      <Analytics />
      <SpeedInsights />
    </div>
  );
}
