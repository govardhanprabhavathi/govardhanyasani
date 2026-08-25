import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import whatIDoGif from '../what I do.gif';

/**
 * Circle Portal Transition:
 * 
 * 1. Upper Kinetic Rolling Typography (INTELLIGENCE / SYSTEMS / EXPERIENCES)
 * 2. Expanded Responsive GIF ("what I do.gif")
 * 3. 100% Solid Full Black Circle (●) expanding to black
 */
export default function PortalTransition() {
  const containerRef = useRef(null);

  // Extended scroll track
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Stage 1: White circle rises slowly to exact center (0% -> 8% of scroll)
  const whiteCircleY = useTransform(scrollYProgress, [0, 0.08], ['10vh', '0vh'], { clamp: true });

  // Stage 2: White vector circle expands very slowly and smoothly to fill screen in white (8% -> 36% of scroll)
  const whiteCircleScale = useTransform(
    scrollYProgress,
    [0, 0.08, 0.16, 0.26, 0.36],
    [0.11, 0.11, 0.6, 2.4, 6.5],
    { clamp: true }
  );

  // Stage 3: Rolling typography & GIF Fade-In (28% -> 44% of scroll), NEVER fades out (stays 100% solid)
  const contentOpacity = useTransform(scrollYProgress, [0.28, 0.44], [0, 1], { clamp: true });

  // Continuous Horizontal Kinetic Rolling across the entire duration (30% -> 100% of scroll)
  const rollLeftToRight = useTransform(scrollYProgress, [0.30, 1], ['-65%', '10%'], { clamp: true });
  const rollRightToLeft = useTransform(scrollYProgress, [0.30, 1], ['10%', '-65%'], { clamp: true });

  // Color constants
  const BLUE_COLOR = '#0055FF'; // Vibrant electric blue
  const BLACK_COLOR = '#000000';

  // 18 repetitions per line for an endless stream
  const count = 18;
  const intelligenceItems = Array.from({ length: count }, () => 'INTELLIGENCE');
  const systemsItems = Array.from({ length: count }, () => 'SYSTEMS');
  const experiencesItems = Array.from({ length: count }, () => 'EXPERIENCES');

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[450vh] bg-black select-none font-inter text-white -mt-[15vh] sm:-mt-[20vh]"
    >
      {/* Sticky Viewport Container */}
      <div className="sticky top-0 w-full h-screen h-[100dvh] overflow-hidden flex flex-col justify-between bg-black">
        
        {/* 
          1. RAZOR-SHARP WHITE VECTOR CIRCLE (●)
          Expands to fill the entire viewport in pure white #FFFFFF
        */}
        <motion.div
          style={{
            y: whiteCircleY,
            scale: whiteCircleScale,
            transform: 'translate3d(0, 0, 0)',
            backfaceVisibility: 'hidden',
          }}
          className="absolute inset-0 flex items-center justify-center origin-center will-change-transform pointer-events-none z-0"
        >
          <div className="w-[600px] h-[600px] flex items-center justify-center">
            <svg
              viewBox="0 0 600 600"
              className="w-full h-full"
              style={{ shapeRendering: 'geometricPrecision' }}
            >
              <circle
                cx="300"
                cy="300"
                r="298"
                fill="#FFFFFF"
              />
            </svg>
          </div>
        </motion.div>

        {/* 
          2. COMPOSITION LAYER (Upper Rolling Typography + Large Lower GIF)
          - Solid pure opacity, ZERO fade-out
          - Continuous rolling from 18% to 100%
        */}
        <motion.div
          style={{
            opacity: contentOpacity,
          }}
          className="relative z-10 w-full h-full flex flex-col justify-between pt-20 sm:pt-24 md:pt-20 pb-0 pointer-events-none will-change-transform overflow-hidden"
        >
          
          {/* ================= UPPER SECTION: 3-LINE KINETIC ROLLING TYPOGRAPHY ================= */}
          <div className="w-full flex-shrink-0 flex flex-col gap-1 sm:gap-1.5 md:gap-1 overflow-hidden pointer-events-none">
            
            {/* Small "Building" Text (Same font & styling as Govardhan Header Name) */}
            <div className="w-full flex items-center justify-center mb-0.5 sm:mb-1">
              <span
                className="text-xs sm:text-sm md:text-base font-bold tracking-tight text-black select-none leading-none inline-block"
                style={{
                  letterSpacing: '-0.025em',
                  fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif',
                  color: '#000000',
                }}
              >
                Building
              </span>
            </div>

            {/* Line 1: INTELLIGENCE (Left to Right) */}
            <motion.div
              style={{ x: rollLeftToRight }}
              className="flex items-center gap-4 sm:gap-6 md:gap-8 whitespace-nowrap will-change-transform"
            >
              {intelligenceItems.map((item, idx) => (
                <React.Fragment key={`intel-${idx}`}>
                  <span 
                    className="text-5xl sm:text-6xl md:text-5xl lg:text-6xl xl:text-7xl font-black uppercase tracking-tighter font-inter leading-[0.88] select-none text-black"
                    style={{ color: BLACK_COLOR }}
                  >
                    {item}
                  </span>
                  <span 
                    className="text-4xl sm:text-5xl md:text-4xl lg:text-5xl font-black select-none leading-[0.88]"
                    style={{ color: BLUE_COLOR }}
                  >
                    •
                  </span>
                </React.Fragment>
              ))}
            </motion.div>

            {/* Line 2: SYSTEMS (Right to Left) */}
            <motion.div
              style={{ x: rollRightToLeft }}
              className="flex items-center gap-4 sm:gap-6 md:gap-8 whitespace-nowrap will-change-transform"
            >
              {systemsItems.map((item, idx) => (
                <React.Fragment key={`sys-${idx}`}>
                  <span 
                    className="text-5xl sm:text-6xl md:text-5xl lg:text-6xl xl:text-7xl font-black uppercase tracking-tighter font-inter leading-[0.88] select-none"
                    style={{ color: BLUE_COLOR }}
                  >
                    {item}
                  </span>
                  <span 
                    className="text-4xl sm:text-5xl md:text-4xl lg:text-5xl font-black select-none text-black leading-[0.88]"
                    style={{ color: BLACK_COLOR }}
                  >
                    •
                  </span>
                </React.Fragment>
              ))}
            </motion.div>

            {/* Line 3: EXPERIENCES (Left to Right) */}
            <motion.div
              style={{ x: rollLeftToRight }}
              className="flex items-center gap-4 sm:gap-6 md:gap-8 whitespace-nowrap will-change-transform"
            >
              {experiencesItems.map((item, idx) => (
                <React.Fragment key={`exp-${idx}`}>
                  <span 
                    className="text-5xl sm:text-6xl md:text-5xl lg:text-6xl xl:text-7xl font-black uppercase tracking-tighter font-inter leading-[0.88] select-none text-black"
                    style={{ color: BLACK_COLOR }}
                  >
                    {item}
                  </span>
                  <span 
                    className="text-4xl sm:text-5xl md:text-4xl lg:text-5xl font-black select-none leading-[0.88]"
                    style={{ color: BLUE_COLOR }}
                  >
                    •
                  </span>
                </React.Fragment>
              ))}
            </motion.div>
          </div>

          {/* ================= MIDDLE SECTION: "VIBE ON" (Strictly Mobile-Only & Equi-Distanced) ================= */}
          <div className="flex md:hidden flex-1 w-full items-center justify-center pointer-events-none select-none my-auto">
            <span
              className="text-3xl sm:text-4xl text-black select-none tracking-wide text-center"
              style={{
                fontFamily: '"Sedgwick Ave Display", "Permanent Marker", cursive, sans-serif',
                color: '#000000',
                letterSpacing: '0.04em'
              }}
            >
              VIBE ON
            </span>
          </div>

          {/* ================= LOWER SECTION: EXPANDED RESPONSIVE GIF ================= */}
          <div className="flex-shrink-0 md:flex-1 w-full flex items-end justify-center px-4 sm:px-8 md:px-12 pt-0 md:pt-8 lg:pt-10 pb-0 overflow-hidden">
            <img
              src={whatIDoGif}
              alt="What I Do Showcase"
              className="w-full h-auto max-h-[46vh] sm:max-h-[50vh] md:max-h-[56vh] lg:max-h-[58vh] object-contain object-bottom pointer-events-none select-none rounded-t-2xl sm:rounded-t-3xl"
              loading="eager"
            />
          </div>

        </motion.div>

      </div>
    </div>
  );
}
