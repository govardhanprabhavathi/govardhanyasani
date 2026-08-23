/**
 * Browser Voice Engine: Speech-to-Text (STT) & Text-to-Speech (TTS)
 * 
 * Provides low-latency audio capture, phonetic STT normalization (e.g. Govern -> Govardhan),
 * and human-like English Female neural speech synthesis with voice switcher support.
 */

/**
 * Real-time Phonetic Speech-to-Text Normalizer
 * Corrects common browser speech recognition errors for Govardhan's name and project titles.
 */
export function normalizeSpeechTranscript(text) {
  if (!text) return '';
  return text
    // Fix mis-transcriptions of Govardhan
    .replace(/\b(govern|goverdhan|gordhan|gordon|governing|goverden|govardan|gowardhan|governor|gordian|gordan)\b/gi, 'Govardhan')
    .replace(/\b(govern's|goverdhan's|gordon's|govardan's)\b/gi, "Govardhan's")
    // Fix project titles
    .replace(/\b(fisher bowl|fish bowl|fisher ball|fishbowl)\b/gi, 'FisherBowl')
    .replace(/\b(air mouse|airmouse 2\.0|air mouse 2)\b/gi, 'AirMouse')
    .replace(/\b(pix inspect|pics inspect|pick inspect|pixinspect)\b/gi, 'PixInspect')
    .replace(/\b(vision globe|visual globe)\b/gi, 'VisionGlobe')
    .replace(/\b(air canvas|aircanvas)\b/gi, 'Air Canvas')
    .replace(/\b(hire nova|higher nova)\b/gi, 'HireNova')
    .replace(/\b(rotract|rotaract club)\b/gi, 'Rotaract')
    .replace(/\b(ruas|ramaiah university|ramaiah)\b/gi, 'RUAS')
    .replace(/\b(ted x|tedx ruas)\b/gi, 'TEDxRUAS')
    .replace(/\s+/g, ' ')
    .trim();
}

