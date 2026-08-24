import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

import icon1 from '../icon1.png';
import icon2 from '../icon2.png';
import icon3 from '../icon3.png';
import icon4 from '../icon4.png';
import icon5 from '../icon5.png';

/**
 * Tuned Desktop Default Configuration
 */
const DEFAULT_DESKTOP_ICONS = [
  { id: 1, name: 'Icon 1 (Top-Left)', src: icon1, x: -374, y: -136, scale: 1.15, rotate: -8, size: 75 },
  { id: 2, name: 'Icon 2 (Top-Right)', src: icon2, x: 381, y: -142, scale: 1.15, rotate: 10, size: 75 },
  { id: 3, name: 'Icon 3 (Bottom-Left)', src: icon3, x: -351, y: 118, scale: 1.1, rotate: -6, size: 75 },
  { id: 4, name: 'Icon 4 (Bottom-Center)', src: icon4, x: 12, y: 138, scale: 1.15, rotate: 4, size: 75 },
  { id: 5, name: 'Icon 5 (Bottom-Right)', src: icon5, x: 326, y: 116, scale: 1.35, rotate: 8, size: 75 },
];

/**
 * Mobile Tuned Configuration
 */
const DEFAULT_MOBILE_ICONS = [
  { id: 1, name: 'Icon 1 (Top-Left)', src: icon1, x: -159, y: -92, scale: 1.2, rotate: -8, size: 55 },
  { id: 2, name: 'Icon 2 (Top-Right)', src: icon2, x: 156, y: -93, scale: 1.15, rotate: -9, size: 55 },
  { id: 3, name: 'Icon 3 (Bottom-Left)', src: icon3, x: -154, y: 91, scale: 1.3, rotate: 15, size: 55 },
  { id: 4, name: 'Icon 4 (Bottom-Center)', src: icon4, x: -2, y: 113, scale: 1.05, rotate: 4, size: 55 },
  { id: 5, name: 'Icon 5 (Bottom-Right)', src: icon5, x: 150, y: 87, scale: 1.15, rotate: -20, size: 55 },
];

const STORAGE_DESKTOP_KEY = 'portfolio_statement_icons_desktop_v2';
const STORAGE_MOBILE_KEY = 'portfolio_statement_icons_mobile_v2';

/**
 * Letter Component with Expanded Electric Blue Wave
 */
