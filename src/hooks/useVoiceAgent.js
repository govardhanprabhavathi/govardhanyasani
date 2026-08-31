import { useState, useEffect, useRef, useCallback } from 'react';
import { voiceEngine } from '../services/voiceEngine';
import { streamAgentMessage, cleanTextForVoice } from '../services/aiAgentService';

/**
 * useVoiceAgent Hook
 * 
 * Coordinates chat messages, full-screen ChatGPT voice mode,
 * microphone speech recognition, real-time Gemini SSE streaming, and pipelined voice playback.
 */
export function useVoiceAgent() {
  const [messages, setMessages] = useState([
    {
      id: 'welcome-msg',
      sender: 'agent',
      text: "Hello. I am Friday, Govardhan's Assistant. Ask me anything about his AI projects, engineering background, leadership, or how to get in touch.",
      timestamp: Date.now()
    }
  ]);

  const [agentState, setAgentState] = useState('idle'); // 'idle' | 'listening' | 'thinking' | 'speaking'
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const isVoiceMutedRef = useRef(isVoiceMuted);
  isVoiceMutedRef.current = isVoiceMuted;

  const isVoiceModeRef = useRef(isVoiceMode);
  isVoiceModeRef.current = isVoiceMode;

  useEffect(() => {
    setIsSupported(voiceEngine.isSupported || typeof window !== 'undefined');
    return () => {
      voiceEngine.stopListening();
      voiceEngine.clearQueue();
      voiceEngine.stopSpeaking();
    };
  }, []);

  /**
   * Stop speech playback & audio queue
   */
  const stopSpeaking = useCallback(() => {
    voiceEngine.clearQueue();
    voiceEngine.stopSpeaking();
    setAgentState('idle');
  }, []);

  /**
   * Stop listening
   */
  const stopListening = useCallback(() => {
    voiceEngine.stopListening();
    setAgentState('idle');
    setInterimTranscript('');
  }, []);

  /**
   * Send a message to Friday with Real-Time SSE Token Streaming & Pipelined Voice Playback
   */
  const sendMessage = useCallback(async (userText, isVoice = false) => {
    if (!userText || !userText.trim()) return;

    const trimmedText = userText.trim();
    setInterimTranscript('');
    voiceEngine.stopListening();
    voiceEngine.clearQueue();
    voiceEngine.stopSpeaking();

    // 1. Add user message to state
    const userMsgId = `user-${Date.now()}`;
    const userMessageObj = {
      id: userMsgId,
      sender: 'user',
      text: trimmedText,
      timestamp: Date.now()
    };

    // 2. Prepare empty streaming agent message placeholder
    const agentMsgId = `agent-${Date.now()}`;
    const agentMessageObj = {
      id: agentMsgId,
      sender: 'agent',
      text: '',
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessageObj, agentMessageObj]);
    setAgentState('thinking');

    try {
      // 3. Prepare conversation context
      const chatHistory = messagesRef.current.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text
      }));

      const shouldSpeak = (isVoice || isVoiceModeRef.current) && !isVoiceMutedRef.current;
      let spokenCursor = 0;
      let hasStartedSpeaking = false;

      // 4. Stream response with real-time token rendering and pipelined sentence TTS
      const finalResult = await streamAgentMessage(trimmedText, chatHistory, ({ text }) => {
        // Stream text immediately into chat UI
        setMessages(prev => prev.map(m => m.id === agentMsgId ? { ...m, text } : m));

        // In voice mode, detect completed sentences and queue speech immediately (<600ms latency)
        if (shouldSpeak) {
          const voiceClean = cleanTextForVoice(text);
          const unhandled = voiceClean.substring(spokenCursor);

          // Check for sentence terminators followed by whitespace or boundary
          const match = unhandled.match(/([.?!])\s+/);
          if (match && match.index !== undefined) {
            const sentenceEnd = match.index + 1;
            const sentenceToSpeak = unhandled.substring(0, sentenceEnd).trim();
            if (sentenceToSpeak.length > 5) {
              spokenCursor += match.index + match[0].length;
              if (!hasStartedSpeaking) {
                hasStartedSpeaking = true;
                setAgentState('speaking');
              }
              voiceEngine.queueSentence(sentenceToSpeak, {
                onStart: () => setAgentState('speaking'),
                onEnd: () => setAgentState('idle'),
                onError: () => setAgentState('idle')
              });
            }
          }
        }
      });

      // 5. Ensure final message text is set
      setMessages(prev => prev.map(m => m.id === agentMsgId ? { ...m, text: finalResult.text } : m));

      // 6. Speak any trailing sentence that didn't end with whitespace
      if (shouldSpeak) {
        const remainingVoiceText = finalResult.voiceText.substring(spokenCursor).trim();
        if (remainingVoiceText.length > 0) {
          if (!hasStartedSpeaking) {
            hasStartedSpeaking = true;
            setAgentState('speaking');
          }
          voiceEngine.queueSentence(remainingVoiceText, {
            onStart: () => setAgentState('speaking'),
            onEnd: () => setAgentState('idle'),
            onError: () => setAgentState('idle')
          });
        } else if (!hasStartedSpeaking) {
          setAgentState('idle');
        }
      } else {
        setAgentState('idle');
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      setAgentState('idle');
    }
  }, []);

  /**
   * Start listening to user microphone
   */
  const startListening = useCallback(() => {
    voiceEngine.clearQueue();
    voiceEngine.stopSpeaking();
    setIsVoiceMode(true);
    setAgentState('listening');
    setInterimTranscript('');

    voiceEngine.startListening({
      onResult: (transcript) => {
        setInterimTranscript(transcript);
      },
      onFinalResult: (finalTranscript) => {
        if (finalTranscript) {
          sendMessage(finalTranscript, true);
        }
      },
      onError: () => {
        setAgentState('idle');
        setInterimTranscript('');
      },
      onEnd: () => {
        if (agentState === 'listening') {
          setAgentState('idle');
        }
      }
    });
  }, [agentState, sendMessage]);

  /**
   * Toggle voice mode listening
   */
  const toggleVoiceMode = useCallback(() => {
    if (agentState === 'listening') {
      stopListening();
    } else {
      startListening();
    }
  }, [agentState, startListening, stopListening]);

  /**
   * Exit full-screen voice mode
   */
  const exitVoiceMode = useCallback(() => {
    voiceEngine.clearQueue();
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
        voiceEngine.clearQueue();
        voiceEngine.stopSpeaking();
        if (agentState === 'speaking') {
          setAgentState('idle');
        }
      }
      return nextVal;
    });
  }, [agentState]);

  /**
   * Reset conversation
   */
  const clearChat = useCallback(() => {
    voiceEngine.clearQueue();
    voiceEngine.stopSpeaking();
    voiceEngine.stopListening();
    setAgentState('idle');
    setMessages([
      {
        id: 'welcome-msg-reset',
        sender: 'agent',
        text: "Hello. I am Friday, Govardhan's Assistant. What would you like to explore about his work, background, or projects?",
        timestamp: Date.now()
      }
    ]);
  }, []);

  return {
    messages,
    agentState, // 'idle' | 'listening' | 'thinking' | 'speaking'
    isVoiceMode,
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