class VoiceEngine {
  constructor() {
    this.recognition = null;
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.selectedVoice = null;
    this.allEnglishVoices = [];
    this.isListening = false;
    this.isSpeaking = false;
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
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
      this.isSupported = true;
    } else {
      console.warn('Speech Recognition not supported in this browser.');
    }
  }

  /**
   * Strictly filters and selects high-quality English Female neural voices
   */
  initVoices() {
    if (!this.synth) return;

    const loadVoices = () => {
      const allVoices = this.synth.getVoices();
      if (!allVoices || allVoices.length === 0) return;

      this.allEnglishVoices = allVoices.filter(v => 
        v.lang && (v.lang.startsWith('en') || v.lang.toLowerCase().includes('en-us') || v.lang.toLowerCase().includes('en_us') || v.lang.toLowerCase().includes('en-gb') || v.lang.toLowerCase().includes('en-au'))
      );

      const targetList = this.allEnglishVoices.length > 0 ? this.allEnglishVoices : allVoices;

      // Check saved voice in localStorage
      const savedVoiceURI = typeof window !== 'undefined' ? localStorage.getItem('friday_voice_uri') : null;
      if (savedVoiceURI) {
        const foundSaved = targetList.find(v => v.voiceURI === savedVoiceURI || v.name === savedVoiceURI);
        if (foundSaved) {
          this.selectedVoice = foundSaved;
          return;
        }
      }

      // Prioritized list of crisp, articulate, high-tech English female voices (FRIDAY Assistant tone)
      const preferredFemaleVoices = [
        'Google UK English Female',
        'Microsoft Aria Online (Natural)',
        'Microsoft Ava Online (Natural)',
        'Microsoft Sonia Online (Natural)',
        'Microsoft Libby Online (Natural)',
        'Microsoft Michelle Online (Natural)',
        'Microsoft Jenny Online (Natural)',
        'Google US English Female',
        'Samantha',
        'Victoria',
        'Karen',
        'Moira',
        'Fiona',
        'Tessa',
        'Microsoft Zira',
        'Zira',
        'en-US-Standard-C',
        'en-US-Standard-E',
        'en-US-Wavenet-C',
        'en-US-Wavenet-E',
        'Google US English'
      ];

      for (const pref of preferredFemaleVoices) {
        const found = targetList.find(v => 
          v.name.toLowerCase().includes(pref.toLowerCase())
        );
        if (found) {
          this.selectedVoice = found;
          break;
        }
      }

      // Fallback: search for any voice containing female keywords
      if (!this.selectedVoice) {
        const femaleKeywordVoice = targetList.find(v => {
          const name = v.name.toLowerCase();
          return name.includes('female') || name.includes('woman') || name.includes('uk english') || name.includes('aria') || name.includes('samantha');
        });
        if (femaleKeywordVoice) {
          this.selectedVoice = femaleKeywordVoice;
        }
      }

      // Fallback: default first English voice
      if (!this.selectedVoice && targetList.length > 0) {
        this.selectedVoice = targetList[0];
      }
    };

    loadVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = loadVoices;
    }
  }

  /**
   * Cycle to the next available English voice
   */
  cycleNextVoice() {
    if (!this.allEnglishVoices || this.allEnglishVoices.length === 0) {
      this.initVoices();
    }
    if (this.allEnglishVoices.length > 1) {
      const currentIndex = this.allEnglishVoices.findIndex(v => v === this.selectedVoice);
      const nextIndex = (currentIndex + 1) % this.allEnglishVoices.length;
      this.selectedVoice = this.allEnglishVoices[nextIndex];
      if (typeof window !== 'undefined') {
        localStorage.setItem('friday_voice_uri', this.selectedVoice.name);
      }
      return this.selectedVoice.name;
    }
    return this.selectedVoice?.name || 'Default';
  }

  /**
   * Starts listening to microphone input with live phonetic normalization
   * @param {Object} callbacks - { onResult, onFinalResult, onError, onEnd }
   */
  startListening({ onResult, onFinalResult, onError, onEnd }) {
    if (!this.recognition) {
      this.initRecognition();
      if (!this.recognition) {
        if (onError) onError('Speech recognition is not supported in this browser.');
        return;
      }
    }

    try {
      this.stopSpeaking();
      try {
        this.recognition.abort();
      } catch (e) {}

      this.isListening = true;
      let accumulatedTranscript = '';
      let latestInterim = '';
      let hasDispatchedFinal = false;

      this.recognition.lang = 'en-US';

      this.recognition.onstart = () => {
        this.isListening = true;
        accumulatedTranscript = '';
        latestInterim = '';
        hasDispatchedFinal = false;
      };

      this.recognition.onresult = (event) => {
        let interim = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcriptText = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            accumulatedTranscript = (accumulatedTranscript + ' ' + transcriptText).trim();
          } else {
            interim += transcriptText;
          }
        }

        latestInterim = interim.trim();
        const fullLiveText = normalizeSpeechTranscript((accumulatedTranscript + ' ' + latestInterim).trim());

        if (onResult) onResult(fullLiveText);

        // If recognition tagged a segment as final and we have text
        if (accumulatedTranscript && !hasDispatchedFinal && !latestInterim) {
          hasDispatchedFinal = true;
          this.isListening = false;
          try {
            this.recognition.stop();
          } catch (e) {}
          const cleanedFinal = normalizeSpeechTranscript(accumulatedTranscript);
          if (onFinalResult) onFinalResult(cleanedFinal);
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
        const remainingText = normalizeSpeechTranscript((accumulatedTranscript + ' ' + latestInterim).trim());
        // If recognition closed and we have pending spoken text, dispatch it immediately
        if (!hasDispatchedFinal && remainingText) {
          hasDispatchedFinal = true;
          if (onFinalResult) onFinalResult(remainingText);
        } else {
          if (onEnd) onEnd();
        }
      };

      this.recognition.start();
    } catch (err) {
      console.warn('Speech recognition start failed:', err);
      this.isListening = false;
      if (onError) onError(err);
    }
  }

  /**
   * Stops listening to microphone
   */
  stopListening() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (err) {}
      this.isListening = false;
    }
  }

  /**
   * Speaks text in pure English Female voice using speech synthesis
   * @param {string} text - Clean text to speak
   * @param {Object} options - { onStart, onEnd, onError }
   */
  speak(text, { onStart, onEnd, onError } = {}) {
    if (!this.synth || !text) {
      if (onEnd) onEnd();
      return;
    }

    try {
      this.stopSpeaking();
      if (this.synth.paused) {
        this.synth.resume();
      }

      if (!this.selectedVoice) {
        this.initVoices();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';

      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
      }
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      let isFinished = false;
      const finish = (cb) => {
        if (!isFinished) {
          isFinished = true;
          this.isSpeaking = false;
          if (cb) cb();
        }
      };

      utterance.onstart = () => {
        this.isSpeaking = true;
        if (onStart) onStart();
      };

      utterance.onend = () => finish(onEnd);
      utterance.onerror = (e) => finish(onError || onEnd);

      this.synth.speak(utterance);
      this.synth.resume();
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
      } catch (err) {}
      this.isSpeaking = false;
    }
  }
}

export const voiceEngine = new VoiceEngine();
