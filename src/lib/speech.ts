import { getLanguageById } from '../data/languages';

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function findBestVoice(langCode: string, fallbackCode?: string): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const exact = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase());
  if (exact) return exact;

  const prefix = langCode.split('-')[0].toLowerCase();
  const partial = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (partial) return partial;

  if (fallbackCode) {
    const fbExact = voices.find((v) => v.lang.toLowerCase() === fallbackCode.toLowerCase());
    if (fbExact) return fbExact;
    const fbPrefix = fallbackCode.split('-')[0].toLowerCase();
    const fbPartial = voices.find((v) => v.lang.toLowerCase().startsWith(fbPrefix));
    if (fbPartial) return fbPartial;
  }

  return null;
}

export function speakText(
  text: string,
  languageId: string,
  options?: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): void {
  if (!isSpeechSupported()) {
    options?.onError?.();
    return;
  }

  const langInfo = getLanguageById(languageId);
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langInfo.speechLang;
  utterance.rate = options?.rate ?? 0.94;
  utterance.pitch = 1.0;

  const voice = findBestVoice(langInfo.speechLang, langInfo.fallbackSpeechLang);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else if (langInfo.fallbackSpeechLang) {
    utterance.lang = langInfo.fallbackSpeechLang;
  }

  utterance.onstart = () => options?.onStart?.();
  utterance.onend = () => options?.onEnd?.();
  utterance.onerror = () => options?.onError?.();

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function getVoiceStatusForLanguage(languageId: string): {
  available: boolean;
  labelCa: string;
} {
  if (!isSpeechSupported()) {
    return { available: false, labelCa: 'Síntesi de veu no disponible en aquest navegador' };
  }
  const langInfo = getLanguageById(languageId);
  const voice = findBestVoice(langInfo.speechLang, langInfo.fallbackSpeechLang);
  if (voice) {
    const isExact = voice.lang.toLowerCase().startsWith(langInfo.speechLang.split('-')[0].toLowerCase());
    if (isExact) {
      return { available: true, labelCa: `Veu nativa: ${voice.name}` };
    }
    return { available: true, labelCa: `Veu propera (${voice.lang}): ${voice.name}` };
  }
  return { available: true, labelCa: `Veu del sistema (${langInfo.speechLang})` };
}
