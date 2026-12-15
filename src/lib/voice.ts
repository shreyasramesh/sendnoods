/**
 * Browser / Mobile Web Speech API voice input helper (inspired by netflix-reco/src/voice.ts).
 * Supports continuous dictation for multi-item pantry updates and single-utterance mode for recipe search.
 */

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<{ isFinal?: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => SpeechRecognitionInstance;

function getSpeechCtor(): SpeechCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function canUseVoice(): boolean {
  return !!getSpeechCtor();
}

export interface VoiceListenHandlers {
  continuous?: boolean;
  onPartial: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (msg: string) => void;
  onEnd: () => void;
}

let activeRec: SpeechRecognitionInstance | null = null;
let latestTranscript = '';

export function startVoiceListening(h: VoiceListenHandlers): void {
  stopVoiceListening();
  const Ctor = getSpeechCtor();
  if (!Ctor) {
    h.onError('Voice input needs Chrome, Edge, or Safari — you can also type or paste below.');
    h.onEnd();
    return;
  }

  latestTranscript = '';
  const rec = new Ctor();
  rec.lang = 'en-US';
  rec.interimResults = true;
  rec.continuous = !!h.continuous;

  rec.onresult = e => {
    let txt = '';
    for (let i = 0; i < e.results.length; i++) {
      txt += e.results[i][0].transcript;
    }
    latestTranscript = txt.trim();
    h.onPartial(latestTranscript);
  };

  rec.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      h.onError('Microphone permission was blocked. Allow mic access or type your items below.');
    } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
      h.onError(`Voice error: ${e.error}`);
    }
  };

  rec.onend = () => {
    activeRec = null;
    if (latestTranscript) h.onFinal(latestTranscript);
    h.onEnd();
  };

  activeRec = rec;
  try {
    rec.start();
  } catch {
    activeRec = null;
    h.onError('Could not start microphone.');
    h.onEnd();
  }
}

export function stopVoiceListening(): void {
  if (activeRec) {
    try {
      activeRec.stop();
    } catch {
      // ignore already stopped
    }
    activeRec = null;
  }
}
