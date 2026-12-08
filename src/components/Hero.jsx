import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import HeroMob from '../Hero_Mob.png';
import HeroDeskW from '../Hero_Desk_W.png';
import HeroDeskUW from '../Hero_Desk_UW.png';

/**
 * Editorial Monochrome Hero Section
 * 
 * - Pure continuous document scroll (No sticky sliding overlay)
 * - Responsive Background Photography (Mob, Wide Desktop, Ultrawide)
 * - Slows/pauses ambient CSS waves automatically when scrolled offscreen
 */
export default function Hero({ isRevealed }) {
  const sectionRef = useRef(null);
  const [isInView, setIsInView] = useState(true);
  const { scrollY } = useScroll();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Background image slight fade on scroll
  const bgOpacity = useTransform(scrollY, [0, 450], [1, 0.3]);

  return (
    <section
      ref={sectionRef}
      className={`relative w-full h-screen h-[100dvh] overflow-hidden bg-black select-none font-inter text-white flex items-center justify-center ${
        isInView ? '' : 'hero-offscreen'
      }`}
    >
      
      {/* 1. Responsive Background Photography with Dedicated GPU Layer */}
      <motion.div 
        style={{ 
          opacity: bgOpacity,
          transform: 'translate3d(0, 0, 0)',
          backfaceVisibility: 'hidden',
          willChange: 'opacity',
        }}
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <picture className="w-full h-full block">
          <source
            media="(min-width: 1921px), (min-aspect-ratio: 21/9)"
            srcSet={HeroDeskUW}
          />
          <source
            media="(min-width: 768px)"
            srcSet={HeroDeskW}
          />
          <img
            src={HeroMob}
            alt="Govardhan Yasani Portrait"
            className="w-full h-full object-cover object-center pointer-events-none select-none block"
            loading="eager"
            decoding="async"
            fetchPriority="high"
            style={{
              transform: 'translate3d(0, 0, 0)',
              backfaceVisibility: 'hidden',
            }}
          />
        </picture>
      </motion.div>

      {/* 
        2. RESPONSIVE FLOWING BLACK GRADIENT
      */}
      <div 
        className="absolute inset-0 pointer-events-none overflow-hidden z-10"
        style={{ transform: 'translate3d(0, 0, 0)', backfaceVisibility: 'hidden' }}
      >
        <div 
          className="absolute bottom-0 left-0 right-0 h-36 md:h-32 pointer-events-none"
          style={{
            background: 'linear-gradient(to top, #000000 0%, rgba(0,0,0,0.88) 26%, rgba(0,0,0,0.48) 60%, rgba(0,0,0,0.14) 84%, transparent 100%)'
          }}
        />
        <div className="black-orb black-orb-1" />
        <div className="black-orb black-orb-2" />
        <div className="black-orb black-orb-3" />
        <div className="black-orb black-orb-4" />
        <div className="black-orb black-orb-5" />
        <div className="black-orb black-orb-6" />
      </div>
    </section>
  );
}
