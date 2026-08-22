import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import HeroMob from '../Hero_Mob.png';
import HeroDeskW from '../Hero_Desk_W.png';
import HeroDeskUW from '../Hero_Desk_UW.png';

/**
 * Editorial Monochrome Hero Section
 * 
 * - Pure continuous document scroll (No sticky sliding overlay)
 * - Responsive Background Photography (Mob, Wide Desktop, Ultrawide)
 * - Fixed Stationary 1-Unit Double Grid Lines (Slowly fades out as scroll starts)
 */
export default function Hero({ isRevealed }) {
  const { scrollY } = useScroll();

  // Grid lines fade out smoothly on scroll start (0px -> 220px)
  const gridOpacity = useTransform(scrollY, [0, 220], [1, 0]);

  // Background image slight fade on scroll
  const bgOpacity = useTransform(scrollY, [0, 450], [1, 0.3]);

  return (
    <section className="relative w-full h-screen h-[100dvh] overflow-hidden bg-black select-none font-inter text-white flex items-center justify-center">
      
      {/* 1. Responsive Background Photography */}
      <motion.div 
        style={{ opacity: bgOpacity }}
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <picture className="w-full h-full">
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
            className="w-full h-full object-cover object-center pointer-events-none"
            loading="eager"
            decoding="async"
          />
        </picture>
      </motion.div>

      {/* 2. Fine Film Grain Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.035] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
        }}
      />

      {/* 
        3. STATIONARY DOUBLE GRID LINES
        Fixed in place at center, slowly and smoothly fades out on scroll (0px -> 220px)
      */}
      <div 
        className={`absolute inset-0 flex items-center justify-center pointer-events-none z-10 ${
          isRevealed ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          transition: 'opacity 1200ms ease-out 150ms'
        }}
      >
        <motion.div 
          style={{ opacity: gridOpacity }}
          className="relative inline-flex items-center justify-center px-4 py-2 sm:px-6 sm:py-3 will-change-[opacity]"
        >
          {/* Template strictly locked to identical text boundaries & metrics */}
          <span 
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-transparent leading-none inline-block select-none opacity-0 whitespace-nowrap pointer-events-none"
            style={{
              letterSpacing: '-0.025em',
              fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',
            }}
            aria-hidden="true"
          >
            Govardhan
          </span>

          {/* Left Double Vertical Line (0px & -3px) */}
          <div className="absolute top-[-100vh] bottom-[-100vh] left-0 w-[1px] bg-white/20" />
          <div className="absolute top-[-100vh] bottom-[-100vh] -left-[3px] w-[1px] bg-white/20" />

          {/* Right Double Vertical Line (0px & +3px) */}
          <div className="absolute top-[-100vh] bottom-[-100vh] right-0 w-[1px] bg-white/20" />
          <div className="absolute top-[-100vh] bottom-[-100vh] -right-[3px] w-[1px] bg-white/20" />

          {/* Top Double Horizontal Line (0px & -3px) */}
          <div className="absolute top-0 -left-[100vw] -right-[100vw] h-[1px] bg-white/20" />
          <div className="absolute -top-[3px] -left-[100vw] -right-[100vw] h-[1px] bg-white/20" />

          {/* Bottom Double Horizontal Line (0px & +3px) */}
          <div className="absolute bottom-0 -left-[100vw] -right-[100vw] h-[1px] bg-white/20" />
          <div className="absolute -bottom-[3px] -left-[100vw] -right-[100vw] h-[1px] bg-white/20" />
        </motion.div>
      </div>

      {/* 
        4. RESPONSIVE FLOWING BLACK GRADIENT
      */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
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
        5. White Dissolve Overlay:
        Fades out smoothly after preloader zoom-in
      */}
      <div
        className={`absolute inset-0 bg-white pointer-events-none transition-opacity duration-1000 ease-out z-40 ${
          isRevealed ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          transitionDuration: '1400ms',
          transitionTimingFunction: 'cubic-bezier(0.25, 1, 0.5, 1)',
        }}
      />
    </section>
  );
}
