import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import newGrainyImgUrl from '../../new grainy img.png';

function LiveISTClock() {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });
        setCurrentTime(`${formatter.format(now)} IST`);
      } catch {
        setCurrentTime('IST');
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return <span>{currentTime || 'IST'}</span>;
}

export default function SilverHoundSection() {
  return (
    <section
      id="silver-hound-ending"
      className="relative w-full bg-white text-black -mt-40 sm:-mt-48 md:-mt-52 z-30 select-none overflow-hidden font-inter flex flex-col items-center justify-end pt-0 pb-0"
    >
      {/* Direct full-resolution image cleanly above the black footer with subtle bottom join fade */}
      <div className="relative w-full flex justify-center items-end">
        <img
          src={newGrainyImgUrl}
          alt="GOV — Monochrome Film-Grain Portrait of Govardhan"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="w-full max-w-[520px] sm:max-w-[640px] md:max-w-[740px] lg:max-w-[820px] h-auto block select-none pointer-events-none"
        />

        {/* Subtle black fade near the bottom join into the footer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 sm:h-20 md:h-24 z-10"
          style={{
            background:
              'linear-gradient(to top, #000000 0%, rgba(0, 0, 0, 0.72) 34%, rgba(0, 0, 0, 0.22) 72%, rgba(0, 0, 0, 0) 100%)',
          }}
        />
      </div>

      {/* Completely black footer container below the image */}
      <footer className="relative z-20 w-full bg-black text-zinc-300 pt-3 pb-5 sm:pt-4 sm:pb-6 px-4 sm:px-8 md:px-12 lg:px-20 -mt-px">
        <div className="w-full max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] sm:text-xs font-mono">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#0055FF]" />
            <span className="text-white">Bangalore, India</span>
            <span className="text-zinc-600">•</span>
            <LiveISTClock />
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end text-center sm:text-right text-zinc-400">
            <span>© {new Date().getFullYear()} Govardhan Yasani. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </section>
  );
}
