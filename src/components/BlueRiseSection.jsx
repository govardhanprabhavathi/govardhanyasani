import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import FlamingGovText from './FlamingGovText';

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

export default function BlueRiseSection() {
  return (
    <section
      id="blue-black-transition"
      className="relative w-full bg-black text-white -mt-px z-30 select-none overflow-hidden font-inter flex flex-col justify-between pt-14 sm:pt-20 md:pt-24 pb-0"
    >
      {/* 1. Giant Grainy Shimmer Blobs GOV Wordmark */}
      <div className="w-full flex flex-col items-center justify-center relative z-10 mb-14 sm:mb-20 md:mb-24">
        <FlamingGovText />
      </div>

      {/* Footer Bar */}
      <div className="relative z-20 w-full bg-black border-t border-white/10 py-6 sm:py-8 px-4 sm:px-8 md:px-12 lg:px-20">
          <div className="w-full max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-zinc-500">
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
