import React, { useState, useEffect } from 'react';
import Preloader from './components/Preloader';
import Hero from './components/Hero';
import StatementSection from './components/StatementSection';
import PortalTransition from './components/PortalTransition';
import AudioSynthesizerSection from './components/AudioSynthesizerSection';
import FloatingHeaderName from './components/FloatingHeaderName';
import RollingTicker from './components/RollingTicker';
import VoiceChatWidget from './components/VoiceChatWidget';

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

        {/* 4. Audio Workstation (Clean card stack up over the white section with no blur) */}
        <section className="relative z-30 w-full min-h-screen bg-black flex flex-col items-center justify-center py-16 sm:py-24">
          <AudioSynthesizerSection />
        </section>
      </main>

      {/* Floating Voice & Chat AI Agent (Friday) */}
      <VoiceChatWidget isRevealed={isHeroRevealed} />
    </div>
  );
}
