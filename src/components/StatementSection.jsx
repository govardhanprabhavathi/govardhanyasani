import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

import icon1 from '../icon1.webp';
import icon2 from '../icon2.webp';
import icon3 from '../icon3.webp';
import icon4 from '../icon4.webp';
import icon5 from '../icon5.webp';

/**
 * Tuned Desktop Icon Configuration
 */
const DESKTOP_ICONS = [
  { id: 1, name: 'Icon 1 (Top-Left)', src: icon1, x: -374, y: -136, scale: 1.15, rotate: -8, size: 75 },
  { id: 2, name: 'Icon 2 (Top-Right)', src: icon2, x: 381, y: -142, scale: 1.15, rotate: 10, size: 75 },
  { id: 3, name: 'Icon 3 (Bottom-Left)', src: icon3, x: -351, y: 118, scale: 1.1, rotate: -6, size: 75 },
  { id: 4, name: 'Icon 4 (Bottom-Center)', src: icon4, x: 12, y: 138, scale: 1.15, rotate: 4, size: 75 },
  { id: 5, name: 'Icon 5 (Bottom-Right)', src: icon5, x: 326, y: 116, scale: 1.35, rotate: 8, size: 75 },
];

/**
 * Tuned Mobile Icon Configuration
 */
const MOBILE_ICONS = [
  { id: 1, name: 'Icon 1 (Top-Left)', src: icon1, x: -159, y: -92, scale: 1.2, rotate: -8, size: 55 },
  { id: 2, name: 'Icon 2 (Top-Right)', src: icon2, x: 156, y: -93, scale: 1.15, rotate: -9, size: 55 },
  { id: 3, name: 'Icon 3 (Bottom-Left)', src: icon3, x: -154, y: 91, scale: 1.3, rotate: 15, size: 55 },
  { id: 4, name: 'Icon 4 (Bottom-Center)', src: icon4, x: -2, y: 113, scale: 1.05, rotate: 4, size: 55 },
  { id: 5, name: 'Icon 5 (Bottom-Right)', src: icon5, x: 150, y: 87, scale: 1.15, rotate: -20, size: 55 },
];

/**
 * Letter Component with Expanded Electric Blue Wave
 */
function Letter({ char, index, totalLetters, scrollYProgress }) {
  const step = 0.85 / totalLetters;
  const start = index * step * 0.85;
  const bluePeak = start + step * 1.2;
  const blueSustain = start + step * 3.2;
  const endWhite = start + step * 5.0;

  const color = useTransform(
    scrollYProgress,
    [start, bluePeak, blueSustain, endWhite],
    ['#383838', '#0077FF', '#0077FF', '#FFFFFF'],
    { clamp: true }
  );

  const opacity = useTransform(
    scrollYProgress,
    [start, bluePeak, endWhite],
    [0.35, 1, 1],
    { clamp: true }
  );

  const scale = useTransform(
    scrollYProgress,
    [start, bluePeak, blueSustain, endWhite],
    [0.98, 1.03, 1.03, 1],
    { clamp: true }
  );

  return (
    <motion.span
      style={{
        color,
        opacity,
        scale,
      }}
      className="inline-block transition-colors duration-75 will-change-[color,transform]"
    >
      {char === ' ' ? '\u00A0' : char}
    </motion.span>
  );
}

/**
 * Word Component wrapping letters
 */
function Word({ word, wordIndex, words, scrollYProgress, letterOffset }) {
  const characters = word.split('');
  const totalLetters = words.join('').length;

  return (
    <span className="inline-block whitespace-nowrap mr-[0.28em] my-[0.08em]">
      {characters.map((char, charIdx) => {
        const globalIndex = letterOffset + charIdx;
        return (
          <Letter
            key={charIdx}
            char={char}
            index={globalIndex}
            totalLetters={totalLetters}
            scrollYProgress={scrollYProgress}
          />
        );
      })}
    </span>
  );
}

/**
 * Statement Section:
 * Scroll-driven letter-by-letter color filling effect with wider electric blue wave
 * Surrounded by 5 floating custom 3D icons with separate tuned Desktop and Mobile layouts
 */
export default function StatementSection() {
  const containerRef = useRef(null);

  // Responsive device view detection
  const [isMobileScreen, setIsMobileScreen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobileScreen(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const icons = isMobileScreen ? MOBILE_ICONS : DESKTOP_ICONS;

  // Scroll offset for text wave effect
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'center 0.35'],
  });

  const statementText = "Building Intelligent Systems and Amazing Experiences";
  const words = statementText.split(' ');

  let currentOffset = 0;
  const wordOffsets = words.map((word) => {
    const offset = currentOffset;
    currentOffset += word.length;
    return offset;
  });

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-[50vh] sm:min-h-[55vh] bg-black text-white flex flex-col items-center justify-center px-6 sm:px-12 md:px-16 pt-24 pb-24 sm:pt-32 sm:pb-32 select-none overflow-hidden"
    >
      {/* Center Statement Container + 5 Floating Custom Icons */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-center text-center relative z-10 py-10 sm:py-14 min-h-[160px] sm:min-h-[200px]">
        
        {/* Render 5 Custom Icons */}
        {icons.map((icon) => (
          <motion.div
            key={`${isMobileScreen ? 'mob' : 'desk'}-${icon.id}`}
            animate={{
              x: icon.x,
              y: [icon.y - 5, icon.y + 5, icon.y - 5],
              rotate: [icon.rotate - 2, icon.rotate + 2, icon.rotate - 2],
              scale: icon.scale,
            }}
            transition={{
              y: { duration: 4 + (icon.id % 3) * 0.6, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 4.5 + (icon.id % 2) * 0.8, repeat: Infinity, ease: 'easeInOut' },
              scale: { duration: 0.2 },
            }}
            whileHover={{ scale: icon.scale * 1.15, rotate: icon.rotate }}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: icon.size,
              height: icon.size,
              marginLeft: -icon.size / 2,
              marginTop: -icon.size / 2,
              zIndex: 20,
            }}
            className="select-none cursor-pointer pointer-events-auto filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)] hover:drop-shadow-[0_16px_32px_rgba(0,102,255,0.4)] transition-shadow duration-300"
            title={icon.name}
          >
            {/* Custom Icon Image without background */}
            <img
              src={icon.src}
              alt={icon.name}
              className="w-full h-full object-contain pointer-events-none select-none block"
              draggable={false}
            />
          </motion.div>
        ))}

        {/* Center Headline */}
        <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-5xl font-extrabold tracking-tight font-inter leading-[1.25] sm:leading-[1.2] max-w-3xl text-center pointer-events-none relative z-10">
          {words.map((word, i) => (
            <Word
              key={i}
              word={word}
              wordIndex={i}
              words={words}
              letterOffset={wordOffsets[i]}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </h2>
      </div>
    </section>
  );
}
