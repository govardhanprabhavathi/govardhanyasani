import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import songFile from '../../assets/media/Amma Loser.mpeg';
import musicGif from '../../assets/media/music.gif';

/**
 * Editorial Audio Workstation
 * Exclusively plays "Amma Loser.mpeg"
 * - Module 1: 'source' with interactive Play (▶) / Pause (❚❚) icons
 * - Module 2: 'volume' vertical regulator (Default 0% / 100% Silent)
 * - Module 3: 'signal' real-time oscilloscope waveform from the song
 */
export default function AudioSynthesizerSection() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.25); // Default to 10% (0.1)

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const gainNodeRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const canvasRef = useRef(null);
  const sliderRef = useRef(null);
  const containerRef = useRef(null);
  const dataArrayRef = useRef(new Uint8Array(512));
  const isDraggingRef = useRef(false);

  // Initialize Web Audio graph connected to the song file
  const setupAudioContext = () => {
    if (!audioRef.current) return;

    if (!audioCtxRef.current) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        // Master Gain
        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(volume, ctx.currentTime);
        gainNodeRef.current = gainNode;

        // Analyser for real-time oscilloscope
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.8;
        analyserRef.current = analyser;

        // Connect: Audio Element -> MediaElementSource -> Gain -> Analyser -> Destination
        const sourceNode = ctx.createMediaElementSource(audioRef.current);
        sourceNodeRef.current = sourceNode;

        sourceNode.connect(gainNode);
        gainNode.connect(analyser);
        analyser.connect(ctx.destination);
      } catch (e) {
        console.warn('Audio Context init:', e);
      }
    }

    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  // Immediate, ultra-responsive play/pause toggle
  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    setupAudioContext();

    if (audio.paused) {
      setIsPlaying(true);
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          if (err.name !== 'AbortError') {
            console.warn('Audio play request:', err);
            setIsPlaying(false);
          }
        });
      }
    } else {
      setIsPlaying(false);
      audio.pause();
    }
  };

  // Pre-buffer audio when approaching viewport & warm up AudioContext on first user interaction
  useEffect(() => {
    const audio = audioRef.current;
    const container = containerRef.current;
    if (!audio) return;

    let hasPreloaded = false;
    let observer = null;
    if (container && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !hasPreloaded) {
            hasPreloaded = true;
            audio.preload = 'auto';
            audio.load();
            observer?.disconnect();
          }
        },
        { rootMargin: '400px 0px' }
      );
      observer.observe(container);
    }

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    // Warm up AudioContext on first page touch/click so playback starts instantaneously
    const warmUp = () => {
      setupAudioContext();
      window.removeEventListener('pointerdown', warmUp);
      window.removeEventListener('touchstart', warmUp);
      window.removeEventListener('keydown', warmUp);
    };

    window.addEventListener('pointerdown', warmUp, { once: true, passive: true });
    window.addEventListener('touchstart', warmUp, { once: true, passive: true });
    window.addEventListener('keydown', warmUp, { once: true, passive: true });

    return () => {
      observer?.disconnect();
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      window.removeEventListener('pointerdown', warmUp);
      window.removeEventListener('touchstart', warmUp);
      window.removeEventListener('keydown', warmUp);
    };
  }, []);

  // Update volume gain in real-time
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(volume, audioCtxRef.current.currentTime, 0.02);
      if (audioRef.current) {
        audioRef.current.volume = 1;
      }
    } else if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const startYRef = useRef(0);
  const startVolRef = useRef(0.85);
  const trackHeightRef = useRef(200);
  const [isHoldingTrigger, setIsHoldingTrigger] = useState(false);

  // Handle Dragging specifically when holding and pulling the trigger handle
  const handleTriggerPointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    isDraggingRef.current = true;
    setIsHoldingTrigger(true);
    startYRef.current = e.clientY;
    startVolRef.current = volume;
    
    if (sliderRef.current) {
      const rect = sliderRef.current.getBoundingClientRect();
      trackHeightRef.current = rect.height || 200;
    }

    if (e.currentTarget && e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (err) { }
    }
  };

  const handleTriggerPointerMove = (e) => {
    if (!isDraggingRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    
    const deltaY = e.clientY - startYRef.current;
    // Moving UP (negative deltaY) increases volume; moving DOWN (positive deltaY) decreases volume
    const effectiveRange = trackHeightRef.current * 0.78 || 160;
    const deltaVol = -(deltaY / effectiveRange);
    const nextVol = Math.max(0, Math.min(1, startVolRef.current + deltaVol));
    setVolume(Number(nextVol.toFixed(2)));
  };

  const handleTriggerPointerUp = (e) => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      setIsHoldingTrigger(false);
      if (e && e.currentTarget && e.currentTarget.releasePointerCapture) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch (err) { }
      }
    }
  };

  // Real-time Oscilloscope Drawing Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;

    const render = () => {
      const width = canvas.width || 1000;
      const height = canvas.height || 120;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      let bufferLength = 256;
      if (analyserRef.current && isPlaying && volume > 0) {
        bufferLength = analyserRef.current.frequencyBinCount;
        if (dataArrayRef.current.length !== bufferLength) {
          dataArrayRef.current = new Uint8Array(bufferLength);
        }
        analyserRef.current.getByteTimeDomainData(dataArrayRef.current);
      } else {
        if (dataArrayRef.current.length < bufferLength) {
          dataArrayRef.current = new Uint8Array(bufferLength);
        }
        dataArrayRef.current.fill(128, 0, bufferLength);
      }
      const dataArray = dataArrayRef.current;

      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();

      const sliceWidth = (width * 1.0) / (bufferLength - 1);
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const norm = (dataArray[i] - 128) / 128.0;
        // Vertically centered and scaled with healthy visible frequency wave
        const y = centerY + (norm * (height * 0.42));

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.stroke();
      if (isPlaying) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isPlaying, volume]);

  return (
    <div ref={containerRef} className="w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center select-none font-inter text-white">

      {/* Hidden Audio Stream Element */}
      <audio
        ref={audioRef}
        src={songFile}
        loop
        preload="metadata"
        playsInline
      />

      {/* 
        RESPONSIVE CONSOLE:
        - Mobile:
            1. GIF (Full width on top, order-1)
            2. source (order-2) + volume (order-3)
            3. signal (Full width underneath, order-4)
        - Desktop:
            Row 1: source (3 cols) + GIF (6 cols) + volume (3 cols) [ALL EXACT SAME HEIGHT]
            Row 2: signal (12 cols, full width underneath)
      */}
      <div className="grid grid-cols-2 md:grid-cols-12 gap-3 sm:gap-4 md:gap-5 w-full max-w-[340px] sm:max-w-md md:max-w-4xl lg:max-w-5xl">

        {/* ================= MODULE 1: SOURCE (Play/Pause) ================= */}
        <div className="col-span-1 order-2 md:order-1 md:col-span-3 flex flex-col">
          <span className="text-[11px] sm:text-[13px] font-medium tracking-wide text-neutral-400 mb-1.5 sm:mb-2 pl-1 text-left">
            source
          </span>
          <div
            onClick={togglePlay}
            className="w-full aspect-square md:aspect-auto md:h-[250px] lg:h-[270px] bg-[#F4F4F4] text-black rounded-2xl sm:rounded-3xl p-4 sm:p-5 md:p-6 flex flex-col justify-between cursor-pointer hover:bg-white transition-all shadow-md active:scale-[0.98] group"
          >
            {/* Top Row: Screw Dot & Play Status */}
            <div className="flex items-center justify-between">
              <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-black flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-[#F4F4F4]" />
              </div>
              <span className="text-[9px] sm:text-[11px] font-mono tracking-wider uppercase text-neutral-500 font-semibold">
                {isPlaying && volume > 0 ? 'PLAYING' : isPlaying ? 'MUTED' : 'CLICK TO PLAY'}
              </span>
            </div>

            {/* Center: CRISP PLAY (▶) / PAUSE (❚❚) ICONS */}
            <div className="flex items-center justify-center my-auto">
              {isPlaying ? (
                // Pause Icon (❚❚)
                <div className="flex items-center gap-2.5 sm:gap-3 transition-transform group-hover:scale-105">
                  <div className="w-3.5 sm:w-4 h-12 sm:h-14 bg-black rounded-sm shadow-sm" />
                  <div className="w-3.5 sm:w-4 h-12 sm:h-14 bg-black rounded-sm shadow-sm" />
                </div>
              ) : (
                // Play Icon (▶)
                <div className="w-14 sm:w-16 h-14 sm:h-16 flex items-center justify-center transition-transform group-hover:scale-105 pl-1.5">
                  <svg viewBox="0 0 24 24" className="w-full h-full fill-black">
                    <polygon points="6,3 20,12 6,21" />
                  </svg>
                </div>
              )}
            </div>

            {/* Bottom Row: Waveform & Rotary Dial */}
            <div className="flex items-center justify-between text-neutral-600">
              <div className="flex items-center gap-0.5 sm:gap-1 h-4 sm:h-5">
                {[10, 18, 14, 20, 12, 8].map((h, i) => (
                  <motion.div
                    key={i}
                    animate={isPlaying && volume > 0 ? { height: [h * 0.7, (20 - h + 6) * 0.7, h * 0.7] } : { height: 4 }}
                    transition={{ repeat: Infinity, duration: 0.6 + i * 0.15, ease: "easeInOut" }}
                    className="w-[2px] sm:w-[2.5px] bg-black rounded-full"
                  />
                ))}
              </div>

              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-neutral-300 flex items-center justify-center relative">
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#F4F4F4]" />
                <div className="absolute top-0.5 sm:top-1 w-0.5 sm:w-1 h-0.5 sm:h-1 rounded-full bg-neutral-600" />
              </div>
            </div>
          </div>
        </div>

        {/* ================= MODULE 2: VISUALIZER MUSIC GIF ================= */}
        <div className="col-span-2 order-1 md:order-2 md:col-span-6 flex flex-col mb-1.5 sm:mb-2 md:mb-0">
          <span
            className="text-2xl sm:text-3xl font-normal tracking-wide text-white mb-1.5 sm:mb-2 select-none text-center"
            style={{
              fontFamily: '"Sedgwick Ave Display", "Permanent Marker", cursive, sans-serif',
              letterSpacing: '0.04em'
            }}
          >
            My Vibe
          </span>
          <div className="w-full aspect-[16/9] sm:aspect-[2/1] md:aspect-auto md:h-[250px] lg:h-[270px] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 shadow-lg bg-neutral-950 flex items-center justify-center">
            <img
              src={musicGif}
              alt="Music Visualizer Animation"
              className="w-full h-full object-cover select-none pointer-events-none block"
              loading="eager"
            />
          </div>
        </div>

        {/* ================= MODULE 3: VOLUME ================= */}
        <div className="col-span-1 order-3 md:order-3 md:col-span-3 flex flex-col">
          <div className="flex items-center justify-between mb-1.5 sm:mb-2 px-1">
            <span className="text-[11px] sm:text-[13px] font-medium tracking-wide text-neutral-400">
              volume
            </span>
            <span className="text-[9px] sm:text-[11px] font-mono text-neutral-400">
              {Math.round(volume * 100)}%
            </span>
          </div>

          <div
            ref={sliderRef}
            className="w-full aspect-square md:aspect-auto md:h-[250px] lg:h-[270px] bg-[#F4F4F4] text-black rounded-2xl sm:rounded-3xl p-4 sm:p-5 md:p-6 flex flex-col justify-between relative overflow-hidden shadow-md select-none"
            style={{
              userSelect: 'none',
              WebkitUserSelect: 'none',
            }}
          >
            {/* Slider Regulator Track & Arrow Indicator */}
            <div className="absolute inset-y-6 sm:inset-y-8 left-3 sm:left-4 right-3 sm:right-4 flex items-center justify-between pointer-events-none">

              {/* Arrow Regulator Handle (Interactive Grab & Pull Trigger) */}
              <motion.div
                style={{
                  top: `${(1 - volume) * 82 + 9}%`,
                  touchAction: 'none',
                  userSelect: 'none',
                }}
                onPointerDown={handleTriggerPointerDown}
                onPointerMove={handleTriggerPointerMove}
                onPointerUp={handleTriggerPointerUp}
                onPointerCancel={handleTriggerPointerUp}
                className="absolute left-0 -translate-y-1/2 flex items-center pointer-events-auto cursor-ns-resize touch-none py-4 px-2 -ml-2 select-none z-20"
              >
                <div className={`w-10 sm:w-14 h-6 sm:h-8 bg-black rounded-l-md flex items-center justify-end pr-1 sm:pr-2 relative shadow-md transition-transform duration-100 ${isHoldingTrigger ? 'scale-105 shadow-lg ring-2 ring-black/20' : ''}`}>
                  <div className="w-0 h-0 border-y-[12px] sm:border-y-[16px] border-y-transparent border-l-[10px] sm:border-l-[12px] border-l-black absolute -right-[9px] sm:-right-[11px]" />
                </div>
              </motion.div>

              {/* Rhythmic Tick Mark Ruler */}
              <div className="absolute right-2 inset-y-2 flex flex-col justify-between items-end">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-[1px] sm:h-[1.5px] bg-black ${i % 3 === 0 ? 'w-3.5 sm:w-4' : 'w-2 sm:w-2.5 opacity-60'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ================= MODULE 4: SIGNAL (Full-Width Oscilloscope Monitor) ================= */}
        <div className="col-span-2 order-4 md:order-4 md:col-span-12 flex flex-col mt-0 sm:mt-1 md:mt-2">
          <span className="text-[11px] sm:text-[13px] font-medium tracking-wide text-neutral-400 mb-1.5 sm:mb-2 pl-1 text-left">
            signal
          </span>
          <div className="w-full h-24 sm:h-28 md:h-32 bg-black border border-white/25 rounded-2xl sm:rounded-3xl p-3 sm:p-4 flex flex-col justify-between relative overflow-hidden shadow-inner">
            <span className="text-[10px] sm:text-xs font-medium tracking-wide text-white/90 text-left">
              signal
            </span>

            {/* Real-time Oscilloscope Canvas */}
            <div className="w-full flex-1 flex items-center justify-center my-auto min-h-[50px]">
              <canvas
                ref={canvasRef}
                width={1000}
                height={120}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
