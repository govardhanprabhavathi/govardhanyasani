/**
 * Browser Voice Engine: Speech-to-Text (STT) & Text-to-Speech (TTS)
 * 
 * Provides unified, low-latency audio input and natural voice synthesis
 * using standard Web Speech API with automatic fallback and error handling.
 */

class VoiceEngine {
  constructor() {
    this.recognition = null;
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.selectedVoice = null;
    this.isListening = false;
    this.isSpeaking = false;
    this.isSupported = false;
    this.silenceTimer = null;
    this.speechQueue = [];
    this.isQueuePlaying = false;
    this.queueCallbacks = null;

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
   * Starts listening to microphone input with fast silence debounce
   * @param {Object} callbacks - { onResult, onFinalResult, onError, onEnd }
   */
  startListening({ onResult, onFinalResult, onError, onEnd }) {
    if (!this.recognition) {
      if (onError) onError('Speech recognition is not supported in this browser.');
      return;
    }

    try {
      this.stopSpeaking(); // stop any current speech playback
      this.clearQueue();
      if (this.silenceTimer) clearTimeout(this.silenceTimer);

      let currentTranscript = '';
      let hasDispatchedFinal = false;

      this.recognition.onstart = () => {
        this.isListening = true;
        hasDispatchedFinal = false;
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

        const activeText = (finalTranscript || interimTranscript).trim();
        if (activeText) {
          currentTranscript = activeText;
          if (onResult) onResult(activeText);

          // Fast silence debounce: if speech pauses for 850ms, auto-commit final result
          if (this.silenceTimer) clearTimeout(this.silenceTimer);
          this.silenceTimer = setTimeout(() => {
            if (!hasDispatchedFinal && currentTranscript.trim().length > 0) {
              hasDispatchedFinal = true;
              const resultToSend = currentTranscript.trim();
              this.stopListening();
              if (onFinalResult) onFinalResult(resultToSend);
            }
          }, 850);
        }

        if (finalTranscript && !hasDispatchedFinal) {
          if (this.silenceTimer) clearTimeout(this.silenceTimer);
          hasDispatchedFinal = true;
          if (onFinalResult) onFinalResult(finalTranscript.trim());
        }
      };

      this.recognition.onerror = (event) => {
        if (this.silenceTimer) clearTimeout(this.silenceTimer);
        this.isListening = false;
        if (event.error !== 'no-speech') {
          console.warn('Speech recognition error:', event.error);
        }
        if (onError) onError(event.error);
      };

      this.recognition.onend = () => {
        if (this.silenceTimer) clearTimeout(this.silenceTimer);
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
    if (this.silenceTimer) clearTimeout(this.silenceTimer);
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch {
        // ignore already stopped
      }
      this.isListening = false;
    }
  }

  /**
   * Queues an individual sentence into progressive speech stream
   * @param {string} sentence - Single sentence to speak
   * @param {Object} callbacks - { onStart, onEnd, onError }
   */
  queueSentence(sentence, callbacks = {}) {
    if (!this.synth || !sentence || !sentence.trim()) return;
    
    if (callbacks.onStart || callbacks.onEnd || callbacks.onError) {
      this.queueCallbacks = { ...this.queueCallbacks, ...callbacks };
    }

    this.speechQueue.push(sentence.trim());

    if (!this.isQueuePlaying) {
      this.processQueue();
    }
  }

  /**
   * Internal queue processor for sentence-by-sentence streaming TTS
   */
  processQueue() {
    if (!this.synth) return;

    if (this.speechQueue.length === 0) {
      this.isQueuePlaying = false;
      this.isSpeaking = false;
      if (this.queueCallbacks?.onEnd) {
        this.queueCallbacks.onEnd();
      }
      return;
    }

    this.isQueuePlaying = true;
    const textToSpeak = this.speechQueue.shift();

    try {
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
      }
      utterance.rate = 1.05; // natural snappy tempo
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        this.isSpeaking = true;
        if (this.queueCallbacks?.onStart) {
          this.queueCallbacks.onStart();
        }
      };

      utterance.onend = () => {
        this.processQueue();
      };

      utterance.onerror = (e) => {
        console.warn('Speech synthesis utterance error:', e);
        this.processQueue();
      };

      this.synth.speak(utterance);
    } catch (err) {
      console.error('Speech queue synthesis error:', err);
      this.processQueue();
    }
  }

  /**
   * Clears the speech queue and stops active speech
   */
  clearQueue() {
    this.speechQueue = [];
    this.isQueuePlaying = false;
    this.queueCallbacks = null;
    this.stopSpeaking();
  }

  /**
   * Speaks full text using speech synthesis (single-shot)
   * @param {string} text - Clean text to speak
   * @param {Object} options - { onStart, onEnd, onError }
   */
  speak(text, { onStart, onEnd, onError } = {}) {
    if (!this.synth || !text) {
      if (onEnd) onEnd();
      return;
    }

    this.clearQueue();

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
      }
      utterance.rate = 1.04; // snappy conversational tempo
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
      } catch {
        // ignore
      }
      this.isSpeaking = false;
    }
  }
}

export const voiceEngine = new VoiceEngine();
