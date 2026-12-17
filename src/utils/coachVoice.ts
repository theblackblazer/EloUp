function formatSanForSpeech(san: string): string {
  if (san === 'O-O') return 'castles kingside';
  if (san === 'O-O-O') return 'castles queenside';

  return san
    .replace(/^N/, 'Knight ')
    .replace(/^B/, 'Bishop ')
    .replace(/^R/, 'Rook ')
    .replace(/^Q/, 'Queen ')
    .replace(/^K/, 'King ')
    .replace(/x/g, ' takes ')
    .replace(/\+/g, ', check')
    .replace(/#/g, ', checkmate')
    .replace(/=Q/g, ' promotes to Queen')
    .replace(/=R/g, ' promotes to Rook')
    .replace(/=B/g, ' promotes to Bishop')
    .replace(/=N/g, ' promotes to Knight');
}

export const NEURAL_VOICE_OPTIONS = [
  { id: 'bm_george', label: 'George (Calm Male Coach)' },
  { id: 'bm_lewis', label: 'Lewis (British Male)' },
  { id: 'am_michael', label: 'Michael (US Male)' },
  { id: 'am_adam', label: 'Adam (Deep Male)' },
] as const;

let selectedNeuralVoice = 'bm_george';
let activeAudio: HTMLAudioElement | null = null;
let activeController: AbortController | null = null;
const audioCache = new Map<string, string>(); // key -> blob URL

export function setNeuralVoice(voiceId: string): void {
  selectedNeuralVoice = voiceId;
}

export function getNeuralVoice(): string {
  return selectedNeuralVoice;
}

function prepareSpokenText(text: string): string {
  return text
    .replace(
      /\b([NBRQK]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?|O-O-O|O-O)\b/g,
      (match) => formatSanForSpeech(match)
    )
    .replace(/—/g, ', ')
    .replace(/;/g, ', ');
}

const VOICE_SPEED = '1.32';

const MALE_BROWSER_VOICE_PATTERNS = [
  /Andrew/i,
  /Brian/i,
  /Christopher/i,
  /Guy/i,
  /Ryan/i,
  /Steffan/i,
  /Prabhat/i,
  /Ravi/i,
  /Google UK English Male/i,
  /Microsoft George/i,
  /Microsoft Mark/i,
  /Microsoft David/i,
  /\bDaniel\b/i,
  /\bAlex\b/i,
  /\bMale\b/i,
];

const FEMALE_EXCLUDE_PATTERN =
  /Zira|Hazel|Susan|Samantha|Victoria|Jenny|Aria|Sara|Neerja|Heera|Female|Google US English/i;

function pickMaleBrowserVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = english.length > 0 ? english : voices;

  for (const pattern of MALE_BROWSER_VOICE_PATTERNS) {
    const match = pool.find((v) => pattern.test(v.name));
    if (match) return match;
  }

  const nonFemale = pool.find((v) => !FEMALE_EXCLUDE_PATTERN.test(v.name));
  return nonFemale ?? null;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    window.speechSynthesis.getVoices();
  });
}

function fallbackSpeechSynthesis(spoken: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(spoken);
  const maleVoice = pickMaleBrowserVoice();
  if (maleVoice) {
    utter.voice = maleVoice;
  }
  utter.rate = 1.24;
  utter.pitch = 0.88;
  window.speechSynthesis.speak(utter);
}

async function fetchAudioBlobUrl(spoken: string, signal?: AbortSignal): Promise<string> {
  const cacheKey = `${selectedNeuralVoice}::${VOICE_SPEED}::${spoken}`;
  const existing = audioCache.get(cacheKey);
  if (existing) return existing;

  const params = new URLSearchParams({
    text: spoken,
    voice: selectedNeuralVoice,
    speed: VOICE_SPEED,
  });
  const res = await fetch(`/api/tts?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);

  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  audioCache.set(cacheKey, blobUrl);
  return blobUrl;
}

export async function prefetchCommentary(texts: string[]): Promise<void> {
  if (typeof window === 'undefined') return;
  for (const raw of texts) {
    const spoken = prepareSpokenText(raw);
    const cacheKey = `${selectedNeuralVoice}::${VOICE_SPEED}::${spoken}`;
    if (audioCache.has(cacheKey)) continue;
    try {
      await fetchAudioBlobUrl(spoken);
    } catch {
      break; // Stop prefetching if local TTS server is not running
    }
  }
}

export async function speakCommentary(text: string): Promise<void> {
  if (typeof window === 'undefined') return;
  stopCommentary();

  const spoken = prepareSpokenText(text);
  const cacheKey = `${selectedNeuralVoice}::${VOICE_SPEED}::${spoken}`;

  const playUrl = (url: string) => {
    const audio = new Audio(url);
    audio.volume = 1.0;
    activeAudio = audio;
    audio.play().catch(() => {});
  };

  const cachedUrl = audioCache.get(cacheKey);
  if (cachedUrl) {
    playUrl(cachedUrl);
    return;
  }

  const controller = new AbortController();
  activeController = controller;

  try {
    const blobUrl = await fetchAudioBlobUrl(spoken, controller.signal);
    if (controller.signal.aborted) return;
    playUrl(blobUrl);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return;
    fallbackSpeechSynthesis(spoken);
  }
}

export function stopCommentary(): void {
  if (activeController) {
    activeController.abort();
    activeController = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
