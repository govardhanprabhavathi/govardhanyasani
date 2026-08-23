import { useState, useEffect, useRef, useCallback } from 'react';
import { voiceEngine } from '../services/voiceEngine';
import { sendAgentMessage } from '../services/aiAgentService';

/**
 * useVoiceAgent Hook
 * 
 * Manages text chat and continuous hands-free ChatGPT-style voice conversations:
 * - Zero-flicker state transitions (smoothly transitions listening -> thinking -> speaking).
 * - Automatic speech transcription correction (e.g. Govern -> Govardhan).
 * - Continuous hands-free conversational loop on speech completion.
 * - Tap-to-Interrupt during speech playback.
 */
export function useVoiceAgent() {
  const [messages, setMessages] = useState([
    {
      id: 'welcome-msg',
      sender: 'agent',
      text: "Hello. My name is Friday and I am Govardhan's assistant. What would you like to know about Govardhan, his AI projects, tech stack, or background?",
      timestamp: Date.now()
    }
  ]);

  const [agentState, setAgentState] = useState('idle'); // 'idle' | 'listening' | 'thinking' | 'speaking'
  const [isVoiceMode, setIsVoiceMode] = useState(false); // True when in pure ChatGPT-style voice session
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const agentStateRef = useRef(agentState);
  agentStateRef.current = agentState;

  const isVoiceModeRef = useRef(isVoiceMode);
  isVoiceModeRef.current = isVoiceMode;

  const isVoiceMutedRef = useRef(isVoiceMuted);
  isVoiceMutedRef.current = isVoiceMuted;

  // Ref to hold startListening callback for recursive hands-free loop
  const startListeningRef = useRef(null);

  useEffect(() => {
    setIsSupported(voiceEngine.isSupported || typeof window !== 'undefined');
    return () => {
      voiceEngine.stopListening();
      voiceEngine.stopSpeaking();
    };
  }, []);

  /**
   * Send a message to the AI agent
   */
  const sendMessage = useCallback(async (userText, isVoice = false) => {
    if (!userText || !userText.trim()) return;

    const trimmedText = userText.trim();
    setInterimTranscript('');
    voiceEngine.stopListening();
    setAgentState('thinking');

    // 1. In Text Mode, record to visible chat history
    if (!isVoice) {
      const userMsgId = `user-${Date.now()}`;
      const userMessageObj = {
        id: userMsgId,
        sender: 'user',
        text: trimmedText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, userMessageObj]);
    }

    try {
      // 2. Prepare conversation context
      const chatHistory = messagesRef.current.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text
      }));

      // 3. Call AI agent service
      const response = await sendAgentMessage(trimmedText, chatHistory);

      // 4. In Text Mode, record agent text reply
      if (!isVoice) {
        const agentMsgId = `agent-${Date.now()}`;
        const agentMessageObj = {
          id: agentMsgId,
          sender: 'agent',
          text: response.text,
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, agentMessageObj]);
        setAgentState('idle');
      } else {
        // 5. In Voice Mode: Pure voice reply without text clutter
        if (!isVoiceMutedRef.current && response.voiceText) {
          voiceEngine.stopListening();
          setAgentState('speaking');

          voiceEngine.speak(response.voiceText, {
            onStart: () => {
              setAgentState('speaking');
              voiceEngine.stopListening();
            },
            onEnd: () => {
              setAgentState('idle');
              setInterimTranscript('');
              // Continuous hands-free loop: automatically resume listening once speech has finished
              if (isVoiceModeRef.current) {
                setTimeout(() => {
                  if (isVoiceModeRef.current && agentStateRef.current === 'idle') {
                    startListeningRef.current?.();
                  }
                }, 250);
              }
            },
            onError: () => {
              setAgentState('idle');
              setInterimTranscript('');
            }
          });
        } else {
          setAgentState('idle');
          if (isVoiceModeRef.current) {
            setTimeout(() => {
              if (isVoiceModeRef.current && agentStateRef.current === 'idle') {
                startListeningRef.current?.();
              }
            }, 250);
          }
        }
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      setAgentState('idle');
    }
  }, []);

  /**
   * Start listening in Voice Mode
   */
  const startListening = useCallback(() => {
    voiceEngine.stopSpeaking();
    setIsVoiceMode(true);
    setAgentState('listening');
    setInterimTranscript('');

    let isDispatched = false;

    voiceEngine.startListening({
      onResult: (transcript) => {
        setInterimTranscript(transcript);
      },
      onFinalResult: (finalTranscript) => {
        if (finalTranscript && finalTranscript.trim()) {
          isDispatched = true;
          setAgentState('thinking'); // Immediately transition to thinking with ZERO idle flicker
          setInterimTranscript(finalTranscript.trim());
          sendMessage(finalTranscript.trim(), true);
        }
      },
      onError: (err) => {
        if (!isDispatched) {
          setAgentState('idle');
        }
      },
      onEnd: () => {
        // Only drop to idle if we didn't dispatch a valid speech query
        if (!isDispatched) {
          setAgentState('idle');
        }
      }
    });
  }, [sendMessage]);

  // Keep ref up to date for continuous conversation
  startListeningRef.current = startListening;

  /**
   * Stop listening
   */
  const stopListening = useCallback(() => {
    voiceEngine.stopListening();
    setAgentState('idle');
    setInterimTranscript('');
  }, []);

  /**
   * Toggle Voice Mode (start/stop voice conversation or tap-to-interrupt speech)
   */
  const toggleVoiceMode = useCallback(() => {
    if (agentStateRef.current === 'speaking') {
      // User tapped orb during speech -> instant interruption, starts listening!
      voiceEngine.stopSpeaking();
      startListening();
    } else if (agentStateRef.current === 'listening') {
      voiceEngine.stopListening();
      setAgentState('idle');
    } else {
      startListening();
    }
  }, [startListening]);

  /**
   * Stop speech playback
   */
  const stopSpeaking = useCallback(() => {
    voiceEngine.stopSpeaking();
    setAgentState('idle');
  }, []);

  /**
   * Exit voice mode and return to text chat
   */
  const exitVoiceMode = useCallback(() => {
    voiceEngine.stopSpeaking();
    voiceEngine.stopListening();
    setIsVoiceMode(false);
    setAgentState('idle');
    setInterimTranscript('');
  }, []);

  /**
   * Toggle voice mute
   */
  const toggleVoiceMute = useCallback(() => {
    setIsVoiceMuted(prev => {
      const nextVal = !prev;
      if (nextVal) {
        voiceEngine.stopSpeaking();
        if (agentStateRef.current === 'speaking') {
          setAgentState('idle');
        }
      }
      return nextVal;
    });
  }, []);

  /**
   * Reset conversation
   */
  const clearChat = useCallback(() => {
    voiceEngine.stopSpeaking();
    voiceEngine.stopListening();
    setIsVoiceMode(false);
    setAgentState('idle');
    setMessages([
      {
        id: 'welcome-msg-reset',
        sender: 'agent',
        text: "Hello. My name is Friday and I am Govardhan's assistant. What would you like to explore about his AI projects, technical skills, or background?",
        timestamp: Date.now()
      }
    ]);
  }, []);

  return {
    messages,
    agentState, // 'idle' | 'listening' | 'thinking' | 'speaking'
    isVoiceMode, // True when ChatGPT-style voice screen is active
    interimTranscript,
    isVoiceMuted,
    isSupported,
    sendMessage,
    startListening,
    stopListening,
    toggleVoiceMode,
    exitVoiceMode,
    stopSpeaking,
    toggleVoiceMute,
    clearChat
  };
}
