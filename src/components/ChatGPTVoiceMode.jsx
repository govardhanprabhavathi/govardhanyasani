import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Volume2,
  VolumeX
} from 'lucide-react';

/**
 * Exact ChatGPT-Style 3D Blue Luminous Voice Orb: "Friday"
 * 
 * Features:
 * - Ultra-smooth, slow, and heavily blurred blue and white mixed fluid waves.
 * - Seamlessly blended into the 3D spherical orb (zero harsh edges or rapid movement).
 * - Multi-directional drifting (Left->Right, Diagonal, Top->Bottom, Right->Left).
 * - Hypnotic, calm, and premium aura.
 */
export default function ChatGPTVoiceMode({
  isOpen,
  agentState, // 'idle' | 'listening' | 'thinking' | 'speaking'
  interimTranscript,
  isVoiceMuted,
  onToggleListening,
  onToggleMute,
  onClose,
  onSwitchToText
}) {
  const isListening = agentState === 'listening';
  const isSpeaking = agentState === 'speaking';
  const isThinking = agentState === 'thinking';
  const isActive = isListening || isSpeaking || isThinking;

  // Lock body scroll when voice mode is open
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow || 'unset';
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-[9999999] bg-black/95 backdrop-blur-3xl flex flex-col justify-between items-center p-6 sm:p-8 font-inter select-none"
      >
        {/* Top Header: Friday Title */}
        <div className="w-full max-w-md flex items-center justify-center pt-3">
          <div className="flex flex-col items-center">
            <span className="text-sm font-semibold tracking-wide text-white/90">Friday</span>
            <span className="text-[11px] text-zinc-500 font-normal">Govardhan's Assistant</span>
          </div>
        </div>

        {/* 
          CENTER: COMPACT 3D BLUE SPHERICAL ORB (FRIDAY)
          With Ultra-Smooth, Blurred Multi-Directional Blue & White Flowing Waves
        */}
        <div className="relative flex flex-col items-center justify-center my-auto">
          
          {/* Soft Diffuse Ambient Aura */}
          <motion.div
            className="absolute rounded-full pointer-events-none blur-3xl"
            style={{
              width: '240px',
              height: '240px',
              background: 'radial-gradient(circle, rgba(37, 99, 235, 0.4) 0%, rgba(96, 165, 250, 0.18) 45%, transparent 70%)'
            }}
            animate={
              isSpeaking
                ? { scale: [1, 1.2, 1.08, 1.22, 1], opacity: [0.55, 0.85, 0.6, 0.9, 0.55] }
                : isListening
                ? { scale: [1, 1.12, 1], opacity: [0.45, 0.75, 0.45] }
                : { scale: [0.96, 1.03, 0.96], opacity: [0.3, 0.48, 0.3] }
            }
            transition={{ duration: isSpeaking ? 3.5 : 5, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* 
            THE 3D BLUE LIGHT SPHERE (Friday)
          */}
          <motion.div
            initial={{ scale: 0.4, y: 80, opacity: 0 }}
            animate={{
              scale: isSpeaking
                ? [1, 1.05, 0.99, 1.06, 1]
                : isListening
                ? [1, 1.03, 1]
                : isThinking
                ? [0.98, 1.02, 0.98]
                : [1, 1.015, 1],
              y: 0,
              opacity: 1
            }}
            transition={{
              scale: {
                duration: isSpeaking ? 2.8 : isThinking ? 2.0 : 4.5,
                repeat: Infinity,
                ease: 'easeInOut'
              },
              y: { type: 'spring', damping: 24, stiffness: 220 },
              opacity: { duration: 0.35 }
            }}
            onClick={onToggleListening}
            className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 rounded-full cursor-pointer overflow-hidden flex items-center justify-center transition-transform"
            style={{
              background: 'radial-gradient(circle at 35% 28%, #1e40af 0%, #1d4ed8 30%, #2563eb 60%, #1e3a8a 85%, #0f172a 100%)',
              boxShadow: '0 0 50px rgba(37, 99, 235, 0.5), inset -10px -10px 30px rgba(0, 0, 0, 0.7), inset 10px 10px 24px rgba(255, 255, 255, 0.5)'
            }}
          >
            {/* 
              WAVE LAYER 1: Deep Soft-Blurred Blue & White Liquid Wave
              Slowly sweeps horizontally and diagonally across the orb
            */}
            <motion.div
              className="absolute inset-[-50%] rounded-full pointer-events-none blur-xl mix-blend-screen"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.75) 0%, rgba(147, 197, 253, 0.6) 35%, rgba(59, 130, 246, 0.35) 60%, transparent 80%)'
              }}
              animate={
                isActive
                  ? {
                      x: ['-45%', '45%', '25%', '-25%', '-45%'],
                      y: ['-25%', '25%', '-45%', '45%', '-25%'],
                      rotate: [0, 90, 180, 270, 360],
                      opacity: isSpeaking ? [0.6, 0.85, 0.65, 0.9, 0.6] : [0.45, 0.75, 0.45]
                    }
                  : {
                      x: ['-20%', '20%', '-20%'],
                      y: ['-15%', '15%', '-15%'],
                      rotate: [0, 180, 360],
                      opacity: [0.3, 0.48, 0.3]
                    }
              }
              transition={{
                duration: isSpeaking ? 7.5 : isListening ? 9.5 : 15,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />

            {/* 
              WAVE LAYER 2: Secondary Blurred Pure White Aurora Wave
              Slowly flows counter-directionally (Top-Right -> Bottom-Left)
            */}
            <motion.div
              className="absolute inset-[-40%] rounded-full pointer-events-none blur-2xl mix-blend-overlay"
              style={{
                background: 'linear-gradient(135deg, transparent 20%, rgba(255, 255, 255, 0.85) 48%, rgba(96, 165, 250, 0.5) 65%, transparent 85%)'
              }}
              animate={
                isActive
                  ? {
                      x: ['40%', '-40%', '-20%', '20%', '40%'],
                      y: ['-40%', '40%', '20%', '-20%', '-40%'],
                      rotate: [360, 270, 180, 90, 0],
                      opacity: isSpeaking ? [0.55, 0.8, 0.5, 0.85, 0.55] : [0.35, 0.65, 0.35]
                    }
                  : {
                      x: ['15%', '-15%', '15%'],
                      y: ['-15%', '15%', '-15%'],
                      rotate: [360, 0],
                      opacity: [0.25, 0.4, 0.25]
                    }
              }
              transition={{
                duration: isSpeaking ? 8.5 : isListening ? 11 : 18,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.6
              }}
            />

            {/* 
              WAVE LAYER 3: Soft Ambient Inner Glow (Seamlessly blends waves into sphere core)
            */}
            <motion.div
              className="absolute inset-0 rounded-full opacity-50 mix-blend-soft-light blur-md pointer-events-none"
              style={{
                background: 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.8) 0%, rgba(59, 130, 246, 0.6) 50%, transparent 85%)'
              }}
              animate={{
                scale: isSpeaking ? [0.94, 1.1, 0.94] : [0.96, 1.04, 0.96],
                opacity: isSpeaking ? [0.45, 0.7, 0.45] : [0.3, 0.45, 0.3]
              }}
              transition={{
                duration: isSpeaking ? 4.5 : 7,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />

            {/* 
              LAYER 4: Pinned 3D Specular Highlight (Maintains Glass Spherical Form)
            */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(circle at 32% 26%, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.15) 24%, transparent 50%)'
              }}
            />
          </motion.div>

          {/* Live Status Under Orb */}
          <div className="mt-8 text-center max-w-sm px-4 h-8 flex items-center justify-center">
            {interimTranscript ? (
              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm font-medium text-white/90 italic drop-shadow"
              >
                "{interimTranscript}..."
              </motion.p>
            ) : (
              <p className="text-xs sm:text-sm text-zinc-400 font-normal">
                {isSpeaking
                  ? "Friday is speaking..."
                  : isListening
                  ? "Friday is listening..."
                  : isThinking
                  ? "Friday is thinking..."
                  : "Tap Friday to speak"}
              </p>
            )}
          </div>
        </div>

        {/* 
          BOTTOM CONTROL DOCK
        */}
        <div className="w-full max-w-md flex items-center justify-between gap-3 z-10 pb-3">
          {/* Pill Prompt Button (Switches to Text Mode) */}
          <button
            type="button"
            onClick={onSwitchToText}
            className="flex-1 h-14 rounded-full bg-zinc-900/90 hover:bg-zinc-800 border border-white/10 px-5 flex items-center space-x-3 text-zinc-400 hover:text-white transition cursor-pointer shadow-lg"
          >
            <Plus className="w-5 h-5 text-white/80" strokeWidth={2.5} />
            <span className="text-sm font-normal text-zinc-400 truncate">Ask Friday...</span>
          </button>

          {/* Mic Mute / Unmute Button */}
          <button
            type="button"
            onClick={onToggleMute}
            title={isVoiceMuted ? "Unmute Voice" : "Mute Voice"}
            className={`w-14 h-14 rounded-full flex items-center justify-center border transition shadow-lg cursor-pointer ${
              isVoiceMuted
                ? 'bg-red-500/20 border-red-500/40 text-red-400'
                : 'bg-zinc-900/90 border-white/10 text-white/80 hover:text-white hover:bg-zinc-800'
            }`}
          >
            {isVoiceMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </button>

          {/* Solid White Circular Close / Exit Button */}
          <button
            type="button"
            onClick={onClose}
            title="Exit Voice Mode"
            className="w-14 h-14 rounded-full bg-white hover:bg-zinc-200 text-black flex items-center justify-center transition shadow-2xl cursor-pointer"
          >
            <X className="w-6 h-6 text-black" strokeWidth={2.4} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
