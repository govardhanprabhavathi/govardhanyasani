import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import whatIDoGif from '../what I do.gif';
import AudioSynthesizerSection from './AudioSynthesizerSection';

/**
 * Circle Portal Transition & Terminal Audio Workstation:
 * 
 * 1. Upper Kinetic Rolling Typography (INTELLIGENCE / SYSTEMS / EXPERIENCES)
 * 2. Expanded Responsive GIF ("what I do.gif")
 * 3. 100% Solid Full Black Circle (●) expanding to black
 * 4. Modular Audio Workstation (Plays "Made In Andhra")
 *    - Seamlessly emerges as black expands and stays permanently in view (ZERO gap / ZERO fade-out)
 */
export default function PortalTransition() {
  const containerRef = useRef(null);

  // Extended scroll track
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Stage 1: White circle rises to exact center (0% -> 6% of scroll)
  const whiteCircleY = useTransform(scrollYProgress, [0, 0.06], ['10vh', '0vh'], { clamp: true });

  // Stage 2: White vector circle expands smoothly to fill screen in white (6% -> 18% of scroll)
  const whiteCircleScale = useTransform(
    scrollYProgress,
    [0, 0.06, 0.10, 0.14, 0.18],
    [0.11, 0.11, 0.6, 2.4, 6.5],
    { clamp: true }
  );

  // Stage 3: Rolling typography & GIF Fade-In (15% -> 30% of scroll), NEVER fades out
  const contentOpacity = useTransform(scrollYProgress, [0.15, 0.30], [0, 1], { clamp: true });

  // Continuous Horizontal Kinetic Rolling across the entire duration (18% -> 100% of scroll)
  const rollLeftToRight = useTransform(scrollYProgress, [0.18, 1], ['-65%', '10%'], { clamp: true });
  const rollRightToLeft = useTransform(scrollYProgress, [0.18, 1], ['10%', '-65%'], { clamp: true });

  // Stage 4: 100% SOLID OPAQUE BLACK CIRCLE (Zero transparency, pure black #000000)
  // Expands smoothly from 38% -> 68%
  const blackCircleScale = useTransform(
    scrollYProgress,
    [0.38, 0.48, 0.58, 0.68],
    [0.001, 0.45, 2.8, 10.0],
    { clamp: true }
  );

  // Stage 5: AUDIO WORKSTATION REVEAL (INSIDE EXPANDED BLACK CANVAS)
  // Emerges smoothly alongside the black circle (48% -> 68%) and stays permanently locked at 100% opacity forever!
  const audioSectionOpacity = useTransform(scrollYProgress, [0.48, 0.68], [0, 1], { clamp: true });
  const audioSectionY = useTransform(scrollYProgress, [0.48, 0.68], [40, 0], { clamp: true });
  const audioPointerEvents = useTransform(scrollYProgress, (val) => val >= 0.48 ? 'auto' : 'none');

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
      className="relative w-full h-[260vh] bg-black select-none font-inter text-white -mt-[15vh] sm:-mt-[20vh]"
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
          className="relative z-10 w-full h-full flex flex-col justify-between pt-32 sm:pt-36 md:pt-24 pb-0 pointer-events-none will-change-transform overflow-hidden"
        >
          
          {/* ================= UPPER SECTION: 3-LINE KINETIC ROLLING TYPOGRAPHY ================= */}
          <div className="w-full flex flex-col gap-1 sm:gap-1.5 md:gap-1 overflow-hidden pointer-events-none">
            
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

          {/* ================= LOWER SECTION: EXPANDED RESPONSIVE GIF ================= */}
          <div className="flex-1 w-full flex items-end justify-center px-4 sm:px-8 md:px-12 pt-2 sm:pt-4 md:pt-6 pb-0 overflow-hidden">
            <img
              src={whatIDoGif}
              alt="What I Do Showcase"
              className="w-full h-full max-h-[48vh] sm:max-h-[52vh] md:max-h-[64vh] object-contain object-bottom pointer-events-none select-none rounded-t-2xl sm:rounded-t-3xl"
              loading="eager"
            />
          </div>

        </motion.div>

        {/* 
          3. 100% SOLID OPAQUE PURE BLACK CIRCLE (#000000)
          - Locked to bottom edge line (bottom-0) and center-aligned (left-1/2)
        */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none z-20">
          <motion.div
            style={{
              scale: blackCircleScale,
            }}
            className="w-[600px] h-[600px] -mb-[300px] flex items-center justify-center origin-center will-change-transform"
          >
            <svg
              viewBox="0 0 600 600"
              className="w-full h-full"
              style={{ shapeRendering: 'geometricPrecision' }}
            >
              <circle
                cx="300"
                cy="300"
                r="300"
                fill="#000000"
                opacity="1"
              />
            </svg>
          </motion.div>
        </div>

        {/* 
          4. AUDIO WORKSTATION (TERMINAL CANVAS)
          - Emerges seamlessly as the black circle rises and covers the screen
          - Stays firmly centered at 100% solid opacity with ZERO gap and ZERO fade-out
        */}
        <motion.div
          style={{
            opacity: audioSectionOpacity,
            y: audioSectionY,
            pointerEvents: audioPointerEvents,
          }}
          className="absolute inset-0 flex items-center justify-center z-30 px-4 sm:px-6"
        >
          <AudioSynthesizerSection />
        </motion.div>

      </div>
    </div>
  );
}
