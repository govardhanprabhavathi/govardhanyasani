import React from 'react';
import { motion } from 'framer-motion';
import skillsSecBottomImg from '../SkillsSecBottom.png';

// Distinct skill sets curated for 4 alternating marquee rows
const ROW_1_SKILLS = [
  { name: "Python", type: "solid-blue" },
  { name: "JavaScript (ES6+)", type: "outline" },
  { name: "Java", type: "solid-white" },
  { name: "System Design", type: "solid-blue" },
  { name: "React.js", type: "solid-white" },
  { name: "Three.js", type: "outline" },
  { name: "Next.js", type: "solid-blue" },
  { name: "TypeScript", type: "outline" },
];

const ROW_2_SKILLS = [
  { name: "Node.js", type: "outline" },
  { name: "Express.js", type: "solid-blue" },
  { name: "MongoDB", type: "solid-white" },
  { name: "SQL & Databases", type: "outline" },
  { name: "Tailwind CSS", type: "solid-blue" },
  { name: "Framer Motion", type: "solid-white" },
  { name: "REST & GraphQL", type: "outline" },
  { name: "Redis / Caching", type: "solid-blue" },
];

const ROW_3_SKILLS = [
  { name: "Google Cloud Platform", type: "solid-white" },
  { name: "Docker / CI-CD", type: "solid-blue" },
  { name: "Git & GitHub", type: "outline" },
  { name: "Full-Stack Engineering", type: "solid-white" },
  { name: "Vercel / Cloudflare", type: "outline" },
  { name: "Agentic Workflows", type: "solid-blue" },
  { name: "Kubernetes", type: "outline" },
  { name: "Gemini 2.5 Flash", type: "solid-blue" },
];

const ROW_4_SKILLS = [
  { name: "Computer Vision", type: "outline" },
  { name: "OpenCV", type: "solid-white" },
  { name: "PyTorch / ML", type: "solid-blue" },
  { name: "Kotlin Native", type: "solid-white" },
  { name: "UI/UX Design", type: "outline" },
  { name: "Figma", type: "solid-blue" },
  { name: "Android SDK", type: "solid-white" },
  { name: "Deep Learning", type: "outline" },
];

/**
 * Interactive Skill Capsule Component with responsive styling & tactile spring hover/click
 */
function InteractiveCapsule({ skill }) {
  const getStyle = () => {
    switch (skill.type) {
      case 'solid-blue':
        return 'bg-[#0055FF] text-white border-transparent shadow-[0_2px_10px_rgba(0,0,0,0.4)] hover:bg-[#0066FF]';
      case 'solid-white':
        return 'bg-[#FFFFFF] text-black border-transparent shadow-[0_2px_10px_rgba(0,0,0,0.4)] hover:bg-white';
      case 'outline':
      default:
        return 'bg-[#101015]/95 border border-white/15 text-white shadow-[0_2px_10px_rgba(0,0,0,0.4)] hover:border-white/50 hover:bg-[#181820]';
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.10, y: -2 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 450, damping: 20 }}
      className="inline-block cursor-pointer select-none mx-1.5 sm:mx-2.5 md:mx-3 shrink-0"
    >
      <div
        className={`px-4 sm:px-6 py-2 sm:py-3 rounded-full text-xs sm:text-sm md:text-base font-semibold tracking-tight inline-flex items-center justify-center transition-all duration-200 font-inter ${getStyle()}`}
      >
        <span>{skill.name}</span>
      </div>
    </motion.div>
  );
}

/**
 * Continuous Slow Marquee Row
 */
function CapsuleMarqueeRow({ skills, direction = 'left', speed = 36 }) {
  const animationClass = direction === 'left' ? 'animate-rolling-left' : 'animate-rolling-right';

  return (
    <div className="group w-full overflow-hidden flex items-center py-1.5 sm:py-2 md:py-2.5">
      <div 
        className={`${animationClass} flex items-center whitespace-nowrap group-hover:[animation-play-state:paused]`}
        style={{ animationDuration: `${speed}s` }}
      >
        {/* Instance 1 */}
        <div className="flex items-center">
          {skills.map((skill, idx) => (
            <InteractiveCapsule key={`i1-${idx}`} skill={skill} />
          ))}
        </div>
        {/* Instance 2 (Seamless Infinite Loop) */}
        <div className="flex items-center" aria-hidden="true">
          {skills.map((skill, idx) => (
            <InteractiveCapsule key={`i2-${idx}`} skill={skill} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SkillsCapsulesSection() {
  return (
    <section 
      id="skills" 
      className="relative w-full pt-16 pb-0 sm:pt-24 sm:pb-0 md:pt-32 md:pb-0 bg-black text-white font-inter select-none overflow-hidden flex flex-col items-center justify-center"
    >
      {/* Background Soft Electric Blue Ambient Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95vw] max-w-5xl h-[540px] rounded-full pointer-events-none z-0"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0, 85, 255, 0.14) 0%, rgba(0, 85, 255, 0.04) 45%, transparent 72%)',
        }}
      />

      {/* Header */}
      <div className="text-center mb-8 sm:mb-12 md:mb-14 relative z-10 px-4">
        <p className="text-[10px] sm:text-xs font-mono uppercase tracking-widest text-zinc-500 mb-2 sm:mb-2.5">
          Technical Stack & Capabilities
        </p>
        <h2 
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white"
          style={{ letterSpacing: '-0.035em' }}
        >
          Powering the Build
        </h2>
      </div>

      {/* 4 Alternating Continuous Rolling Capsule Rows with Edge Fade Masks */}
      <div className="relative w-full overflow-hidden flex flex-col gap-1 sm:gap-2 z-10">
        {/* Left & Right Edge Vignette Gradient Fades */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 sm:w-24 md:w-36 bg-gradient-to-r from-black via-black/80 to-transparent z-20" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 sm:w-24 md:w-36 bg-gradient-to-l from-black via-black/80 to-transparent z-20" />

        {/* Row 1: Rolls Left */}
        <CapsuleMarqueeRow skills={ROW_1_SKILLS} direction="left" speed={38} />

        {/* Row 2: Rolls Right */}
        <CapsuleMarqueeRow skills={ROW_2_SKILLS} direction="right" speed={42} />

        {/* Row 3: Rolls Left */}
        <CapsuleMarqueeRow skills={ROW_3_SKILLS} direction="left" speed={36} />

        {/* Row 4: Rolls Right */}
        <CapsuleMarqueeRow skills={ROW_4_SKILLS} direction="right" speed={40} />
      </div>

      {/* Full-Bleed Bottom Section Image (Mapped Edge-to-Edge) */}
      <div className="w-full mt-12 sm:mt-16 md:mt-24 overflow-hidden relative z-10 select-none pointer-events-none">
        <img
          src={skillsSecBottomImg}
          alt="Skills Section Bottom Graphic"
          className="w-full h-auto object-cover block select-none pointer-events-none"
          loading="lazy"
          decoding="async"
        />
      </div>
    </section>
  );
}

