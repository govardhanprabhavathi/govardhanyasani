import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import HeroMob from '../Hero_Mob.png';
import HeroDeskW from '../Hero_Desk_W.png';
import HeroDeskUW from '../Hero_Desk_UW.png';
import RollingTicker from './RollingTicker';

/**
 * Editorial Monochrome Hero Section
 * 
 * - Pure continuous document scroll (No sticky sliding overlay)
 * - Responsive Background Photography (Mob, Wide Desktop, Ultrawide)
 * - Fixed Stationary 1-Unit Double Grid Lines (Slowly fades out as scroll starts)
 * - Top Rolling Blue Container with White Marquee Text
 */
export default function Hero({ isRevealed }) {
  const { scrollY } = useScroll();

  // Grid lines fade out smoothly on scroll start (0px -> 220px)
  const gridOpacity = useTransform(scrollY, [0, 220], [1, 0]);

  // Background image slight fade on scroll
  const bgOpacity = useTransform(scrollY, [0, 450], [1, 0.3]);

  return (
    <section className="relative w-full h-screen h-[100dvh] overflow-hidden bg-black select-none font-inter text-white flex items-center justify-center">
      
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
          className="absolute bottom-0 left-0 right-0 h-24 md:h-20 pointer-events-none"
          style={{
            background: 'linear-gradient(to top, #000000 0%, rgba(0,0,0,0.65) 40%, transparent 100%)'
          }}
        />
        <div className="black-orb black-orb-1" />
        <div className="black-orb black-orb-2" />
        <div className="black-orb black-orb-3" />
        <div className="black-orb black-orb-4" />
        <div className="black-orb black-orb-5" />
        <div className="black-orb black-orb-6" />
      </div>

      {/* 
        3. White Dissolve Overlay:
        Fades out smoothly after preloader zoom-in
      */}
      <div
        className={`absolute inset-0 bg-white pointer-events-none transition-opacity duration-1000 ease-out z-40 ${
          isRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{
          transitionDuration: '1400ms',
          transitionTimingFunction: 'cubic-bezier(0.25, 1, 0.5, 1)',
          visibility: isRevealed ? 'hidden' : 'visible',
          transitionProperty: 'opacity, visibility',
        }}
      />
    </section>
  );
}
