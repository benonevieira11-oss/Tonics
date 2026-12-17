import { Language, Personality } from '../data/i18n';

const clientTtsAudioCache = new Map<string, string>();
let activeGameAudio: HTMLAudioElement | null = null;
let sharedCooldownUntil = 0;
let activeSpeechGen = 0;
let activeSpeechAbort: AbortController | null = null;

type AudioStopper = () => void;
const registeredAudioStoppers = new Set<AudioStopper>();

export function registerAppAudioStopper(stopper: AudioStopper): () => void {
  registeredAudioStoppers.add(stopper);
  return () => {
    registeredAudioStoppers.delete(stopper);
  };
}

export function setGeminiTtsCooldown(ms: number) {
  sharedCooldownUntil = Math.max(sharedCooldownUntil, Date.now() + ms);
}

export function isGeminiTtsInCooldown(): boolean {
  return Date.now() < sharedCooldownUntil;
}

export function getCachedGeminiAudio(cacheKey: string): string | undefined {
  return clientTtsAudioCache.get(cacheKey);
}

export function setCachedGeminiAudio(cacheKey: string, dataUrl: string): void {
  if (clientTtsAudioCache.size >= 140) {
    const oldest = clientTtsAudioCache.keys().next().value;
    if (oldest) clientTtsAudioCache.delete(oldest);
  }
  clientTtsAudioCache.set(cacheKey, dataUrl);
}

export function stopStandaloneGeminiSpeech(): void {
  activeSpeechGen += 1;
  if (activeSpeechAbort) {
    try {
      activeSpeechAbort.abort();
    } catch {
      // ignore
    }
    activeSpeechAbort = null;
  }
  if (activeGameAudio) {
    try {
      activeGameAudio.pause();
      activeGameAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeGameAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function stopAllAppAudio(): void {
  stopStandaloneGeminiSpeech();
  for (const stopper of registeredAudioStoppers) {
    try {
      stopper();
    } catch {
      // ignore
    }
  }
}

export function pickBestBrowserVoice(
  voices: SpeechSynthesisVoice[],
  targetLangCode: string,
  preferMale: boolean
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const langPrefix = targetLangCode.slice(0, 2).toLowerCase();
  const matching = voices.filter((v) =>
    v.lang.toLowerCase().startsWith(langPrefix)
  );
  if (matching.length === 0) return null;

  const maleKeywords =
    /(daniel|ricardo|felipe|paulo|antonio|male|man|david|mark|alex|george|jorge|pierre|thomas|ichiro|keita|guy|pt-br-standard-b|pt-br-wavenet-b)/i;
  const femaleKeywords =
    /(luciana|maria|fernanda|vitoria|leticia|female|woman|samantha|victoria|karen|monica|paulina|amelie|kyoko|haruka|zira|pt-br-standard-a|pt-br-wavenet-a)/i;

  const targetGenderRegex = preferMale ? maleKeywords : femaleKeywords;

  // 1. First priority: Google / Natural / Neural voices matching desired gender
  const naturalVoices = matching.filter((v) =>
    /(google|natural|neural|online|premium|multilingual|wavenet)/i.test(v.name)
  );

  const naturalGenderMatch = naturalVoices.find((v) => targetGenderRegex.test(v.name));
  if (naturalGenderMatch) return naturalGenderMatch;

  // 2. Second priority: Any Natural / Google voice for this language
  if (naturalVoices.length > 0) {
    const oppositeRegex = preferMale ? femaleKeywords : maleKeywords;
    const notOpposite = naturalVoices.find((v) => !oppositeRegex.test(v.name));
    return notOpposite || naturalVoices[0];
  }

  // 3. Third priority: Any voice matching gender
  const generalGenderMatch = matching.find((v) => targetGenderRegex.test(v.name));
  if (generalGenderMatch) return generalGenderMatch;

  return matching[0];
}

export async function speakWithGeminiHumanVoice(params: {
  text: string;
  voiceName: string;
  language: Language;
  personality: Personality;
  gender: 'M' | 'F';
  playbackRate?: number;
  soundEnabled?: boolean;
}): Promise<void> {
  const {
    text,
    voiceName,
    language,
    personality,
    gender,
    playbackRate = 1.0,
    soundEnabled = true,
  } = params;

  if (!soundEnabled || !text.trim()) return;
  stopAllAppAudio();
  const myGen = activeSpeechGen;

  const cleanText = text
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 500);
  if (!cleanText) return;

  const cacheKey = `${voiceName || 'Zephyr'}|${language}|${personality}|${cleanText}`;
  let dataUrl = getCachedGeminiAudio(cacheKey);

  if (!dataUrl && !isGeminiTtsInCooldown()) {
    try {
      const controller = new AbortController();
      activeSpeechAbort = controller;
      const timer = window.setTimeout(() => controller.abort(), 16500);
      const resp = await fetch('/api/voice-sample', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          voiceName: voiceName || 'Zephyr',
          language,
          personality,
          customText: cleanText,
        }),
      });
      window.clearTimeout(timer);
      if (myGen !== activeSpeechGen) return;

      if (resp.status === 429) {
        setGeminiTtsCooldown(45_000);
      } else if (resp.ok) {
        const data = await resp.json();
        if (myGen !== activeSpeechGen) return;
        if (data?.audioBase64) {
          dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          setCachedGeminiAudio(cacheKey, dataUrl);
        } else if (data?.fallbackToBrowserSpeech) {
          setGeminiTtsCooldown(8_000);
        }
      }
    } catch {
      // fallback gracefully below
    }
  }

  if (myGen !== activeSpeechGen) return;

  if (dataUrl) {
    try {
      const audio = new Audio(dataUrl);
      audio.playbackRate = playbackRate;
      activeGameAudio = audio;
      await audio.play();
      return;
    } catch {
      // fallback to speechSynthesis if autoplay blocked
    }
  }

  if (myGen !== activeSpeechGen) return;

  // High-fidelity natural browser fallback when server TTS is exhausted
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const langMap: Record<Language, string> = {
      pt: 'pt-BR',
      en: 'en-US',
      es: 'es-ES',
      fr: 'fr-FR',
      ja: 'ja-JP',
      it: 'it-IT',
      de: 'de-DE',
      zh: 'zh-CN',
      ko: 'ko-KR',
      ar: 'ar-SA',
      ru: 'ru-RU',
      hi: 'hi-IN',
    };
    const code = langMap[language] || 'pt-BR';
    const utt = new SpeechSynthesisUtterance(cleanText);
    utt.lang = code;
    const voices = window.speechSynthesis.getVoices();
    const bestVoice = pickBestBrowserVoice(voices, code, gender === 'M');
    if (bestVoice) {
      utt.voice = bestVoice;
    }
    utt.pitch = gender === 'M' ? 0.98 : 1.02;
    utt.rate = Math.max(0.92, Math.min(1.15, playbackRate));
    window.speechSynthesis.speak(utt);
  }
}
