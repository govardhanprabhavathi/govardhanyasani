import React from 'react';
import { motion } from 'framer-motion';
import pixcrossImg from '../pixcrossImg.jpg';
import { 
  Play, 
  Download, 
  FileText, 
  ArrowUpRight
} from 'lucide-react';

// Custom SVG Icons for GitHub & LinkedIn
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

export default function ProjectsBentoSection() {
  const previousPortfolioUrl = "https://govardhanprabhavathi.github.io/portfolio";
  const githubProfileUrl = "https://github.com/govardhanprabhavathi";
  const linkedinUrl = "https://www.linkedin.com/in/govardhan-yasani";
  const airmouseDriveUrl = "https://drive.google.com/drive/u/0/folders/1gsNUjY_LqTMLem3y72xEUTHvioVO7Mdz";

  return (
    <section 
      id="more-projects" 
      className="relative z-30 w-full bg-black text-white pt-2 pb-20 sm:pt-4 sm:pb-28 px-4 sm:px-6 flex flex-col items-center select-none overflow-hidden font-inter"
    >
      {/* Background Soft Crimson & Red Ambient Glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-4xl h-[420px] bg-red-600/[0.07] blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-[70vw] max-w-2xl h-[360px] bg-rose-600/[0.05] blur-[140px] rounded-full pointer-events-none" />

      {/* Main Container Matching Exact Width of Audio Synthesizer */}
      <div className="w-full max-w-[340px] sm:max-w-md md:max-w-4xl lg:max-w-5xl relative z-10">
        
        {/* ========================================================================= */}
        {/* BENTO GRID: 2-Columns on Mobile | 12-Columns on Desktop                   */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-3 sm:gap-4 md:gap-5 w-full">
          
          {/* ===================================================================== */}
          {/* ROW 1 TILE 1: AirCanvas (Mobile: Col 1, Row 1 | Desktop: Cols 1-4, Row 1)*/}
          {/* ===================================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 0.35 }}
            className="col-span-1 md:col-span-4 bg-[#121215]/95 backdrop-blur-md text-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 md:p-6 border border-white/[0.08] flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.6)] hover:border-white/20 transition-all duration-300 min-h-[195px] sm:min-h-[220px] md:min-h-[260px]"
          >
            <div>
              <h3 className="text-base sm:text-xl md:text-2xl font-bold text-white tracking-tight mb-1 sm:mb-2 truncate">
                AirCanvas
              </h3>
              <div className="inline-block bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-[9px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-0.5 rounded-full mb-1.5 sm:mb-2.5">
                AR Web App
              </div>
              <p className="text-[11px] sm:text-xs md:text-sm text-zinc-400 font-normal leading-snug sm:leading-relaxed line-clamp-2">
                3D Gesture Drawing Experience
              </p>
            </div>

            <div className="pt-3 sm:pt-4 space-y-1.5 sm:space-y-2">
              <a
                href="https://github.com/govardhanprabhavathi/aircanvas"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 sm:py-2.5 px-2.5 sm:px-4 rounded-lg sm:rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white text-[11px] sm:text-xs md:text-sm font-semibold transition cursor-pointer"
              >
                <GithubIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0" />
                <span>GitHub</span>
              </a>

              <a
                href="https://aircanvas-two.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 sm:py-2.5 px-2.5 sm:px-4 rounded-lg sm:rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white text-[11px] sm:text-xs md:text-sm font-semibold transition cursor-pointer"
              >
                <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white text-white shrink-0" />
                <span>Live Demo</span>
              </a>
            </div>
          </motion.div>

          {/* ===================================================================== */}
          {/* ROW 1 TILE 2: VisionGlobe (Mobile: Col 2, Row 1 | Desktop: Cols 5-8, Row 1)*/}
          {/* ===================================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="col-span-1 md:col-span-4 bg-[#121215]/95 backdrop-blur-md text-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 md:p-6 border border-white/[0.08] flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.6)] hover:border-white/20 transition-all duration-300 min-h-[195px] sm:min-h-[220px] md:min-h-[260px]"
          >
            <div>
              <h3 className="text-base sm:text-xl md:text-2xl font-bold text-white tracking-tight mb-1 sm:mb-2 truncate">
                VisionGlobe
              </h3>
              <div className="inline-block bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-[9px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-0.5 rounded-full mb-1.5 sm:mb-2.5">
                AR Web App
              </div>
              <p className="text-[11px] sm:text-xs md:text-sm text-zinc-400 font-normal leading-snug sm:leading-relaxed line-clamp-2">
                Interactive 3D Planetary Interface
              </p>
            </div>

            <div className="pt-3 sm:pt-4 space-y-1.5 sm:space-y-2">
              <a
                href="https://github.com/govardhanprabhavathi/visionglobe"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 sm:py-2.5 px-2.5 sm:px-4 rounded-lg sm:rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white text-[11px] sm:text-xs md:text-sm font-semibold transition cursor-pointer"
              >
                <GithubIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0" />
                <span>GitHub</span>
              </a>

              <a
                href="https://visionglobe.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 sm:py-2.5 px-2.5 sm:px-4 rounded-lg sm:rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white text-[11px] sm:text-xs md:text-sm font-semibold transition cursor-pointer"
              >
                <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white text-white shrink-0" />
                <span>Live Demo</span>
              </a>
            </div>
          </motion.div>

          {/* ===================================================================== */}
          {/* ROW 1 TILE 3: AirMouse (Mobile: Col 1, Row 2 | Desktop: Cols 9-12, Row 1)*/}
          {/* ===================================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className="col-span-1 md:col-span-4 bg-[#121215]/95 backdrop-blur-md text-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 md:p-6 border border-white/[0.08] flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.6)] hover:border-white/20 transition-all duration-300 min-h-[195px] sm:min-h-[220px] md:min-h-[260px]"
          >
            <div>
              <h3 className="text-base sm:text-xl md:text-2xl font-bold text-white tracking-tight mb-1 sm:mb-2 truncate">
                AirMouse
              </h3>
              <div className="inline-block bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-[9px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-0.5 rounded-full mb-1.5 sm:mb-2.5">
                Computer Vision
              </div>
              <p className="text-[11px] sm:text-xs md:text-sm text-zinc-400 font-normal leading-snug sm:leading-relaxed line-clamp-2">
                Gesture-Controlled OS Interface
              </p>
            </div>

            <div className="pt-3 sm:pt-4 space-y-1.5 sm:space-y-2">
              <a
                href="https://github.com/govardhanprabhavathi/airmouse"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 sm:py-2.5 px-2.5 sm:px-4 rounded-lg sm:rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white text-[11px] sm:text-xs md:text-sm font-semibold transition cursor-pointer"
              >
                <GithubIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0" />
                <span>GitHub</span>
              </a>

              <a
                href={airmouseDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 sm:py-2.5 px-2.5 sm:px-4 rounded-lg sm:rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white text-[11px] sm:text-xs md:text-sm font-semibold transition cursor-pointer"
              >
                <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" />
                <span>Download App</span>
              </a>
            </div>
          </motion.div>

          {/* ===================================================================== */}
          {/* ROW 2 TILE 1: Want to see more? (Mobile: Col 2, Row 2 | Desktop: Cols 1-5, Row 2)*/}
          {/* ===================================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 0.35, delay: 0.15 }}
            className="col-span-1 md:col-span-5 bg-[#121215]/95 backdrop-blur-md text-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 md:p-6 border border-white/[0.08] flex flex-col items-center justify-between text-center shadow-[0_8px_30px_rgba(0,0,0,0.6)] hover:border-white/20 transition-all duration-300 min-h-[195px] sm:min-h-[220px] md:min-h-[230px]"
          >
            <div className="flex flex-col items-center">
              <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center mb-1 sm:mb-2 text-white">
                <GithubIcon className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
              </div>
              <h3 className="text-sm sm:text-lg md:text-xl font-bold text-white tracking-tight mb-0.5 sm:mb-1">
                Want to see more?
              </h3>
              <p className="text-[10px] sm:text-xs md:text-sm text-zinc-400 font-normal leading-snug sm:leading-relaxed max-w-[210px]">
                View all my projects on my GitHub profile!
              </p>
            </div>

            <div className="w-full pt-3 sm:pt-4 space-y-1.5 sm:space-y-2">
              <a
                href={githubProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 sm:py-2.5 px-2.5 sm:px-4 rounded-lg sm:rounded-xl bg-white hover:bg-zinc-200 text-black text-[11px] sm:text-xs md:text-sm font-bold shadow transition cursor-pointer"
              >
                <GithubIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black shrink-0" />
                <span>GitHub</span>
              </a>

              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 sm:py-2.5 px-2.5 sm:px-4 rounded-lg sm:rounded-xl bg-[#0077B5] hover:bg-[#006097] text-white text-[11px] sm:text-xs md:text-sm font-semibold shadow transition cursor-pointer"
              >
                <LinkedinIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0" />
                <span>LinkedIn</span>
              </a>
            </div>
          </motion.div>

          {/* ===================================================================== */}
          {/* ROW 2 TILE 2: Graphic Designer (Mobile: Col 1-2, Row 3 | Desktop: Cols 6-12, Row 2)*/}
          {/* ===================================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 0.35, delay: 0.2 }}
            className="col-span-2 md:col-span-7 bg-[#121215]/95 backdrop-blur-md text-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 md:p-6 border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-5 shadow-[0_8px_30px_rgba(0,0,0,0.6)] hover:border-white/20 transition-all duration-300 md:min-h-[230px]"
          >
            <div className="flex items-center gap-3 sm:gap-4 md:gap-5 w-full sm:w-auto">
              {/* Pixcross Image Artwork Box */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-xl sm:rounded-2xl overflow-hidden border border-white/15 shrink-0 shadow-[0_4px_24px_rgba(230,57,32,0.25)] bg-neutral-950 flex items-center justify-center">
                <img
                  src={pixcrossImg}
                  alt="Pixcross Design Studio"
                  className="w-full h-full object-cover select-none pointer-events-none block"
                  loading="eager"
                />
              </div>

              {/* Text Info */}
              <div>
                <p className="text-[11px] sm:text-xs md:text-sm text-zinc-400 font-medium mb-0.5">
                  I have another side
                </p>
                <h3 className="text-sm sm:text-lg md:text-xl lg:text-2xl font-bold text-white tracking-tight">
                  I'm a graphic designer too
                </h3>
              </div>
            </div>

            {/* Red Action Button */}
            <div className="w-full sm:w-auto shrink-0 pt-1 sm:pt-0">
              <a
                href="https://www.pixcross.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 md:py-3 rounded-full bg-[#FF3333] hover:bg-[#E60000] text-white text-xs sm:text-sm font-bold shadow-[0_4px_20px_rgba(255,51,51,0.35)] transition cursor-pointer"
              >
                <span>Visit My Website</span>
              </a>
            </div>
          </motion.div>

          {/* ===================================================================== */}
          {/* ROW 3: My Digital Resume (Mobile: Col 1-2, Row 4 | Desktop: Cols 1-12, Row 3)*/}
          {/* ===================================================================== */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 0.35, delay: 0.25 }}
            className="col-span-2 md:col-span-12 bg-[#121215]/95 backdrop-blur-md text-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 md:p-7 border border-white/[0.08] flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.6)] hover:border-white/20 transition-all duration-300 relative overflow-hidden"
          >
            <div>
              {/* Header with PDF / Document Badge */}
              <div className="flex items-center gap-2.5 sm:gap-3 mb-1.5 sm:mb-2">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-white shrink-0">
                  <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <h3 className="text-base sm:text-xl md:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                  My Digital Resume
                </h3>
              </div>

              <p className="text-[11px] sm:text-xs md:text-sm text-zinc-400 font-normal leading-relaxed max-w-xl">
                Get a comprehensive overview of my experience, skills, and projects.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 sm:pt-6 flex flex-wrap items-center gap-2 sm:gap-3">
              <a
                href={previousPortfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-white hover:bg-zinc-200 text-black text-xs sm:text-sm font-bold shadow transition cursor-pointer"
              >
                <span>Visit My Digital Resume</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-black shrink-0" />
              </a>

              <a
                href="/GovardhanResume.pdf"
                download="Govardhan_Resume.pdf"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Download PDF</span>
              </a>
            </div>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
