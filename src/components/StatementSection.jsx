import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Letter Component with Expanded Electric Blue Wave:
 * Muted Grey -> Wide Electric Blue Wave (4-5 letters wide) -> Pure Luminous White
 */
function Letter({ char, index, totalLetters, scrollYProgress }) {
  // Wave mathematics across scroll range
  const step = 0.85 / totalLetters;
  const start = index * step * 0.85;
  const bluePeak = start + step * 1.2;
  const blueSustain = start + step * 3.2; // Extended blue sustain so 4-5 letters stay blue at once
  const endWhite = start + step * 5.0;   // Transitions cleanly into pure white

  // Color wave: Muted Grey (#383838) -> Electric Blue (#0066FF / #2563EB) -> Pure White (#FFFFFF)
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
 * Scroll-driven letter-by-letter color filling effect with wider, prominently visible electric blue wave
 * "Building Intelligent Systems and Amazing Experiences"
 */
export default function StatementSection() {
  const containerRef = useRef(null);

  // Responsive scroll offset
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'center 0.35'],
  });

  const statementText = "Building Intelligent Systems and Amazing Experiences";
  const words = statementText.split(' ');

  // Compute character offsets for accurate sequential letter progression
  let currentOffset = 0;
  const wordOffsets = words.map((word) => {
    const offset = currentOffset;
    currentOffset += word.length;
    return offset;
  });

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-[35vh] sm:min-h-[40vh] bg-black text-white flex flex-col items-center justify-center px-6 sm:px-12 md:px-16 pt-16 pb-0 select-none overflow-hidden"
    >
      {/* Center Statement Typography with Expanded Electric Blue Wave */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-center text-center relative z-10">
        <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-5xl font-extrabold tracking-tight font-inter leading-[1.25] sm:leading-[1.2] max-w-3xl text-center">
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
