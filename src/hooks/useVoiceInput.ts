import { useState, useRef, useCallback, useEffect } from 'react';
import { Language } from '../data/i18n';

const SPEECH_LANG_MAP: Record<Language, string> = {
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

interface UseVoiceInputOptions {
  language: Language;
  onFinalTranscript: (text: string) => void;
  onInterimTranscript?: (text: string) => void;
  onStart?: () => void;
}

export function useVoiceInput({
  language,
  onFinalTranscript,
  onInterimTranscript,
  onStart,
}: UseVoiceInputOptions) {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [userAudioLevel, setUserAudioLevel] = useState(0);

  const recognitionRef = useRef<any>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const speechBurstRef = useRef<number>(0);
  const speechActiveRef = useRef<boolean>(false);
  const chunksRef = useRef<Blob[]>([]);
  const onFinalRef = useRef(onFinalTranscript);
  const onInterimRef = useRef(onInterimTranscript);
  const onStartRef = useRef(onStart);

  useEffect(() => {
    onFinalRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    onInterimRef.current = onInterimTranscript;
  }, [onInterimTranscript]);

  useEffect(() => {
    onStartRef.current = onStart;
  }, [onStart]);

  const stopMeterLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    speechActiveRef.current = false;
    speechBurstRef.current = 0;
    setUserAudioLevel(0);
    if (analyserCtxRef.current) {
      analyserCtxRef.current.close().catch(() => {});
      analyserCtxRef.current = null;
      analyserRef.current = null;
    }
  }, []);

  const startMeterLoop = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const bins = new Uint8Array(32);

    const tick = () => {
      let level = 0;
      if (analyserRef.current) {
        analyserRef.current.getByteFrequencyData(bins);
        let sum = 0;
        for (let i = 0; i < bins.length; i++) sum += bins[i];
        const avg = sum / (bins.length * 255);
        level = Math.min(1, avg * 4.8);
      } else {
        const now = performance.now();
        speechBurstRef.current = Math.max(0, speechBurstRef.current * 0.91);
        const baseline = speechActiveRef.current
          ? 0.28 + Math.abs(Math.sin(now * 0.017)) * 0.34
          : 0;
        level = Math.min(1, Math.max(baseline, speechBurstRef.current));
      }
      setUserAudioLevel(Number(level.toFixed(3)));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const stopMediaRecorder = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    stopMediaRecorder();
    stopMeterLoop();
    setIsListening(false);
  }, [stopMediaRecorder, stopMeterLoop]);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  const startFallbackRecorder = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      chunksRef.current = [];

      try {
        const ctx = new AudioContext();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        src.connect(analyser);
        analyserCtxRef.current = ctx;
        analyserRef.current = analyser;
      } catch {
        // fallback cleanly to synthetic envelope if AudioContext unavailable
      }
      startMeterLoop();

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
      ];
      const mimeType =
        preferredTypes.find((m) => MediaRecorder.isTypeSupported(m)) || '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stopMeterLoop();
        setIsListening(false);
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        chunksRef.current = [];
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((tr) => tr.stop());
          streamRef.current = null;
        }
        if (blob.size < 300) return;

        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = String(reader.result || '');
              resolve(res.split(',')[1] || '');
            };
            reader.onerror = () => reject(new Error('Falha ao ler áudio'));
            reader.readAsDataURL(blob);
          });
          const resp = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: (recorder.mimeType || 'audio/webm').split(';')[0],
              language,
            }),
          });
          const data = await resp.json();
          if (resp.ok && data?.text) {
            onFinalRef.current(String(data.text).trim());
          } else if (data?.error) {
            setVoiceError(data.error);
          }
        } catch (err: any) {
          setVoiceError(err?.message || 'Erro ao transcrever voz.');
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsListening(true);
      setInterimText('Gravando voz... toque no microfone para enviar');
      onStartRef.current?.();
    } catch {
      stopMeterLoop();
      setIsListening(false);
      setVoiceError('Permissão de microfone negada ou indisponível.');
    }
  }, [language, startMeterLoop, stopMeterLoop]);

  const startListening = useCallback(() => {
    if (isListening || isTranscribing) {
      stopListening();
      return;
    }

    setVoiceError(null);
    setInterimText('');

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      startFallbackRecorder();
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = SPEECH_LANG_MAP[language] || 'pt-BR';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      let gotFinal = false;
      let quickCommitTimer: number | null = null;
      let latestSpoken = '';

      const finishWithText = (text: string) => {
        if (gotFinal) return;
        gotFinal = true;
        if (quickCommitTimer) {
          window.clearTimeout(quickCommitTimer);
          quickCommitTimer = null;
        }
        setInterimText('');
        setIsListening(false);
        stopMeterLoop();
        if (recognitionRef.current) {
          try {
            recognitionRef.current.abort();
          } catch {}
          recognitionRef.current = null;
        }
        onFinalRef.current(text.trim());
      };

      recognition.onstart = () => {
        setIsListening(true);
        startMeterLoop();
        onStartRef.current?.();
      };

      recognition.onsoundstart = () => {
        speechBurstRef.current = 0.55;
      };

      recognition.onspeechstart = () => {
        speechActiveRef.current = true;
        speechBurstRef.current = 0.85;
      };

      recognition.onspeechend = () => {
        speechActiveRef.current = false;
        // Ultra-fast response: if user finished speech, commit immediately without waiting for browser idle
        if (latestSpoken.trim().length >= 2 && !gotFinal) {
          if (quickCommitTimer) window.clearTimeout(quickCommitTimer);
          quickCommitTimer = window.setTimeout(() => {
            finishWithText(latestSpoken);
          }, 320);
        }
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let finalStr = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const txt = res[0]?.transcript || '';
          if (res.isFinal) {
            finalStr += txt;
          } else {
            interim += txt;
          }
        }
        if (interim) {
          const cleanInterim = interim.trim();
          latestSpoken = cleanInterim;
          setInterimText(cleanInterim);
          speechActiveRef.current = true;
          speechBurstRef.current = 0.92;
          onInterimRef.current?.(cleanInterim);

          // Agile auto-commit: if user speaks at least a full word and pauses for 720ms, answer immediately!
          if (quickCommitTimer) window.clearTimeout(quickCommitTimer);
          const delay = cleanInterim.length >= 2 ? 720 : 1400;
          quickCommitTimer = window.setTimeout(() => {
            if (latestSpoken.trim().length >= 2 && !gotFinal) {
              finishWithText(latestSpoken);
            }
          }, delay);
        }
        if (finalStr.trim()) {
          finishWithText(finalStr.trim());
        }
      };

      recognition.onerror = (event: any) => {
        if (quickCommitTimer) {
          window.clearTimeout(quickCommitTimer);
          quickCommitTimer = null;
        }
        const errCode = event?.error;
        recognitionRef.current = null;
        stopMeterLoop();
        setIsListening(false);
        setInterimText('');
        if (errCode === 'not-allowed' || errCode === 'permission-denied') {
          setVoiceError('Permissão de microfone negada.');
        } else if (errCode === 'service-not-allowed' || errCode === 'network') {
          startFallbackRecorder();
        } else if (errCode !== 'aborted' && errCode !== 'no-speech') {
          setVoiceError('Não consegui ouvir. Tente falar novamente.');
        }
      };

      recognition.onend = () => {
        if (quickCommitTimer) {
          window.clearTimeout(quickCommitTimer);
          quickCommitTimer = null;
        }
        if (!gotFinal) {
          if (latestSpoken.trim()) {
            finishWithText(latestSpoken);
          } else {
            setIsListening(false);
            setInterimText('');
          }
        }
        stopMeterLoop();
        recognitionRef.current = null;
      };

      recognition.start();
    } catch {
      startFallbackRecorder();
    }
  }, [
    isListening,
    isTranscribing,
    language,
    startFallbackRecorder,
    startMeterLoop,
    stopListening,
    stopMeterLoop,
  ]);

  return {
    isListening,
    isTranscribing,
    interimText,
    voiceError,
    userAudioLevel,
    startListening,
    stopListening,
    toggleListening: startListening,
  };
}
