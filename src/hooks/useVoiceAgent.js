import { useState, useEffect, useRef, useCallback } from 'react';
import { voiceEngine } from '../services/voiceEngine';
import { sendAgentMessage } from '../services/aiAgentService';

/**
 * useVoiceAgent Hook
 * 
 * Coordinates chat messages, full-screen ChatGPT voice mode,
 * microphone speech recognition, Gemini AI reasoning, and voice playback.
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
      voiceEngine.stopSpeaking();
    };
  }, []);

  /**
   * Stop speech playback
   */
  const stopSpeaking = useCallback(() => {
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
   * Send a message to Friday
   */
  const sendMessage = useCallback(async (userText, isVoice = false) => {
    if (!userText || !userText.trim()) return;

    const trimmedText = userText.trim();
    setInterimTranscript('');
    voiceEngine.stopListening();
    voiceEngine.stopSpeaking();

    // 1. Add user message to state
    const userMsgId = `user-${Date.now()}`;
    const userMessageObj = {
      id: userMsgId,
      sender: 'user',
      text: trimmedText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessageObj]);
    setAgentState('thinking');

    try {
      // 2. Prepare conversation context
      const chatHistory = messagesRef.current.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text
      }));

      // 3. Call AI agent service
      const response = await sendAgentMessage(trimmedText, chatHistory);

      // 4. Add agent response to state
      const agentMsgId = `agent-${Date.now()}`;
      const agentMessageObj = {
        id: agentMsgId,
        sender: 'agent',
        text: response.text,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, agentMessageObj]);

      // 5. Play voice response if in voice mode or requested, and not muted
      const shouldSpeak = (isVoice || isVoiceModeRef.current) && !isVoiceMutedRef.current && response.voiceText;

      if (shouldSpeak) {
        setAgentState('speaking');
        voiceEngine.speak(response.voiceText, {
          onStart: () => setAgentState('speaking'),
          onEnd: () => {
            setAgentState('idle');
          },
          onError: () => setAgentState('idle')
        });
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
      onError: (err) => {
        setAgentState('idle');
        setInterimTranscript('');
      },
      onEnd: () => {
        // Will transition to 'thinking' in onFinalResult or return to 'idle'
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
