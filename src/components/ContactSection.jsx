import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowUpRight, Copy, Check, Phone, MapPin, Download } from 'lucide-react';
import { GOVARDHAN_PROFILE } from '../data/govardhanProfile';

function GithubIcon({ className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedinIcon({ className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.78a1.64 1.64 0 1 0 0 3.28 1.64 1.64 0 0 0 0-3.28z" />
    </svg>
  );
}

function LiveISTClock() {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
    const updateTime = () => setCurrentTime(formatter.format(new Date()));
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return <span>{currentTime || 'IST'}</span>;
}

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const email = GOVARDHAN_PROFILE.personal.email;
  const phone = GOVARDHAN_PROFILE.personal.phone;
  const githubUrl = GOVARDHAN_PROFILE.personal.links.github;
  const linkedinUrl = GOVARDHAN_PROFILE.personal.links.linkedin;

  const handleCopyEmail = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="contact"
      className="relative w-full bg-black text-white font-inter select-none overflow-hidden pt-8 sm:pt-12 md:pt-14 pb-8 sm:pb-12 px-4 sm:px-8 md:px-12 lg:px-20 flex flex-col items-center justify-center z-30"
    >
      {/* Background Soft Electric Blue Ambient Glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-5xl h-[460px] rounded-full pointer-events-none z-0"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0, 85, 255, 0.12) 0%, rgba(0, 85, 255, 0.04) 45%, transparent 72%)',
        }}
      />

      {/* Main Container */}
      <div className="w-full max-w-5xl relative z-10 flex flex-col items-start text-left">
        
        {/* Section Headline */}
        <div className="w-full flex flex-col items-start mb-5 sm:mb-7 md:mb-8">
          <h2
            className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.04]"
            style={{ letterSpacing: '-0.035em' }}
          >
            Contact
          </h2>
        </div>

        {/* Interactive Main Email Action Block */}
        <div className="w-full mb-6 sm:mb-8">
          <div className="group relative w-full p-4 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl bg-[#0D0D12] border border-white/10 hover:border-[#0055FF]/50 transition-all duration-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
            
            {/* Subtle Gradient Hover Backdrop */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0055FF]/[0.08] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div className="relative z-10 flex flex-col items-start">
              <span className="text-[10px] sm:text-xs font-mono uppercase tracking-widest text-zinc-400 mb-1">
                Direct Email Inquiry
              </span>
              <a
                href={`mailto:${email}`}
                className="text-base sm:text-xl md:text-2xl lg:text-3xl font-bold text-white group-hover:text-[#0055FF] transition-colors duration-200 tracking-tight flex items-center gap-2 break-all"
              >
                <span>{email}</span>
                <ArrowUpRight className="w-5 h-5 md:w-6 md:h-6 text-[#0055FF] shrink-0 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
              </a>
            </div>

            {/* Quick Actions (Copy & Send) */}
            <div className="relative z-10 flex items-center gap-2.5 shrink-0">
              <button
                onClick={handleCopyEmail}
                className="px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 text-white text-xs sm:text-sm font-semibold tracking-tight transition-all duration-150 inline-flex items-center gap-1.5 border border-white/10 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-300" />}
                <span>{copied ? "Copied" : "Copy Email"}</span>
              </button>

              <a
                href={`mailto:${email}`}
                className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-[#0055FF] hover:bg-[#0047E0] active:scale-95 text-white text-xs sm:text-sm font-bold tracking-tight transition-all duration-150 inline-flex items-center gap-1.5 cursor-pointer shadow-[0_4px_16px_rgba(0,85,255,0.4)]"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Send Email</span>
              </a>
            </div>

          </div>
        </div>

        {/* Social Links & Meta 2-Column Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 w-full mb-6 sm:mb-8">
          
          {/* LinkedIn Card */}
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 sm:p-4 rounded-xl bg-[#0D0D12] border border-white/10 hover:border-white/30 hover:bg-[#14141C] transition-all duration-200 flex flex-col justify-between group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <LinkedinIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[#0055FF]" />
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-[9px] sm:text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-0.5">Professional</p>
              <p className="text-xs sm:text-sm md:text-base font-bold text-white group-hover:text-[#0055FF] transition-colors">LinkedIn</p>
            </div>
          </a>

          {/* GitHub Card */}
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 sm:p-4 rounded-xl bg-[#0D0D12] border border-white/10 hover:border-white/30 hover:bg-[#14141C] transition-all duration-200 flex flex-col justify-between group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <GithubIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-[9px] sm:text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-0.5">Code & Projects</p>
              <p className="text-xs sm:text-sm md:text-base font-bold text-white group-hover:text-[#0055FF] transition-colors">GitHub</p>
            </div>
          </a>

          {/* Phone / WhatsApp Card */}
          <a
            href={`tel:${phone.replace(/\\s/g, '')}`}
            className="p-3 sm:p-4 rounded-xl bg-[#0D0D12] border border-white/10 hover:border-white/30 hover:bg-[#14141C] transition-all duration-200 flex flex-col justify-between group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-300" />
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-[9px] sm:text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-0.5">Call / WhatsApp</p>
              <p className="text-[11px] sm:text-xs md:text-sm font-bold text-white group-hover:text-[#0055FF] transition-colors truncate">{phone}</p>
            </div>
          </a>

          {/* Resume Card */}
          <a
            href="https://drive.google.com/drive/folders/1IjdaNgI56dbsnt7jGXdaRh3uv5DFQAxY?usp=drive_link"
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 sm:p-4 rounded-xl bg-[#0D0D12] border border-white/10 hover:border-[#0055FF]/40 hover:bg-[#14141C] transition-all duration-200 flex flex-col justify-between group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2.5 sm:mb-3">
              <Download className="w-4 h-4 sm:w-5 sm:h-5 text-[#0055FF]" />
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-[9px] sm:text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-0.5">Curriculum Vitae</p>
              <p className="text-xs sm:text-sm md:text-base font-bold text-white group-hover:text-[#0055FF] transition-colors">Resume PDF</p>
            </div>
          </a>

        </div>

        {/* Footer & Location Bar */}
        <div className="w-full pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-zinc-500">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#0055FF]" />
            <span>Bangalore, India</span>
            <span className="text-zinc-600">•</span>
            <LiveISTClock />
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-3 gap-y-1 text-center sm:text-right">
            <span>© {new Date().getFullYear()} Govardhan Yasani. All rights reserved.</span>
            <span className="text-zinc-600" aria-hidden="true">•</span>
            <a
              href="https://www.pixcross.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-white transition-colors"
            >
              Made by Pixcross
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