function Letter({ char, index, totalLetters, scrollYProgress }) {
  const step = 0.85 / totalLetters;
  const start = index * step * 0.85;
  const bluePeak = start + step * 1.2;
  const blueSustain = start + step * 3.2;
  const endWhite = start + step * 5.0;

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
 * Statement Section with Separate Desktop & Mobile Icon Configurations, Dual Save Buttons & Visual Editor
 */
export default function StatementSection() {
  const containerRef = useRef(null);

  // Responsive device view detection
  const [isMobileScreen, setIsMobileScreen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobileScreen(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Desktop Icons State
  const [desktopIcons, setDesktopIcons] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DESKTOP_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return DEFAULT_DESKTOP_ICONS.map((def) => {
          const item = parsed.find((p) => p.id === def.id);
          return item ? { ...def, ...item, src: def.src } : def;
        });
      }
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_DESKTOP_ICONS;
  });

  // Mobile Icons State
  const [mobileIcons, setMobileIcons] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MOBILE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return DEFAULT_MOBILE_ICONS.map((def) => {
          const item = parsed.find((p) => p.id === def.id);
          return item ? { ...def, ...item, src: def.src } : def;
        });
      }
    } catch (e) {
      console.warn(e);
    }
    return DEFAULT_MOBILE_ICONS;
  });

  // Editor Mode & Target Selection
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingTarget, setEditingTarget] = useState(isMobileScreen ? 'mobile' : 'desktop');
  const [activeIconId, setActiveIconId] = useState(1);
  const [toastMessage, setToastMessage] = useState('');

  // Keep editing target in sync with current viewport unless manually chosen
  useEffect(() => {
    if (!isEditMode) {
      setEditingTarget(isMobileScreen ? 'mobile' : 'desktop');
    }
  }, [isMobileScreen, isEditMode]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2500);
  };

  // Active Icon List based on what is being edited / displayed
  const currentIcons = isEditMode
    ? editingTarget === 'mobile'
      ? mobileIcons
      : desktopIcons
    : isMobileScreen
    ? mobileIcons
    : desktopIcons;

  const updateCurrentIconProp = (id, key, value) => {
    if (editingTarget === 'mobile') {
      setMobileIcons((prev) =>
        prev.map((icon) => (icon.id === id ? { ...icon, [key]: value } : icon))
      );
    } else {
      setDesktopIcons((prev) =>
        prev.map((icon) => (icon.id === id ? { ...icon, [key]: value } : icon))
      );
    }
  };

  // Dedicated Save Buttons
  const handleSaveDesktop = () => {
    try {
      localStorage.setItem(STORAGE_DESKTOP_KEY, JSON.stringify(desktopIcons));
      showToast('✓ Desktop Layout Saved!');
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveMobile = () => {
    try {
      localStorage.setItem(STORAGE_MOBILE_KEY, JSON.stringify(mobileIcons));
      showToast('✓ Mobile Layout Saved!');
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetDesktop = () => {
    setDesktopIcons(DEFAULT_DESKTOP_ICONS);
    localStorage.removeItem(STORAGE_DESKTOP_KEY);
    showToast('Reset Desktop to defaults');
  };

  const handleResetMobile = () => {
    setMobileIcons(DEFAULT_MOBILE_ICONS);
    localStorage.removeItem(STORAGE_MOBILE_KEY);
    showToast('Reset Mobile to defaults');
  };

  const copyConfigJSON = (target) => {
    const targetList = target === 'mobile' ? mobileIcons : desktopIcons;
    const cleanConfig = targetList.map(({ id, name, x, y, scale, rotate, size }) => ({
      id,
      name,
      x: Math.round(x),
      y: Math.round(y),
      scale: Number(scale.toFixed(2)),
      rotate: Math.round(rotate),
      size: Math.round(size),
    }));
    navigator.clipboard.writeText(JSON.stringify(cleanConfig, null, 2));
    showToast(`✓ Copied ${target.toUpperCase()} JSON!`);
  };

  const activeIcon = currentIcons.find((i) => i.id === activeIconId) || currentIcons[0];

  // Scroll offset for text wave effect
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'center 0.35'],
  });

  const statementText = "Building Intelligent Systems and Amazing Experiences";
  const words = statementText.split(' ');

  let currentOffset = 0;
  const wordOffsets = words.map((word) => {
    const offset = currentOffset;
    currentOffset += word.length;
    return offset;
  });

  return (
    <section
      ref={containerRef}
      className={`relative w-full ${isEditMode ? 'min-h-[90vh] sm:min-h-[85vh]' : 'min-h-[55vh] sm:min-h-[60vh]'} bg-black text-white flex flex-col items-center justify-center px-6 sm:px-12 md:px-16 pt-24 pb-24 sm:pt-32 sm:pb-32 select-none overflow-hidden transition-all duration-300`}
    >
      {/* ================= TOP RIGHT TOGGLE BUTTON & TOAST ================= */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-3 py-1 bg-emerald-600/90 text-white rounded-full text-xs font-semibold shadow-lg backdrop-blur"
          >
            {toastMessage}
          </motion.div>
        )}
        <button
          onClick={() => setIsEditMode(!isEditMode)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide border transition-all duration-200 shadow-lg flex items-center gap-1.5 ${
            isEditMode
              ? 'bg-blue-600 border-blue-400 text-white shadow-blue-500/30 ring-2 ring-blue-400/50'
              : 'bg-neutral-900/80 border-white/20 text-neutral-300 hover:text-white hover:border-white/40'
          }`}
        >
          <span>{isEditMode ? '🛠️ Edit Mode (ON)' : '🎨 Edit Icons'}</span>
        </button>
      </div>

      {/* ================= CENTER STATEMENT + 5 CUSTOM ICONS ================= */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-center text-center relative z-10 py-10 sm:py-14 min-h-[160px] sm:min-h-[200px]">
        
        {/* Render Active 5 Custom Icons */}
        {currentIcons.map((icon) => {
          const isSelected = isEditMode && activeIconId === icon.id;

          return (
            <motion.div
              key={`${editingTarget}-${icon.id}`}
              drag={isEditMode}
              dragMomentum={false}
              onDragStart={() => {
                if (isEditMode) setActiveIconId(icon.id);
              }}
              onDragEnd={(e, info) => {
                updateCurrentIconProp(icon.id, 'x', icon.x + info.offset.x);
                updateCurrentIconProp(icon.id, 'y', icon.y + info.offset.y);
              }}
              onClick={() => {
                if (isEditMode) setActiveIconId(icon.id);
              }}
              animate={
                isEditMode
                  ? {
                      x: icon.x,
                      y: icon.y,
                      rotate: icon.rotate,
                      scale: isSelected ? icon.scale * 1.05 : icon.scale,
                    }
                  : {
                      x: icon.x,
                      y: [icon.y - 5, icon.y + 5, icon.y - 5],
                      rotate: [icon.rotate - 2, icon.rotate + 2, icon.rotate - 2],
                      scale: icon.scale,
                    }
              }
              transition={
                isEditMode
                  ? { type: 'spring', stiffness: 400, damping: 30 }
                  : {
                      y: { duration: 4 + (icon.id % 3) * 0.6, repeat: Infinity, ease: 'easeInOut' },
                      rotate: { duration: 4.5 + (icon.id % 2) * 0.8, repeat: Infinity, ease: 'easeInOut' },
                      scale: { duration: 0.2 },
                    }
              }
              whileHover={!isEditMode ? { scale: icon.scale * 1.15, rotate: icon.rotate } : {}}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: icon.size,
                height: icon.size,
                marginLeft: -icon.size / 2,
                marginTop: -icon.size / 2,
                zIndex: isSelected ? 40 : 20,
              }}
              className={`select-none ${
                isEditMode
                  ? 'cursor-grab active:cursor-grabbing pointer-events-auto'
                  : 'cursor-pointer pointer-events-auto'
              } filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)] hover:drop-shadow-[0_16px_32px_rgba(0,102,255,0.4)] transition-shadow duration-300`}
              title={`${icon.name} - ${isEditMode ? 'Drag to reposition' : ''}`}
            >
              {/* Highlight bounding frame when editing */}
              {isEditMode && isSelected && (
                <div className={`absolute -inset-2 border-2 border-dashed ${editingTarget === 'mobile' ? 'border-purple-400' : 'border-blue-400'} rounded-xl pointer-events-none animate-pulse`} />
              )}

              {/* Custom Icon Image without background */}
              <img
                src={icon.src}
                alt={icon.name}
                className="w-full h-full object-contain pointer-events-none select-none block"
                draggable={false}
              />
            </motion.div>
          );
        })}

        {/* Center Headline */}
        <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-5xl font-extrabold tracking-tight font-inter leading-[1.25] sm:leading-[1.2] max-w-3xl text-center pointer-events-none relative z-10">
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

      {/* ================= EDIT MODE TOOLBAR HUD (Positioned Cleanly Down Below the Icons) ================= */}
      {isEditMode && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mt-28 sm:mt-32 w-full max-w-[340px] sm:max-w-[420px] mx-auto z-30 bg-neutral-950/95 backdrop-blur-xl border border-white/20 rounded-2xl p-4 sm:p-5 shadow-2xl text-xs space-y-3.5"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="font-bold text-white tracking-wide text-sm flex items-center gap-1.5">
              <span>✨ Icon Visual Editor</span>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => copyConfigJSON(editingTarget)}
                className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-md text-[11px] font-medium transition-colors"
                title="Copy current JSON config"
              >
                📋 Copy JSON
              </button>
              <button
                onClick={editingTarget === 'mobile' ? handleResetMobile : handleResetDesktop}
                className="px-2.5 py-1 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/40 rounded-md text-[11px] font-medium transition-colors"
                title="Reset active layout"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Target Layout Switcher (Desktop vs Mobile) */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-neutral-300 text-[11px]">
              <span>Editing Target Layout:</span>
              <span className="font-bold text-blue-400 uppercase tracking-wider">{editingTarget}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 bg-neutral-900/90 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => setEditingTarget('desktop')}
                className={`py-1.5 px-2 rounded-lg font-semibold text-xs transition-all flex items-center justify-center gap-1.5 ${
                  editingTarget === 'desktop'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                🖥️ Desktop
              </button>
              <button
                onClick={() => setEditingTarget('mobile')}
                className={`py-1.5 px-2 rounded-lg font-semibold text-xs transition-all flex items-center justify-center gap-1.5 ${
                  editingTarget === 'mobile'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                📱 Mobile
              </button>
            </div>
          </div>

          {/* DUAL SAVE BUTTONS */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={handleSaveDesktop}
              className="w-full py-2 px-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1 border border-blue-400/40 active:scale-95"
            >
              💾 Save Desktop
            </button>
            <button
              onClick={handleSaveMobile}
              className="w-full py-2 px-2.5 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1 border border-purple-400/40 active:scale-95"
            >
              💾 Save Mobile
            </button>
          </div>

          {/* Icon Selector Tabs */}
          <div className="flex items-center gap-1 bg-neutral-900/80 p-1 rounded-lg border border-white/10 overflow-x-auto">
            {currentIcons.map((icon) => (
              <button
                key={icon.id}
                onClick={() => setActiveIconId(icon.id)}
                className={`flex-1 py-1 px-2 rounded-md font-medium text-[11px] transition-all whitespace-nowrap ${
                  activeIconId === icon.id
                    ? editingTarget === 'mobile'
                      ? 'bg-purple-600 text-white shadow'
                      : 'bg-blue-600 text-white shadow'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                #{icon.id}
              </button>
            ))}
          </div>

          <div className="text-[11px] text-neutral-400">
            Selected: <span className="font-semibold text-white">{activeIcon.name}</span>
            <p className="text-[10px] text-blue-400 mt-0.5">
              💡 Drag & drop the selected icon directly above to reposition it!
            </p>
          </div>

          {/* Scale Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-neutral-300">
              <span>Scale:</span>
              <span className="font-mono text-white">{activeIcon.scale.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="2.5"
              step="0.05"
              value={activeIcon.scale}
              onChange={(e) => updateCurrentIconProp(activeIcon.id, 'scale', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Rotation Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-neutral-300">
              <span>Rotate Angle:</span>
              <span className="font-mono text-white">{Math.round(activeIcon.rotate)}°</span>
            </div>
            <input
              type="range"
              min="-180"
              max="180"
              step="1"
              value={activeIcon.rotate}
              onChange={(e) => updateCurrentIconProp(activeIcon.id, 'rotate', parseInt(e.target.value))}
              className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Base Size (px) */}
          <div className="space-y-1">
            <div className="flex justify-between text-neutral-300">
              <span>Base Size (px):</span>
              <span className="font-mono text-white">{activeIcon.size}px</span>
            </div>
            <input
              type="range"
              min="25"
              max="180"
              step="2"
              value={activeIcon.size}
              onChange={(e) => updateCurrentIconProp(activeIcon.id, 'size', parseInt(e.target.value))}
              className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Coordinate Readouts */}
          <div className="flex items-center justify-between pt-1 border-t border-white/10 text-neutral-400 font-mono text-[10px]">
            <span>X: {Math.round(activeIcon.x)}px</span>
            <span>Y: {Math.round(activeIcon.y)}px</span>
            <button
              onClick={() => {
                updateCurrentIconProp(activeIcon.id, 'x', 0);
                updateCurrentIconProp(activeIcon.id, 'y', 0);
              }}
              className="text-neutral-400 hover:text-white underline"
            >
              Center Icon
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}
