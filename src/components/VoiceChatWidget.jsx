import React, { useState, useRef, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Send,
  Plus,
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Key
} from 'lucide-react';
import { useVoiceAgent } from '../hooks/useVoiceAgent';
import { getActiveGeminiKey, saveGeminiKey } from '../services/aiAgentService';
import ChatGPTVoiceMode from './ChatGPTVoiceMode';

const loadDotCharacterButton = () => import('./DotCharacterButton');
const DotCharacterButton = lazy(loadDotCharacterButton);
const DotCharacter3DCanvas = lazy(() =>
  loadDotCharacterButton().then((mod) => ({ default: mod.DotCharacter3DCanvas }))
);

// Short, punchy 4 capsule prompts mapped to full conversational queries
const CAPSULE_PROMPTS = [
  { label: "Top AI Projects", query: "What are Govardhan's top AI projects?" },
  { label: "FisherBowl Triage", query: "Tell me about FisherBowl email triage" },
  { label: "AirMouse 2.0", query: "How does AirMouse gesture control work?" },
  { label: "Contact / Hire", query: "How can I contact or hire Govardhan?" }
];

/**
 * Lightweight Markdown Parser: converts **bold**, *italics*, `code`, and list bullets into styled React elements
 */
function FormattedMessage({ text, isUser }) {
  if (!text) return null;
  if (isUser) {
    return <p className="whitespace-pre-wrap">{text}</p>;
  }

  // Parse inline markdown tokens
  const renderInline = (str) => {
    const parts = [];
    const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
    let lastIdx = 0;
    let match;

    while ((match = regex.exec(str)) !== null) {
      if (match.index > lastIdx) {
        parts.push(str.substring(lastIdx, match.index));
      }
      const token = match[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        parts.push(
          <strong key={match.index} className="font-bold text-white">
            {token.slice(2, -2)}
          </strong>
        );
      } else if (token.startsWith('*') && token.endsWith('*')) {
        parts.push(
          <em key={match.index} className="italic text-sky-200">
            {token.slice(1, -1)}
          </em>
        );
      } else if (token.startsWith('`') && token.endsWith('`')) {
        parts.push(
          <code key={match.index} className="px-1.5 py-0.5 rounded bg-blue-500/20 font-mono text-[11px] text-sky-300 font-semibold">
            {token.slice(1, -1)}
          </code>
        );
      }
      lastIdx = regex.lastIndex;
    }

    if (lastIdx < str.length) {
      parts.push(str.substring(lastIdx));
    }

    return parts;
  };

  const lines = text.split('\n');

  return (
    <div className="space-y-1.5">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={lineIdx} className="h-1" />;
        }

        // Bullet list item
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={lineIdx} className="flex items-start space-x-2 pl-1">
              <span className="text-sky-400 font-bold leading-relaxed">•</span>
              <span className="flex-1 leading-relaxed">{renderInline(trimmed.substring(2))}</span>
            </div>
          );
        }

        // Numbered list item e.g. "1. "
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          return (
            <div key={lineIdx} className="flex items-start space-x-2 pl-1">
              <span className="text-sky-400 font-bold text-xs leading-relaxed">{numMatch[1]}.</span>
              <span className="flex-1 leading-relaxed">{renderInline(numMatch[2])}</span>
            </div>
          );
        }

        return (
          <p key={lineIdx} className="leading-relaxed">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
}

