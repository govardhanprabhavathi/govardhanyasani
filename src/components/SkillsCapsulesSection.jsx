import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';

const SKILLS_DATA = [
  // Row 1 (Blue, Black, White, Blue, White, Black)
  { name: "Python", type: "solid-blue" },
  { name: "JavaScript (ES6+)", type: "outline" },
  { name: "Java", type: "solid-white" },
  { name: "System Design", type: "solid-blue" },
  { name: "React.js", type: "solid-white" },
  { name: "Three.js", type: "outline" },
  
  // Row 2 (Black, Blue, White, Black, Blue, White)
  { name: "Node.js", type: "outline" },
  { name: "Express.js", type: "solid-blue" },
  { name: "MongoDB", type: "solid-white" },
  { name: "SQL & Databases", type: "outline" },
  { name: "Tailwind CSS", type: "solid-blue" },
  { name: "Framer Motion", type: "solid-white" },

  // Row 3 (White, Blue, Black, White, Black, Blue)
  { name: "Google Cloud Platform", type: "solid-white" },
  { name: "Docker / CI-CD", type: "solid-blue" },
  { name: "Git & GitHub", type: "outline" },
  { name: "Full-Stack Engineering", type: "solid-white" },
  { name: "Vercel / Cloudflare", type: "outline" },
  { name: "Agentic Workflows", type: "solid-blue" },

  // Row 4 (Black, White, Blue, White, Black, Blue)
  { name: "Computer Vision", type: "outline" },
  { name: "OpenCV", type: "solid-white" },
  { name: "PyTorch / ML", type: "solid-blue" },
  { name: "Kotlin Native", type: "solid-white" },
  { name: "UI/UX Design", type: "outline" },
  { name: "Figma", type: "solid-blue" },
];

/**
 * Letter component with scroll-based Blue & White wave fill effect
 */
function TitleLetter({ char, index, totalLetters, scrollYProgress }) {
  // Wave occurs in the first 0.0 -> 0.45 of the scroll section
  const step = 0.35 / totalLetters;
  const start = index * step;
  const bluePeak = start + step * 1.5;
  const blueSustain = start + step * 3.5;
  const endWhite = start + step * 5.5;

  const color = useTransform(
    scrollYProgress,
    [start, bluePeak, blueSustain, endWhite],
    ['#333333', '#0077FF', '#0077FF', '#FFFFFF'],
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
    [0.98, 1.04, 1.04, 1],
    { clamp: true }
  );

  return (
    <motion.span
      style={{ color, opacity, scale }}
      className="inline-block transition-colors duration-75 will-change-[color,transform]"
    >
      {char === ' ' ? '\u00A0' : char}
    </motion.span>
  );
}

/**
 * Title Word wrapper
 */
function TitleWord({ word, wordIndex, words, scrollYProgress, letterOffset }) {
  const characters = word.split('');
  const totalLetters = words.join('').length;

  return (
    <span className="inline-block whitespace-nowrap mr-[0.28em]">
      {characters.map((char, charIdx) => {
        const globalIndex = letterOffset + charIdx;
        return (
          <TitleLetter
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
 * Capsule with blur fade-in and Black / White / Blue aesthetic
 */
function SkillCapsule({ skill, index, total, scrollYProgress }) {
  // Staggered sequential reveal from 0.15 -> 0.90 of the section scroll
  const start = 0.15 + (index / total) * 0.70;
  const end = Math.min(1, start + 0.07);

  const opacity = useTransform(scrollYProgress, [start, end], [0, 1]);
  const scale = useTransform(scrollYProgress, [start, end], [0.85, 1]);
  const y = useTransform(scrollYProgress, [start, end], [14, 0]);
  const filter = useTransform(scrollYProgress, [start, end], ['blur(16px)', 'blur(0px)']);

  // Pure Black, White, and Electric Blue palette
  const getStyle = () => {
    switch (skill.type) {
      case 'solid-blue':
        return 'bg-[#0066FF] text-white border-transparent shadow-[0_4px_24px_rgba(0,102,255,0.35)]';
      case 'solid-white':
        return 'bg-[#FFFFFF] text-black border-transparent shadow-[0_4px_24px_rgba(255,255,255,0.22)]';
      case 'outline':
      default:
        return 'bg-black/60 backdrop-blur-md border border-white/20 text-white hover:border-white/60 hover:bg-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.4)]';
    }
  };

  return (
    <motion.div
      style={{ 
        opacity, 
        scale, 
        y, 
        filter,
        transform: 'translate3d(0,0,0)',
        backfaceVisibility: 'hidden',
        willChange: 'transform, opacity, filter'
      }}
      className="inline-block"
    >
      <div
        className={`px-4 sm:px-6 py-2 sm:py-3 rounded-full text-xs sm:text-sm md:text-base font-semibold tracking-tight select-none cursor-default inline-flex items-center justify-center transition-all duration-200 ease-out hover:scale-[1.04] hover:-translate-y-0.5 font-inter ${getStyle()}`}
      >
        {skill.name}
      </div>
    </motion.div>
  );
}

export default function SkillsCapsulesSection() {
  const containerRef = useRef(null);

  // Smooth scroll progress through this section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 24,
    restDelta: 0.001
  });

  const titleWords = ["Powering", "the", "Build"];

  let letterAccumulator = 0;
  const wordOffsets = titleWords.map((w) => {
    const offset = letterAccumulator;
    letterAccumulator += w.length;
    return offset;
  });

  return (
    <section 
      ref={containerRef} 
      className="relative w-full h-[320vh] bg-black text-white font-inter select-none"
    >
      {/* Sticky Viewport Container */}
      <div className="sticky top-0 w-full h-screen overflow-hidden flex flex-col justify-center items-center px-4 sm:px-8 md:px-16 bg-black">
        
        {/* Section Header with Blue & White Scroll Fill Effect */}
        <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <p 
            className="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-zinc-500 mb-2.5"
          >
            Technical Stack & Capabilities
          </p>
          <h2 
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight"
            style={{ letterSpacing: '-0.035em' }}
          >
            {titleWords.map((word, wordIdx) => (
              <TitleWord
                key={wordIdx}
                word={word}
                wordIndex={wordIdx}
                words={titleWords}
                scrollYProgress={smoothProgress}
                letterOffset={wordOffsets[wordIdx]}
              />
            ))}
          </h2>
        </div>

        {/* Organic Masonry Capsule Cluster (Shuffled Organic Distribution) */}
        <div className="max-w-4xl lg:max-w-5xl w-full flex flex-wrap justify-center items-center gap-2 sm:gap-2.5 md:gap-3 py-2">
          {SKILLS_DATA.map((skill, index) => (
            <SkillCapsule
              key={index}
              skill={skill}
              index={index}
              total={SKILLS_DATA.length}
              scrollYProgress={smoothProgress}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
