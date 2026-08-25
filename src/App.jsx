import React, { useState, useEffect, Suspense, lazy } from 'react';
import Preloader from './components/Preloader';
import Hero from './components/Hero';
import StatementSection from './components/StatementSection';
import PortalTransition from './components/PortalTransition';
import AudioSynthesizerSection from './components/AudioSynthesizerSection';
import ProjectsBentoSection from './components/ProjectsBentoSection';
import FloatingHeaderName from './components/FloatingHeaderName';
import RollingTicker from './components/RollingTicker';
import VoiceChatWidget from './components/VoiceChatWidget';
import SkillsCapsulesSection from './components/SkillsCapsulesSection';

const ProjectRoom3D = lazy(() => import('./components/ProjectRoom3D/ProjectRoom3D'));

export default function App() {
  const [preloaderKey, setPreloaderKey] = useState(0);
  const [isPreloaderActive, setIsPreloaderActive] = useState(true);
  const [isHeroRevealed, setIsHeroRevealed] = useState(false);

  const handlePreloaderComplete = () => {
    setIsPreloaderActive(false);
    requestAnimationFrame(() => {
      setIsHeroRevealed(true);
    });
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
        <Preloader key={preloaderKey} onComplete={handlePreloaderComplete} />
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

      {/* Main Content Sections */}
      <main className="w-full">
        {/* 1. Hero Section (Locked) */}
        <Hero isRevealed={isHeroRevealed} />

        {/* 2. Statement Section (Locked) */}
        <StatementSection />

        {/* 3. Rising White Circle Portal Transition */}
        <PortalTransition />

        {/* 4. Interactive 3D Project Room: Built So Far */}
        <Suspense fallback={<div className="w-full h-screen bg-black" />}>
          <ProjectRoom3D />
        </Suspense>

        {/* 5. Technical Stack & Skills Capsules (Powering the Build) */}
        <SkillsCapsulesSection />

        {/* 6. Audio Workstation (My Vibe / Music Console Section) */}
        <section className="relative z-30 w-full bg-black flex flex-col items-center justify-center pt-16 sm:pt-24 pb-8 sm:pb-12">
          <AudioSynthesizerSection />
        </section>

        {/* 7. Continued Bento Grid Section (AirCanvas, VisionGlobe, AirMouse, Want to see more, Graphic Designer, Digital Resume) */}
        <ProjectsBentoSection />
      </main>

      {/* Floating Voice & Chat AI Agent (Friday) */}
      <VoiceChatWidget isRevealed={isHeroRevealed} />
    </div>
  );
}
