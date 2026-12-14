/**
 * Détection des capacités vocales du navigateur (aucune promesse : tout est vérifié à l'exécution).
 * La synthèse vocale et la reconnaissance complètes arrivent en phase 4.
 */

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return typeof w.SpeechRecognition === 'function' || typeof w.webkitSpeechRecognition === 'function';
}

export function isUsEnglishVoice(voice: Pick<SpeechSynthesisVoice, 'lang'>): boolean {
  return voice.lang.replace('_', '-').toLowerCase() === 'en-us';
}

/** Les voix se chargent de façon asynchrone sur certains navigateurs (Chrome). */
export function loadVoices(timeoutMs = 1500): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSynthesisSupported()) return Promise.resolve([]);
  const synth = window.speechSynthesis;
  const initial = synth.getVoices();
  if (initial.length > 0) return Promise.resolve(initial);
  return new Promise((resolve) => {
    const done = () => {
      synth.removeEventListener('voiceschanged', done);
      clearTimeout(timer);
      resolve(synth.getVoices());
    };
    const timer = setTimeout(done, timeoutMs);
    synth.addEventListener('voiceschanged', done);
  });
}

/** Choisit la voix demandée si elle existe, sinon la meilleure voix en-US (locale d'abord), sinon null. */
export function pickUsVoice(voices: SpeechSynthesisVoice[], preferredURI: string | null): SpeechSynthesisVoice | null {
  const us = voices.filter(isUsEnglishVoice);
  if (preferredURI) {
    const preferred = us.find((v) => v.voiceURI === preferredURI);
    if (preferred) return preferred;
  }
  return us.find((v) => v.localService) ?? us[0] ?? null;
}

export function speak(text: string, voice: SpeechSynthesisVoice | null, rate = 1): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = rate;
  if (voice) utterance.voice = voice;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return true;
}
