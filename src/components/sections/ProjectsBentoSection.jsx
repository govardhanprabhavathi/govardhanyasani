import React from 'react';
import { motion } from 'framer-motion';
import pixcrossImg from '../../assets/projects/pixcrossImg.jpg';
import SpidyBannerVector from '../ui/SpidyBannerVector';
import GrainyBlobs from '../ui/GrainyBlobs';
import { Play, Download } from 'lucide-react';

// Custom SVG Icons
function GithubIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedinIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.78a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28z" />
    </svg>
  );
}

const BENTO_PROJECTS = [
  {
    title: "CyberShield",
    badge: "Multi-Agent AI",
    description: "E-Commerce Security Analysis, Threat Detection & Automated Response",
    links: [
      { label: "GitHub", href: "https://github.com/govardhanprabhavathi/cybershield", icon: "github" },
      { label: "Live Demo", href: "https://cybershieldworkflow.vercel.app", icon: "demo" }
    ]
  },
  {
    title: "TO DIRECT",
    badge: "FinTech Web App",
    description: "Learn Before You Invest — Financial Education Platform",
    links: [
      { label: "Live Demo", href: "https://todirect.vercel.app", icon: "demo" }
    ]
  },
  {
    title: "StayNear",
    badge: "Full-Stack Platform",
    description: "Editorial PG Accommodation Discovery & Property Management",
    links: [
      { label: "Live Demo", href: "https://stayneartocampus.vercel.app", icon: "demo" }
    ]
  },
  {
    title: "BelleVie PG",
    badge: "Profile Website",
    description: "Premium PG Accommodation Profile Website",
    links: [
      { label: "Live Demo", href: "https://belleviepg.vercel.app", icon: "demo" }
    ]
  },
  {
    title: "PixInspect",
    badge: "Chrome Ext.",
    description: "AI-Powered Visual CSS Analyzer",
    links: [
      { label: "GitHub", href: "https://github.com/govardhanprabhavathi/PixInspect", icon: "github" }
    ]
  },
  {
    title: "VOYAGER",
    badge: "Android App",
    description: "Flight Booking Management System",
    links: [
      { label: "GitHub & APK", href: "https://github.com/govardhanprabhavathi/Voyager-Airlines", icon: "github" }
    ]
  },
  {
    title: "AirCanvas",
    badge: "AR Web App",
    description: "3D Gesture Drawing Experience",
    links: [
      { label: "GitHub", href: "https://github.com/govardhanprabhavathi/aircanvas", icon: "github" },
      { label: "Live Demo", href: "https://aircanvas-two.vercel.app", icon: "demo" }
    ]
  },
  {
    title: "VisionGlobe",
    badge: "AR Web App",
    description: "Interactive 3D Planetary Interface",
    links: [
      { label: "GitHub", href: "https://github.com/govardhanprabhavathi/visionglobe", icon: "github" },
      { label: "Live Demo", href: "https://visionglobe.vercel.app", icon: "demo" }
    ]
  },
  {
    title: "AirMouse",
    badge: "Computer Vision",
    description: "Gesture-Controlled OS Interface",
    links: [
      { label: "GitHub", href: "https://github.com/govardhanprabhavathi/airmouse", icon: "github" },
      { label: "Download App", href: "https://drive.google.com/drive/u/0/folders/1gsNUjY_LqTMLem3y72xEUTHvioVO7Mdz", icon: "download" }
    ]
  }
];

function renderButtonIcon(icon) {
  if (icon === "github") {
    return <GithubIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-white shrink-0" />;
  }
  if (icon === "download") {
    return <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" />;
  }
  return <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white text-white shrink-0" />;
}

