class SpeechService {
  constructor() {
    this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    this.voices = [];
    this.selectedVoice = null;
    this.rate = 1.0;
    this.pitch = 1.0;
    
    if (this.synth) {
      this.initVoices();
      if (typeof window !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = () => this.initVoices();
      }
    }
  }

  isSupported() {
    return !!this.synth;
  }

  initVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
    // Default to an English voice if available
    const englishVoice = this.voices.find(v => v.lang.startsWith('en'));
    if (englishVoice) {
      this.selectedVoice = englishVoice;
    } else if (this.voices.length > 0) {
      this.selectedVoice = this.voices[0];
    }
  }

  getVoices() {
    if (!this.voices.length && this.synth) {
      this.voices = this.synth.getVoices();
    }
    return this.voices;
  }

  setVoice(voiceName) {
    const found = this.voices.find(v => v.name === voiceName);
    if (found) {
      this.selectedVoice = found;
    }
  }

  speak(text, onEnd, onError) {
    if (!this.isSupported()) {
      if (onError) onError("Text-to-Speech API is not supported in this browser.");
      return;
    }

    if (!text || !text.trim()) return;

    this.stop(); // Stop any current speech

    const utterance = new SpeechSynthesisUtterance(text);
    if (this.selectedVoice) {
      utterance.voice = this.selectedVoice;
    }
    utterance.rate = this.rate;
    utterance.pitch = this.pitch;

    if (onEnd) utterance.onend = onEnd;
    if (onError) utterance.onerror = (e) => onError(e.error || "Speech synthesis error");

    this.synth.speak(utterance);
  }

  pause() {
    if (this.synth && this.synth.speaking && !this.synth.paused) {
      this.synth.pause();
    }
  }

  resume() {
    if (this.synth && this.synth.paused) {
      this.synth.resume();
    }
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
    }
  }
}

export const speechService = new SpeechService();
