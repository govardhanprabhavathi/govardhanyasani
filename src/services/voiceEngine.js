/**
 * Browser Voice Engine: Speech-to-Text (STT) & Text-to-Speech (TTS)
 * 
 * Provides unified, low-latency audio input and natural voice synthesis
 * using standard Web Speech API with automatic fallback and error handling.
 */

class VoiceEngine {
  constructor() {
    this.recognition = null;
    this.wakeRecognition = null;
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.selectedVoice = null;
    this.isListening = false;
    this.isSpeaking = false;
    this.isWakeListening = false;
    this.wakeShouldRun = false;
    this.wakeRestartTimer = null;
    this.wakeDebounceTimer = null;
    this.isSupported = false;

    this.initRecognition();
    this.initVoices();
  }

  /**
   * Initializes browser SpeechRecognition (STT)
   */
  initRecognition() {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false; // single phrase recognition
      this.recognition.interimResults = true; // live transcription
      this.recognition.lang = 'en-US';
      this.isSupported = true;
    } else {
      console.warn('Speech Recognition not supported in this browser.');
    }
  }

  /**
   * Loads and picks the most natural, human-like voice available
   */
  initVoices() {
    if (!this.synth) return;

    const loadVoices = () => {
      const voices = this.synth.getVoices();
      if (!voices || voices.length === 0) return;

      // Priority order for natural, crisp English voices
      const preferredNames = [
        'Google US English',
        'Microsoft Guy Online (Natural)',
        'Microsoft Christopher Online (Natural)',
        'Microsoft Jenny Online (Natural)',
        'Samantha',
        'Daniel',
        'Alex',
        'en-US'
      ];

      for (const pref of preferredNames) {
        const found = voices.find(v => v.name.includes(pref) || (v.lang === pref));
        if (found) {
          this.selectedVoice = found;
          break;
        }
      }

      // Fallback: any standard English voice
      if (!this.selectedVoice) {
        this.selectedVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
      }
    };

    loadVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = loadVoices;
    }
  }

  /**
   * Starts listening to microphone input
   * @param {Object} callbacks - { onResult, onFinalResult, onError, onEnd }
   */
  startListening({ onResult, onFinalResult, onError, onEnd }) {
    if (!this.recognition) {
      if (onError) onError('Speech recognition is not supported in this browser.');
      return;
    }

    try {
      this.stopWakeWordListening(); // release mic before starting command capture
      this.stopSpeaking(); // stop any current speech playback

      this.recognition.onstart = () => {
        this.isListening = true;
      };

      this.recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (onResult) onResult(interimTranscript || finalTranscript);
        if (finalTranscript && onFinalResult) {
          onFinalResult(finalTranscript.trim());
        }
      };

      this.recognition.onerror = (event) => {
        this.isListening = false;
        if (event.error !== 'no-speech') {
          console.warn('Speech recognition error:', event.error);
        }
        if (onError) onError(event.error);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (onEnd) onEnd();
      };

      this.recognition.start();
    } catch (err) {
      console.warn('Speech recognition start failed or already active:', err);
      this.isListening = false;
    }
  }

  /**
   * Stops listening to microphone
   */
  stopListening() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (err) {
        // ignore already stopped
      }
      this.isListening = false;
    }
  }

  /**
   * Starts passive background wake-word listening for "Hey Dot"
   * @param {Object} callbacks - { onWake(trailingQuery), onDenied(), onStatusChange(active) }
   */
  startWakeWordListening({ onWake, onDenied, onStatusChange } = {}) {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    if (this.isListening || this.isSpeaking) return;

    this.wakeShouldRun = true;
    if (this.isWakeListening) return;

    const launchWake = () => {
      if (!this.wakeShouldRun || this.isListening || this.isSpeaking) return;

      try {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';
        this.wakeRecognition = rec;

        let pendingTrailing = '';
        let firedForUtterance = false;

        const fireWake = (trailing) => {
          if (firedForUtterance || !this.wakeShouldRun) return;
          firedForUtterance = true;
          if (this.wakeDebounceTimer) {
            clearTimeout(this.wakeDebounceTimer);
            this.wakeDebounceTimer = null;
          }
          this.stopWakeWordListening();
          if (onWake) onWake(trailing);
        };

        rec.onstart = () => {
          this.isWakeListening = true;
          if (onStatusChange) onStatusChange(true);
        };

        rec.onresult = (event) => {
          if (firedForUtterance || !this.wakeShouldRun) return;

          let combined = '';
          let hasFinal = false;
          for (let i = event.resultIndex; i < event.results.length; i++) {
            combined += event.results[i][0].transcript + ' ';
            if (event.results[i].isFinal) hasFinal = true;
          }

          const match = combined.match(/\b(hey|hi|ok|okay)\s+(dot|dots|dott)\b(.*)$/i);
          if (match) {
            const trailing = (match[3] || '').replace(/^[,\s.!?]+/, '').trim();
            pendingTrailing = trailing;

            if (hasFinal) {
              fireWake(pendingTrailing);
            } else {
              // Wait briefly to see if user continues speaking a command after "Hey Dot"
              if (this.wakeDebounceTimer) clearTimeout(this.wakeDebounceTimer);
              this.wakeDebounceTimer = setTimeout(() => {
                fireWake(pendingTrailing);
              }, 550);
            }
          }
        };

        rec.onerror = (event) => {
          this.isWakeListening = false;
          if (onStatusChange) onStatusChange(false);

          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            this.wakeShouldRun = false;
            if (onDenied) onDenied();
          }
        };

        rec.onend = () => {
          this.isWakeListening = false;
          this.wakeRecognition = null;
          if (onStatusChange) onStatusChange(false);

          if (this.wakeShouldRun && !this.isListening && !this.isSpeaking) {
            if (this.wakeRestartTimer) clearTimeout(this.wakeRestartTimer);
            this.wakeRestartTimer = setTimeout(() => {
              launchWake();
            }, 350);
          }
        };

        rec.start();
      } catch (err) {
        this.isWakeListening = false;
      }
    };

    launchWake();
  }

  /**
   * Stops background wake-word listening cleanly
   */
  stopWakeWordListening() {
    this.wakeShouldRun = false;
    if (this.wakeRestartTimer) {
      clearTimeout(this.wakeRestartTimer);
      this.wakeRestartTimer = null;
    }
    if (this.wakeDebounceTimer) {
      clearTimeout(this.wakeDebounceTimer);
      this.wakeDebounceTimer = null;
    }
    if (this.wakeRecognition) {
      try {
        this.wakeRecognition.onresult = null;
        this.wakeRecognition.onerror = null;
        this.wakeRecognition.onend = null;
        this.wakeRecognition.abort();
      } catch (err) {
        // ignore
      }
      this.wakeRecognition = null;
    }
    this.isWakeListening = false;
  }

  /**
   * Speaks text using speech synthesis
   * @param {string} text - Clean text to speak
   * @param {Object} options - { onStart, onEnd, onError }
   */
  speak(text, { onStart, onEnd, onError } = {}) {
    if (!this.synth || !text) {
      if (onEnd) onEnd();
      return;
    }

    try {
      this.stopSpeaking(); // cancel previous utterance

      const utterance = new SpeechSynthesisUtterance(text);
      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
      }
      utterance.rate = 1.02; // natural conversational tempo
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        this.isSpeaking = true;
        if (onStart) onStart();
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        if (onEnd) onEnd();
      };

      utterance.onerror = (e) => {
        this.isSpeaking = false;
        if (onError) onError(e);
        if (onEnd) onEnd();
      };

      this.synth.speak(utterance);
    } catch (err) {
      console.error('Speech synthesis error:', err);
      this.isSpeaking = false;
      if (onEnd) onEnd();
    }
  }

  /**
   * Stops speech synthesis playback
   */
  stopSpeaking() {
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (err) {
        // ignore
      }
      this.isSpeaking = false;
    }
  }
}

export const voiceEngine = new VoiceEngine();