export default function VoiceChatWidget({ isRevealed = true }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const {
    messages,
    agentState,
    isVoiceMode,
    interimTranscript,
    isVoiceMuted,
    isSupported,
    isWakeWordEnabled,
    isWakeListening,
    wakePermissionDenied,
    sendMessage,
    startListening,
    toggleVoiceMode,
    exitVoiceMode,
    stopSpeaking,
    toggleVoiceMute,
    clearChat,
    toggleWakeWord,
    syncWakeWordListener
  } = useVoiceAgent({
    onWakeActivate: () => setIsOpen(true)
  });

  // Sync background "Hey Dot" wake-word listener whenever widget state changes
  useEffect(() => {
    syncWakeWordListener(isRevealed && !isOpen && !isVoiceMode);
  }, [isRevealed, isOpen, isVoiceMode, syncWakeWordListener]);

  // Scroll to bottom of chat in text mode
  useEffect(() => {
    if (isOpen && !isVoiceMode) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, interimTranscript, agentState, isOpen, isVoiceMode]);

  // Focus input on open in text mode
  useEffect(() => {
    if (isOpen && !isVoiceMode) {
      setTimeout(() => inputRef.current?.focus(), 250);
    }
  }, [isOpen, isVoiceMode]);

  // Lock background page scroll when assistant or voice mode is open
  useEffect(() => {
    if (isOpen) {
      const originalBodyOverflow = document.body.style.overflow;
      const originalHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalBodyOverflow || 'unset';
        document.documentElement.style.overflow = originalHtmlOverflow || 'unset';
      };
    }
  }, [isOpen]);

  // Submit Text (Silent text-only response)
  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!inputText.trim() || agentState === 'thinking') return;
    sendMessage(inputText.trim(), false); // isVoice = false (text-only)
    setInputText('');
  };

  // Click Capsule (Silent text-only response)
  const handleCapsuleClick = (query) => {
    sendMessage(query, false); // isVoice = false (text-only)
  };

  const hasUserMessages = messages.some(m => m.sender === 'user');

  // Prefetch 3D Dot chunk while preloader runs so entrance wave has zero network/parse stall
  useEffect(() => {
    const timer = setTimeout(() => {
      loadDotCharacterButton();
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* 
        1. FULLSCREEN CHATGPT-STYLE VOICE MODE:
        Entire screen goes dark/blurred, fluid luminous sphere raises up and reacts realistically
      */}
      <ChatGPTVoiceMode
        isOpen={isOpen && isVoiceMode}
        agentState={agentState}
        interimTranscript={interimTranscript}
        isVoiceMuted={isVoiceMuted}
        onToggleListening={toggleVoiceMode}
        onToggleMute={toggleVoiceMute}
        onClose={() => {
          stopSpeaking();
          exitVoiceMode();
          setIsOpen(false);
        }}
        onSwitchToText={() => {
          exitVoiceMode();
        }}
      />

      {/* 
        2. BACKDROP OVERLAY FOR TEXT MODE:
        Prevents hero gridlines and underlying elements from bleeding over the assistant
      */}
      <AnimatePresence>
        {isOpen && !isVoiceMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              stopSpeaking();
              exitVoiceMode();
              setIsOpen(false);
            }}
            className="fixed inset-0 z-[999998] bg-black/60 backdrop-blur-sm cursor-pointer"
          />
        )}
      </AnimatePresence>

      {/* 
        3. COLLAPSED FLOATING TRIGGER: Cute 3D plush animated blue Dot character
      */}
      <AnimatePresence>
        {!isOpen && isRevealed && (
          <Suspense fallback={null}>
            <DotCharacterButton
              onClick={() => setIsOpen(true)}
              isWakeActive={isWakeWordEnabled && isWakeListening}
            />
          </Suspense>
        )}
      </AnimatePresence>

      {/* 
        4. EXPANDED DOTS-THEMED TEXT ASSISTANT SHEET (Blue-to-Black Atmospheric UI)
      */}
      <AnimatePresence>
        {isOpen && !isVoiceMode && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 340 }}
            className="fixed bottom-0 left-0 right-0 w-full z-[999999] max-w-2xl mx-auto flex flex-col justify-end pointer-events-auto font-inter"
          >
            <div className="relative w-full bg-black text-white rounded-t-[30px] sm:rounded-t-[36px] shadow-[0_-24px_80px_rgba(0,102,255,0.28)] border-t border-white/15 flex flex-col max-h-[86vh] overflow-hidden">

              {/* Top Electric Azure-Blue to Pure Black Atmospheric Gradient Backdrop */}
              <div
                className={`absolute top-0 left-0 right-0 pointer-events-none transition-all duration-500 ${
                  hasUserMessages ? 'h-28 opacity-75' : 'h-[330px] sm:h-[360px] opacity-100'
                }`}
                style={{
                  background:
                    'radial-gradient(125% 90% at 50% 0%, #1493FF 0%, #006BFF 34%, #002F87 64%, rgba(0, 0, 0, 0) 100%)',
                }}
              />

              {/* Minimalist Header Bar */}
              <div className="relative z-10 px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between select-none">
                <div className="flex items-center space-x-2.5">
                  <button
                    type="button"
                    onClick={() => setShowOptions((prev) => !prev)}
                    title="Options"
                    className="w-9 h-9 rounded-full bg-black/35 hover:bg-black/55 border border-white/15 text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <svg viewBox="0 0 18 18" className="w-4 h-4" fill="none">
                      <path d="M3 6.5H15M3 11.5H10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                  {hasUserMessages ? (
                    <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-black/35 border border-white/15">
                      <span className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
                      <span className="text-xs sm:text-sm font-semibold tracking-tight text-white">Dot</span>
                    </div>
                  ) : (
                    isSupported && (
                      <button
                        type="button"
                        onClick={toggleWakeWord}
                        title={
                          wakePermissionDenied
                            ? 'Microphone access blocked — allow microphone in browser settings'
                            : isWakeWordEnabled
                              ? 'Disable "Hey Dot" hands-free wake word'
                              : 'Enable "Hey Dot" hands-free wake word'
                        }
                        className={`flex items-center space-x-2 px-3 py-1 rounded-full border text-xs font-medium transition cursor-pointer ${
                          isWakeWordEnabled
                            ? 'bg-sky-500/20 border-sky-400/45 text-sky-100 hover:bg-sky-500/30'
                            : 'bg-black/35 border-white/15 text-zinc-200 hover:bg-black/55'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isWakeWordEnabled
                              ? 'bg-sky-400 animate-pulse shadow-[0_0_8px_rgba(56,189,248,0.9)]'
                              : wakePermissionDenied
                                ? 'bg-rose-400'
                                : 'bg-zinc-400'
                          }`}
                        />
                        <span>
                          {wakePermissionDenied
                            ? 'Mic Blocked'
                            : isWakeWordEnabled
                              ? 'Hey Dot On'
                              : 'Enable Hey Dot'}
                        </span>
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    exitVoiceMode();
                    setIsOpen(false);
                  }}
                  title="Close"
                  className="w-9 h-9 rounded-full bg-black/35 hover:bg-black/55 border border-white/15 text-white flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Welcome Showcase ("Meet Dot") OR Active Message Stream */}
              {!hasUserMessages ? (
                <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-1 pb-5 select-none">
                  {/* Floating Sky-Blue Thought Bubble */}
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="relative mb-1 flex flex-col items-center"
                  >
                    <div className="px-4 py-1.5 rounded-full bg-[#38BDF8]/30 border border-white/25 text-white text-xs sm:text-[13px] font-medium shadow-[0_8px_24px_rgba(0,40,120,0.3)]">
                      I can walk you through Govardhan's builds
                    </div>
                    <span className="w-2 h-2 rounded-full bg-[#38BDF8]/35 border border-white/20 mt-1" />
                  </motion.div>

                  {/* 3D Plush Rounded-Triangle Dot Mascot */}
                  <div className="w-36 h-36 sm:w-40 sm:h-40 pointer-events-none overflow-visible">
                    <Suspense fallback={null}>
                      <DotCharacter3DCanvas variant="white" isHovered={agentState === 'thinking'} />
                    </Suspense>
                  </div>

                  {/* Meet Dot Title & Subtitle */}
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
                    Meet Dot
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300/90 max-w-sm mt-1.5 leading-relaxed">
                    Govardhan's always-on AI assistant—ready to help you explore his AI systems, code, and projects.
                  </p>
                </div>
              ) : (
                <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 py-3 space-y-3 custom-scrollbar-dark text-[13px] sm:text-sm max-h-[48vh] min-h-[160px]">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[78%] px-4 py-3 leading-relaxed select-text ${
                          msg.sender === 'user'
                            ? 'bg-white text-black font-medium rounded-2xl rounded-br-sm shadow-[0_4px_16px_rgba(255,255,255,0.12)]'
                            : 'bg-white/[0.08] border border-white/[0.12] text-zinc-100 rounded-2xl rounded-bl-sm shadow-sm'
                        }`}
                      >
                        <FormattedMessage text={msg.text} isUser={msg.sender === 'user'} />
                      </div>
                    </div>
                  ))}

                  {/* Thinking Indicator */}
                  {agentState === 'thinking' && (
                    <div className="flex justify-start">
                      <div className="px-4 py-3 rounded-2xl bg-white/[0.08] border border-white/[0.12] text-sky-400 flex items-center space-x-1.5">
                        <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}

              {/* 4 Capsule Prompts */}
              <div className="relative z-10 px-4 sm:px-6 py-2.5 bg-black/80 border-t border-white/[0.08] overflow-x-auto whitespace-nowrap no-scrollbar flex items-center space-x-2">
                {CAPSULE_PROMPTS.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleCapsuleClick(item.query)}
                    disabled={agentState === 'thinking'}
                    className="inline-flex items-center px-3.5 py-1.5 text-xs font-medium bg-white/[0.09] hover:bg-white/[0.18] border border-white/[0.14] active:scale-95 text-white rounded-full transition-all shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Bottom Input Dock: Pure Black & Bold White Pill Action */}
              <div className="relative z-10 p-3 sm:p-4 bg-black">
                <form
                  onSubmit={handleSubmit}
                  className="relative w-full bg-[#101218] border border-white/15 rounded-full p-1.5 sm:p-2 flex items-center space-x-2 shadow-[0_12px_32px_rgba(0,0,0,0.85)]"
                >
                  {/* Left Plus Action Button */}
                  <button
                    type="button"
                    onClick={() => setShowOptions(prev => !prev)}
                    title="Options"
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 transition cursor-pointer select-none"
                  >
                    <Plus className="w-4 h-4 text-white" strokeWidth={2.5} />
                  </button>

                  {/* Input Text Field */}
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Ask Dot about AI, projects or skills..."
                    disabled={agentState === 'thinking'}
                    className="flex-1 bg-transparent border-none text-xs sm:text-[13px] text-white placeholder-zinc-400 outline-none px-2"
                  />

                  {/* Right Action: Solid White Pill Circle with Mic or Send */}
                  {inputText.trim() ? (
                    <button
                      type="submit"
                      disabled={agentState === 'thinking'}
                      title="Send text message"
                      className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shrink-0 hover:bg-zinc-200 transition cursor-pointer select-none shadow-md"
                    >
                      <Send className="w-4 h-4 text-black" strokeWidth={2.5} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startListening()}
                      title="Start Fullscreen Voice Conversation"
                      className="w-9 h-9 rounded-full bg-white text-black hover:bg-zinc-200 flex items-center justify-center shrink-0 transition select-none shadow-md cursor-pointer"
                    >
                      <Mic className="w-4 h-4 text-black" strokeWidth={2.5} />
                    </button>
                  )}
                </form>
              </div>

              {/* Plus Menu Popup */}
              <AnimatePresence>
                {showOptions && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute bottom-20 left-5 bg-[#12141c] border border-white/15 rounded-2xl p-1.5 shadow-2xl flex flex-col space-y-1 z-50 text-xs text-zinc-200"
                  >
                    <button
                      onClick={() => {
                        clearChat();
                        setShowOptions(false);
                      }}
                      className="px-3 py-2 text-left hover:bg-white/10 rounded-xl flex items-center space-x-2 transition cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
                      <span>New Conversation</span>
                    </button>

                    <button
                      onClick={() => {
                        toggleVoiceMute();
                        setShowOptions(false);
                      }}
                      className="px-3 py-2 text-left hover:bg-white/10 rounded-xl flex items-center space-x-2 transition cursor-pointer"
                    >
                      {isVoiceMuted ? <Volume2 className="w-3.5 h-3.5 text-zinc-400" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-400" />}
                      <span>{isVoiceMuted ? "Unmute Voice" : "Mute Voice"}</span>
                    </button>

                    {isSupported && (
                      <button
                        onClick={() => {
                          toggleWakeWord();
                          setShowOptions(false);
                        }}
                        className="px-3 py-2 text-left hover:bg-white/10 rounded-xl flex items-center space-x-2 transition cursor-pointer"
                      >
                        <Mic className={`w-3.5 h-3.5 ${isWakeWordEnabled ? 'text-sky-400' : 'text-zinc-400'}`} />
                        <span>{isWakeWordEnabled ? 'Hey Dot Wake Word: On' : 'Hey Dot Wake Word: Off'}</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setShowOptions(false);
                        const currentKey = getActiveGeminiKey();
                        const newKey = window.prompt("Enter Google Gemini API Key (or leave blank to use built-in engine):", currentKey || '');
                        if (newKey !== null) {
                          saveGeminiKey(newKey);
                          alert(newKey.trim() ? "Gemini API key saved! Live LLM reasoning enabled." : "Using built-in knowledge engine.");
                        }
                      }}
                      className="px-3 py-2 text-left hover:bg-blue-500/15 rounded-xl flex items-center space-x-2 transition cursor-pointer text-sky-400"
                    >
                      <Key className="w-3.5 h-3.5" />
                      <span>Update Gemini API Key</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