export default function ProjectsBentoSection() {
  const githubProfileUrl = "https://github.com/govardhanprabhavathi";
  const linkedinUrl = "https://www.linkedin.com/in/govardhan-yasani";

  return (
    <section 
      id="more-projects" 
      className="relative z-30 w-full bg-black text-white flex flex-col items-center select-none overflow-hidden font-inter"
    >
      {/* Grainy Shimmer WebGL Blobs behind Bento Projects Grid */}
      <div className="relative w-full pt-6 pb-6 sm:pb-10 md:pb-12 flex flex-col items-center overflow-hidden">
        <GrainyBlobs variant="floating-blobs" palette="cyan" />

        {/* Main Container */}
        <div className="w-full max-w-4xl lg:max-w-[1000px] px-2.5 sm:px-4 md:px-6 relative z-10">
        
        {/* Section Header: "Live Vibes" with My Vibe Font */}
        <div className="w-full flex items-center justify-center text-center mb-3 sm:mb-4 md:mb-5">
          <h2
            className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-wide text-white select-none"
            style={{
              fontFamily: '"Sedgwick Ave Display", "Permanent Marker", cursive, sans-serif',
              letterSpacing: '0.04em'
            }}
          >
            Live Vibes
          </h2>
        </div>

        {/* ========================================================================= */}
        {/* 2-COLUMN BENTO GRID ACROSS BOTH MOBILE AND DESKTOP                        */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:gap-5 w-full">
          
          {BENTO_PROJECTS.map((project, idx) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20px' }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.24) }}
              className="col-span-1 bg-[#0e0e12]/95 text-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-6 border border-white/[0.08] flex flex-col justify-between shadow-[0_8px_32px_rgba(0,0,0,0.6)] hover:border-white/20 transition-colors duration-300"
            >
              <div>
                <h3 className="text-sm sm:text-lg md:text-2xl font-bold text-white tracking-tight">
                  {project.title}
                </h3>
                <div className="inline-block bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[9px] sm:text-[11px] md:text-xs font-medium px-2 sm:px-2.5 py-0.5 rounded-full mt-1 mb-1.5 sm:mb-2">
                  {project.badge}
                </div>
                <p className="text-[10px] sm:text-xs md:text-sm text-zinc-400 font-medium leading-tight sm:leading-relaxed">
                  {project.description}
                </p>
              </div>

              <div>
                <div className="border-t border-dashed border-white/[0.12] my-2.5 sm:my-3.5 md:my-4" />
                <div className="space-y-1.5 sm:space-y-2">
                  {project.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 md:py-3 px-2 sm:px-3 md:px-4 rounded-lg sm:rounded-xl md:rounded-2xl bg-[#16161b] hover:bg-[#202028] border border-white/[0.10] hover:border-white/25 text-white text-[10px] sm:text-xs md:text-sm font-semibold transition cursor-pointer"
                    >
                      {renderButtonIcon(link.icon)}
                      <span>{link.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}

          {/* ===================================================================== */}
          {/* CARD: Want to see more?                                               */}
          {/* ===================================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 0.35, delay: 0.25 }}
            className="col-span-1 bg-[#0e0e12]/95 text-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-6 border border-white/[0.08] flex flex-col items-center justify-between text-center shadow-[0_8px_32px_rgba(0,0,0,0.6)] hover:border-white/20 transition-colors duration-300"
          >
            <div className="flex flex-col items-center">
              <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center mb-0.5 sm:mb-1 text-white">
                <GithubIcon className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
              </div>
              <h3 className="text-sm sm:text-lg md:text-xl font-bold text-white tracking-tight mb-0.5 sm:mb-1">
                Want to see more?
              </h3>
              <p className="text-[10px] sm:text-xs md:text-sm text-zinc-400 font-medium leading-tight sm:leading-relaxed max-w-[240px]">
                View all my projects on my GitHub profile!
              </p>
            </div>

            <div className="w-full pt-2.5 sm:pt-4 space-y-1.5 sm:space-y-2">
              <a
                href={githubProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 md:py-3 px-2 sm:px-3 md:px-4 rounded-lg sm:rounded-xl md:rounded-2xl bg-white hover:bg-zinc-200 text-black text-[10px] sm:text-xs md:text-sm font-bold shadow transition cursor-pointer"
              >
                <GithubIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-black shrink-0" />
                <span>GitHub</span>
              </a>

              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 md:py-3 px-2 sm:px-3 md:px-4 rounded-lg sm:rounded-xl md:rounded-2xl bg-[#0077B5] hover:bg-[#00669c] text-white text-[10px] sm:text-xs md:text-sm font-bold shadow transition cursor-pointer"
              >
                <LinkedinIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-white shrink-0" />
                <span>LinkedIn</span>
              </a>
            </div>
          </motion.div>

          {/* ===================================================================== */}
          {/* ROW 4 CARD (FULL WIDTH): I'm a graphic designer too                   */}
          {/* ===================================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 0.35, delay: 0.3 }}
            className="col-span-2 bg-[#0e0e12]/95 text-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 md:p-6 border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6 shadow-[0_8px_32px_rgba(0,0,0,0.6)] hover:border-white/20 transition-colors duration-300"
          >
            <div className="flex items-center gap-3 sm:gap-4 md:gap-5 w-full sm:w-auto">
              {/* Clean Edge-to-Edge Pixcross Artwork Container */}
              <div className="w-16 h-14 sm:w-24 sm:h-20 md:w-32 md:h-24 rounded-xl sm:rounded-2xl overflow-hidden shrink-0 border border-white/10 shadow-[0_8px_28px_rgba(230,57,32,0.3)] bg-[#1a0808] flex items-center justify-center">
                <img
                  src={pixcrossImg}
                  alt="Pixcross Design Studio"
                  className="w-full h-full object-cover select-none pointer-events-none block"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              {/* Text Info */}
              <div>
                <p className="text-[10px] sm:text-xs md:text-sm text-zinc-400 font-medium mb-0.5">
                  I have another side
                </p>
                <h3 className="text-xs sm:text-lg md:text-2xl font-bold text-white tracking-tight">
                  I'm a graphic designer too
                </h3>
              </div>
            </div>

            {/* Red Action Button */}
            <div className="w-full sm:w-auto shrink-0">
              <a
                href="https://www.pixcross.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center px-4 sm:px-6 md:px-7 py-2 sm:py-2.5 md:py-3 rounded-xl sm:rounded-2xl bg-[#FF1E1E] hover:bg-[#E01515] text-white text-[11px] sm:text-xs md:text-sm font-bold shadow-[0_4px_24px_rgba(255,30,30,0.4)] transition cursor-pointer"
              >
                <span>Visit My Website</span>
              </a>
            </div>
          </motion.div>

        </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* PURE VECTOR SPIDY BANNER: 100% Crisp Tiny Boxes Edge-to-Edge              */}
      {/* ========================================================================= */}
      <div className="w-full select-none relative z-10 overflow-hidden bg-black cursor-pointer">
        <SpidyBannerVector className="w-full h-auto block select-none cursor-pointer" />
      </div>
    </section>
  );
}
