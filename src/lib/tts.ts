const synth = window.speechSynthesis;
let utterance: SpeechSynthesisUtterance | null = null;
let voices: SpeechSynthesisVoice[] = [];

export type TtsState = 'idle' | 'playing' | 'paused' | 'ended';

let state: TtsState = 'idle';
let listeners: Array<(s: TtsState) => void> = [];

export function subscribe(fn: (s: TtsState) => void) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}

function emit(s: TtsState) {
  state = s;
  listeners.forEach((l) => l(s));
}

export function getState(): TtsState {
  return state;
}

export function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined') return [];
  voices = synth.getVoices();
  return voices;
}

export function getVoices(): SpeechSynthesisVoice[] {
  return voices;
}

export function speak(text: string, { rate = 1, voiceName }: { rate?: number; voiceName?: string } = {}) {
  if (typeof window === 'undefined') return;
  stop();
  utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  if (voiceName) {
    const v = voices.find((x) => x.name === voiceName);
    if (v) utterance.voice = v;
  }
  utterance.onstart = () => emit('playing');
  utterance.onend = () => emit('ended');
  utterance.onerror = () => emit('idle');
  synth.speak(utterance);
}

export function pause() {
  if (typeof window === 'undefined' || !utterance) return;
  synth.pause();
  emit('paused');
}

export function resume() {
  if (typeof window === 'undefined') return;
  synth.resume();
  emit('playing');
}

export function stop() {
  if (typeof window === 'undefined') return;
  synth.cancel();
  utterance = null;
  emit('idle');
}

export function isSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}
