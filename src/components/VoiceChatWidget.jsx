import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Mic,
  Send,
  Plus,
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Key
} from 'lucide-react';
import { useVoiceAgent } from '../hooks/useVoiceAgent';
import { getActiveGeminiKey, saveGeminiKey } from '../services/aiAgentService';
import ChatGPTVoiceMode from './ChatGPTVoiceMode';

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
          <strong key={match.index} className="font-bold text-zinc-950">
            {token.slice(2, -2)}
          </strong>
        );
      } else if (token.startsWith('*') && token.endsWith('*')) {
        parts.push(
          <em key={match.index} className="italic text-zinc-800">
            {token.slice(1, -1)}
          </em>
        );
      } else if (token.startsWith('`') && token.endsWith('`')) {
        parts.push(
          <code key={match.index} className="px-1.5 py-0.5 rounded bg-zinc-200/90 font-mono text-[11px] text-blue-600 font-semibold">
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
              <span className="text-blue-500 font-bold leading-relaxed">•</span>
              <span className="flex-1 leading-relaxed">{renderInline(trimmed.substring(2))}</span>
            </div>
          );
        }

        // Numbered list item e.g. "1. "
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          return (
            <div key={lineIdx} className="flex items-start space-x-2 pl-1">
              <span className="text-blue-500 font-bold text-xs leading-relaxed">{numMatch[1]}.</span>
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
    sendMessage,
    startListening,
    toggleVoiceMode,
    exitVoiceMode,
    stopSpeaking,
    toggleVoiceMute,
    clearChat
  } = useVoiceAgent();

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
        3. COLLAPSED FLOATING TRIGGER: Pops up smoothly ONLY after entering the hero section
      */}
      <AnimatePresence>
        {!isOpen && isRevealed && (
          <aside aria-label="AI Assistant" className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[9999] font-inter">
            <motion.button
              initial={{ scale: 0, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 20, stiffness: 260, delay: 0.3 }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setIsOpen(true)}
              aria-label="Open Chat with Govardhan AI"
              className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white text-black shadow-[0_8px_30px_rgba(0,0,0,0.6)] cursor-pointer select-none"
            >
              <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 text-black" strokeWidth={2.2} />
            </motion.button>
          </aside>
        )}
      </AnimatePresence>

      {/* 
        4. EXPANDED LIGHT-THEME TEXT ASSISTANT SHEET (When not in full voice mode)
      */}
      <AnimatePresence>
        {isOpen && !isVoiceMode && (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 340 }}
            className="fixed bottom-0 left-0 right-0 w-full z-[999999] max-w-4xl mx-auto flex flex-col justify-end pointer-events-auto font-inter"
          >
            <div className="w-full bg-white text-zinc-900 rounded-t-[28px] sm:rounded-t-[36px] shadow-[0_-25px_60px_rgba(0,0,0,0.35)] border-t border-zinc-200/90 flex flex-col max-h-[82vh] overflow-hidden">
              
              {/* Header Bar (Light Theme) */}
              <div className="px-5 py-3.5 bg-zinc-50 border-b border-zinc-200/80 flex items-center justify-between select-none">
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded-full bg-zinc-900 text-white flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-zinc-900 tracking-tight">Friday</h3>
                    <p className="text-[10px] text-zinc-500 font-medium">Govardhan's Assistant</p>
                  </div>
                </div>

                {/* Header Controls (Clean & Minimal: Close Button Only) */}
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => {
                      stopSpeaking();
                      exitVoiceMode();
                      setIsOpen(false);
                    }}
                    title="Close"
                    className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60 rounded-xl transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Text Message Stream */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5 custom-scrollbar text-[13px] sm:text-sm max-h-[50vh] min-h-[140px] bg-white">
                {messages.map((msg) => {
                  if (!msg.text || !msg.text.trim()) return null;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[78%] px-4 py-3 leading-relaxed select-text ${
                          msg.sender === 'user'
                            ? 'bg-zinc-950 text-white font-medium rounded-2xl rounded-br-sm shadow-sm'
                            : 'bg-zinc-100 border border-zinc-200/80 text-zinc-800 rounded-2xl rounded-bl-sm shadow-sm'
                        }`}
                      >
                        <FormattedMessage text={msg.text} isUser={msg.sender === 'user'} />
                      </div>
                    </div>
                  );
                })}

                {/* Thinking Indicator (Shown only while waiting for initial tokens) */}
                {agentState === 'thinking' && !messages.some(m => m.sender === 'agent' && m.id === messages[messages.length - 1]?.id && m.text?.trim()) && (
                  <div className="flex justify-start">
                    <div className="px-4 py-3 rounded-2xl bg-zinc-100 border border-zinc-200 text-zinc-400 flex items-center space-x-1.5">
                      <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* 4 Capsule Prompts */}
              <div className="px-4 sm:px-5 py-2.5 bg-zinc-50/80 border-t border-zinc-100 overflow-x-auto whitespace-nowrap no-scrollbar flex items-center space-x-2">
                {CAPSULE_PROMPTS.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleCapsuleClick(item.query)}
                    disabled={agentState === 'thinking'}
                    className="inline-flex items-center px-3.5 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 active:scale-95 text-white rounded-full transition-all shadow-sm shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Bottom Input Dock: Deep Solid Black */}
              <div className="p-3 sm:p-4 bg-white border-t border-zinc-100">
                <form
                  onSubmit={handleSubmit}
                  className="relative w-full bg-[#0c0c0e] border border-white/10 rounded-[26px] sm:rounded-[30px] p-2 sm:p-2.5 flex items-center space-x-2 shadow-2xl"
                >
                  {/* Left Plus Action Button */}
                  <button
                    type="button"
                    onClick={() => setShowOptions(prev => !prev)}
                    title="Options"
                    className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shrink-0 hover:bg-zinc-200 transition cursor-pointer select-none shadow-md"
                  >
                    <Plus className="w-4 h-4 text-black" strokeWidth={2.5} />
                  </button>

                  {/* Input Text Field */}
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Ask Friday about AI, projects or skills..."
                    disabled={agentState === 'thinking'}
                    className="flex-1 bg-transparent border-none text-xs sm:text-[13px] text-white placeholder-zinc-500 outline-none px-2"
                  />

                  {/* Right Action: Solid White Circle with Mic (Starts Voice Mode) or Send (Text) */}
                  {inputText.trim() ? (
                    <button
                      type="submit"
                      disabled={agentState === 'thinking'}
                      title="Send text message"
                      className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shrink-0 hover:bg-zinc-200 transition cursor-pointer select-none shadow-md"
                    >
                      <Send className="w-3.5 h-3.5 text-black" strokeWidth={2.5} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startListening()}
                      title="Start Fullscreen Voice Conversation"
                      className="w-8 h-8 rounded-full bg-white text-black hover:bg-zinc-200 flex items-center justify-center shrink-0 transition select-none shadow-md cursor-pointer"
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
                    className="absolute bottom-20 left-6 bg-white border border-zinc-200 rounded-2xl p-1.5 shadow-2xl flex flex-col space-y-1 z-50 text-xs text-zinc-700"
                  >
                    <button
                      onClick={() => {
                        clearChat();
                        setShowOptions(false);
                      }}
                      className="px-3 py-2 text-left hover:bg-zinc-100 rounded-xl flex items-center space-x-2 transition cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-zinc-500" />
                      <span>New Conversation</span>
                    </button>

                    <button
                      onClick={() => {
                        toggleVoiceMute();
                        setShowOptions(false);
                      }}
                      className="px-3 py-2 text-left hover:bg-zinc-100 rounded-xl flex items-center space-x-2 transition cursor-pointer"
                    >
                      {isVoiceMuted ? <Volume2 className="w-3.5 h-3.5 text-zinc-500" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-500" />}
                      <span>{isVoiceMuted ? "Unmute Voice" : "Mute Voice"}</span>
                    </button>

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
                      className="px-3 py-2 text-left hover:bg-blue-50 rounded-xl flex items-center space-x-2 transition cursor-pointer text-blue-600"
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
