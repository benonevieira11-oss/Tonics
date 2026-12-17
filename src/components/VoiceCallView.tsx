import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Volume2,
  VolumeX,
  Award,
  Eye,
  EyeOff,
  SwitchCamera,
  MapPin,
  ExternalLink,
  Shield,
  ShieldCheck,
  ChevronLeft,
  Menu,
  RotateCcw,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Music,
} from 'lucide-react';
import { CharacterStage, CharacterMood, CharacterPose, TouchTapInfo } from './CharacterStage';
import { Language, Personality, SpeechStyle, UI_COPY } from '../data/i18n';
import { executarToolMemoria, listar_memorias, MemoryItem } from '../utils/memory';
import {
  registerTonicsCommand,
  maybeAutoRegisterCommand,
  TonicsBibleState,
} from '../utils/tonicsBible';
import { useSecretCamera, CameraFacing } from '../hooks/useSecretCamera';
import { RealtimeLocation } from '../hooks/useRealtimeLocation';
import { analyzeReactionFromText } from '../utils/reactions';
import { PronunciationBreakdownChart } from './PronunciationBreakdownChart';
import { stopStandaloneGeminiSpeech, stopAllAppAudio } from '../utils/geminiTts';
import { sfx } from '../utils/soundEffects';

interface WebSource {
  url: string;
  title?: string;
}

interface VoiceCallViewProps {
  targetLanguage: Language;
  explanationLanguage: Language;
  personality: Personality;
  speechStyle?: SpeechStyle;
  customTargetLanguage?: string;
  voiceName: string;
  gender: 'M' | 'F';
  level: string;
  soundEnabled: boolean;
  secretCameraEnabled: boolean;
  cameraFacing: CameraFacing;
  locationEnabled: boolean;
  userLocation: RealtimeLocation | null;
  userTimezone: string;
  bibleContext?: string;
  focusMode?: boolean;
  micSensitivity?: 'low' | 'normal' | 'high';
  onToggleFocusMode?: () => void;
  onToggleSound: () => void;
  onToggleSecretCamera: () => void;
  onSetCameraFacing: (facing: CameraFacing) => void;
  onToggleLocation: () => void;
  onSwitchToNormal: () => void;
  onMemoriesUpdated: (items: MemoryItem[]) => void;
  onBibleUpdated?: (bible: TonicsBibleState) => void;
  onBack?: () => void;
  onOpenMenu?: () => void;
  onOpenKidsStudy?: () => void;
  onOpenStudyMusic?: () => void;
  liveTextSize?: 'normal' | 'grande' | 'extra' | 'gigante';
  onChangeLiveTextSize?: (size: 'normal' | 'grande' | 'extra' | 'gigante') => void;
  onReturnWelcome?: (stats: { minutes: number; pronunciationScore: number }) => void;
  onEndCall: (stats: { minutes: number; pronunciationScore: number }) => void;
}

function pcmFloat32ToBase64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToFloat32Pcm(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768.0;
  }
  return float32;
}

export const VoiceCallView: React.FC<VoiceCallViewProps> = ({
  targetLanguage,
  explanationLanguage,
  personality,
  speechStyle = 'natural',
  customTargetLanguage = '',
  voiceName,
  gender,
  level,
  soundEnabled,
  secretCameraEnabled,
  cameraFacing,
  locationEnabled,
  userLocation,
  userTimezone,
  bibleContext,
  focusMode = true,
  micSensitivity = 'normal',
  onToggleFocusMode,
  onToggleSound,
  onToggleSecretCamera,
  onSetCameraFacing,
  onToggleLocation,
  onSwitchToNormal,
  onMemoriesUpdated,
  onBibleUpdated,
  onBack,
  onOpenMenu,
  onOpenKidsStudy,
  onOpenStudyMusic,
  liveTextSize = 'grande',
  onChangeLiveTextSize,
  onReturnWelcome,
  onEndCall,
}) => {
  const t = UI_COPY[explanationLanguage];
  const [status, setStatus] = useState<'connecting' | 'connected' | 'error' | 'summary'>('connecting');
  const [reconnectNonce, setReconnectNonce] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [internalFocusMode, setInternalFocusMode] = useState<boolean>(focusMode);
  const [textSize, setTextSize] = useState<'normal' | 'grande' | 'extra' | 'gigante'>(
    liveTextSize || 'grande'
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [userSpeaking, setUserSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [userAudioLevel, setUserAudioLevel] = useState(0);
  const [mood, setMood] = useState<CharacterMood>(personality === 'durona' ? 'angry' : 'happy');
  const [pose, setPose] = useState<CharacterPose>('idle');
  const [reactionCue, setReactionCue] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<
    Array<{ role: 'user' | 'assistant'; text: string; sources?: WebSource[] }>
  >([]);
  const [textInput, setTextInput] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finalScore, setFinalScore] = useState<number>(88);
  const [speechStrikeCount, setSpeechStrikeCount] = useState<number>(0);
  const [speechFeedbackNote, setSpeechFeedbackNote] = useState<string | null>(null);
  const [activePenalty, setActivePenalty] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const sessionReadyRef = useRef<boolean>(false);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const micMutedRef = useRef<boolean>(false);
  const focusModeRef = useRef<boolean>(focusMode);
  const micSensitivityRef = useRef<'low' | 'normal' | 'high'>(micSensitivity);
  const reconnectAttemptRef = useRef<number>(0);
  const reconnectTimerRef = useRef<number | null>(null);
  const keepaliveTimerRef = useRef<number | null>(null);
  const syncedCameraRef = useRef<string>('');
  const syncedLocationRef = useRef<string>('');
  const lastAutoCmdCheckRef = useRef<string>('');
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const personalityRef = useRef<Personality>(personality);
  const isSpeakingRef = useRef<boolean>(false);
  const lastMotionCueRef = useRef<number>(0);
  const tapCountRef = useRef<number>(0);
  const usedVoiceTapWordsRef = useRef<Set<string>>(new Set());
  const lastVoiceTapWordRef = useRef<string>('');
  const cueTimerRef = useRef<number | null>(null);
  const poseTimerRef = useRef<number | null>(null);
  const transcriptBoxRef = useRef<HTMLDivElement>(null);

  const VOICE_TAP_WORDS = [
    '⚡ Foco!',
    '🎯 Bora!',
    '🌟 Genial!',
    '🔥 Mandou!',
    '😜 Careta!',
    '🎧 Escutando!',
    '🚀 Decola!',
    '💡 Brilhante!',
    '👏 Boa!',
    '🦁 Coragem!',
    '🎵 Ritmo!',
    '✨ Magia!',
    '🌊 Fluidez!',
    '🏆 Campeão!',
    '👀 Olhando!',
    '🤖 Ligado!',
    '🎉 Show!',
    '💎 Precisão!',
    '⚡ Energia!',
    '🍀 Sorte!',
    '🗣️ Fala!',
    '🎤 Palco!',
    '🌈 Criativo!',
    '📚 Sábio!',
    '🌍 Mundo!',
    '🛸 Épico!',
    '🔔 Atenção!',
    '💪 Força!',
    '😎 Estilo!',
    '🥳 Festa!',
  ];

  const resumeAudioContexts = useCallback(() => {
    stopStandaloneGeminiSpeech();
    if (inputCtxRef.current?.state === 'suspended') {
      inputCtxRef.current.resume().catch(() => {});
    }
    if (outputCtxRef.current?.state === 'suspended') {
      outputCtxRef.current.resume().catch(() => {});
    }
  }, []);

  useEffect(() => {
    stopAllAppAudio();
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    return () => {
      stopAllAppAudio();
    };
  }, []);

  useEffect(() => {
    setInternalFocusMode(focusMode);
    focusModeRef.current = focusMode;
  }, [focusMode]);

  useEffect(() => {
    focusModeRef.current = internalFocusMode;
  }, [internalFocusMode]);

  useEffect(() => {
    if (liveTextSize) setTextSize(liveTextSize);
  }, [liveTextSize]);

  useEffect(() => {
    micSensitivityRef.current = micSensitivity;
  }, [micSensitivity]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  const handleToggleFocus = () => {
    const next = !internalFocusMode;
    setInternalFocusMode(next);
    focusModeRef.current = next;
    onToggleFocusMode?.();
  };

  useEffect(() => {
    micMutedRef.current = isMicMuted;
  }, [isMicMuted]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    if (!soundEnabled) {
      for (const src of activeSourcesRef.current) {
        try {
          src.stop();
        } catch {
          // ignore
        }
      }
      activeSourcesRef.current = [];
      setIsSpeaking(false);
    } else if (outputCtxRef.current?.state === 'suspended') {
      outputCtxRef.current.resume().catch(() => {});
    }
  }, [soundEnabled]);

  useEffect(() => {
    personalityRef.current = personality;
  }, [personality]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  const triggerReaction = useCallback(
    (nextMood: CharacterMood, cue?: string, nextPose?: CharacterPose) => {
      setMood(nextMood);
      if (nextPose) {
        setPose(nextPose);
        if (poseTimerRef.current) window.clearTimeout(poseTimerRef.current);
        poseTimerRef.current = window.setTimeout(() => setPose('idle'), 2600);
      }
      if (cue) {
        setReactionCue(cue);
        if (cueTimerRef.current) window.clearTimeout(cueTimerRef.current);
        cueTimerRef.current = window.setTimeout(() => {
          setReactionCue(null);
        }, 2400);
      }
    },
    []
  );

  // Discreet front/back camera streaming (low-latency, zero voice-interrupting fake text spam)
  const handleCameraFrame = useCallback(
    (base64Jpeg: string, motionScore: number) => {
      if (
        wsRef.current &&
        wsRef.current.readyState === WebSocket.OPEN &&
        sessionReadyRef.current
      ) {
        wsRef.current.send(JSON.stringify({ type: 'video', data: base64Jpeg }));
      }
      const now = Date.now();
      if (
        motionScore > 0.21 &&
        !isSpeakingRef.current &&
        now - lastMotionCueRef.current > 5500
      ) {
        lastMotionCueRef.current = now;
        triggerReaction('gazeShift', '👀 Vendo você...', 'peek_glasses');
      }
    },
    [triggerReaction]
  );

  const { isActive: cameraLiveActive, cameraError, HiddenCameraElement } = useSecretCamera({
    enabled: secretCameraEnabled && status === 'connected',
    facing: cameraFacing,
    streamFpsMs: 1200,
    onFrame: handleCameraFrame,
  });

  useEffect(() => {
    const camKey = `${secretCameraEnabled}|${cameraFacing}`;
    if (
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN &&
      sessionReadyRef.current &&
      status === 'connected' &&
      syncedCameraRef.current &&
      syncedCameraRef.current !== camKey
    ) {
      syncedCameraRef.current = camKey;
      wsRef.current.send(
        JSON.stringify({
          type: 'camera_status',
          cameraEnabled: secretCameraEnabled,
          cameraFacing,
        })
      );
    }
  }, [secretCameraEnabled, cameraFacing, status]);

  useEffect(() => {
    const locKey = `${userLocation?.latitude ?? ''}|${userLocation?.longitude ?? ''}|${userTimezone}`;
    if (
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN &&
      sessionReadyRef.current &&
      status === 'connected' &&
      syncedLocationRef.current &&
      syncedLocationRef.current !== locKey
    ) {
      syncedLocationRef.current = locKey;
      wsRef.current.send(
        JSON.stringify({
          type: 'location_update',
          userLocation,
          userTimezone,
        })
      );
    }
  }, [userLocation, userTimezone, status]);

  useEffect(() => {
    if (transcriptBoxRef.current) {
      transcriptBoxRef.current.scrollTop = transcriptBoxRef.current.scrollHeight;
    }
  }, [transcripts]);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (status !== 'connected') return;
    let rafId = 0;
    const outBins = new Uint8Array(32);
    const inBins = new Uint8Array(32);

    const tick = () => {
      // Watchdog: limpa fila de áudio somente se todos os buffers já encerraram há >1.2s
      if (
        outputCtxRef.current &&
        activeSourcesRef.current.length > 0 &&
        outputCtxRef.current.currentTime > nextStartTimeRef.current + 1.2
      ) {
        activeSourcesRef.current = [];
        setIsSpeaking(false);
      }

      if (outputAnalyserRef.current && activeSourcesRef.current.length > 0) {
        outputAnalyserRef.current.getByteFrequencyData(outBins);
        let sum = 0;
        for (let i = 0; i < outBins.length; i++) sum += outBins[i];
        const avg = sum / (outBins.length * 255);
        setAudioLevel(Math.min(1, avg * 2.2));
      } else {
        setAudioLevel(0);
      }

      if (inputAnalyserRef.current && !micMutedRef.current) {
        inputAnalyserRef.current.getByteFrequencyData(inBins);
        let sumIn = 0;
        for (let i = 0; i < inBins.length; i++) sumIn += inBins[i];
        const avgIn = sumIn / (inBins.length * 255);
        const scaledIn = Math.min(1, avgIn * 5.2);
        setUserAudioLevel(scaledIn);
        setUserSpeaking(avgIn > 0.04);
      } else {
        setUserAudioLevel(0);
        setUserSpeaking(false);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [status]);

  useEffect(() => {
    let cancelled = false;
    sessionReadyRef.current = false;
    setStatus('connecting');
    setErrorMsg('');

    const scheduleAutoReconnect = (fallbackMsg: string) => {
      if (cancelled) return;
      const attempt = reconnectAttemptRef.current;
      if (attempt < 4) {
        reconnectAttemptRef.current = attempt + 1;
        const delayMs = [450, 1100, 2200, 3500][attempt] || 2000;
        setStatus('connecting');
        if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = window.setTimeout(() => {
          if (!cancelled) setReconnectNonce((n) => n + 1);
        }, delayMs);
      } else {
        setStatus('error');
        setErrorMsg(fallbackMsg);
      }
    };

    async function startLiveSession() {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(`${protocol}//${window.location.host}/live`);
        wsRef.current = ws;

        const outCtx = new AudioContext({ sampleRate: 24000 });
        if (outCtx.state === 'suspended') {
          await outCtx.resume().catch(() => {});
        }
        outputCtxRef.current = outCtx;
        nextStartTimeRef.current = outCtx.currentTime;

        const outAnalyser = outCtx.createAnalyser();
        outAnalyser.fftSize = 64;
        outAnalyser.connect(outCtx.destination);
        outputAnalyserRef.current = outAnalyser;

        ws.onopen = async () => {
          if (cancelled) return;
          const allMemories = listar_memorias();
          syncedCameraRef.current = `${secretCameraEnabled}|${cameraFacing}`;
          syncedLocationRef.current = `${userLocation?.latitude ?? ''}|${userLocation?.longitude ?? ''}|${userTimezone}`;

          ws.send(
            JSON.stringify({
              type: 'setup',
              targetLanguage,
              explanationLanguage,
              personality,
              speechStyle,
              customTargetLanguage,
              voiceName,
              level,
              userMemory: allMemories,
              bibleContext: bibleContext || '',
              cameraEnabled: secretCameraEnabled,
              cameraFacing,
              userLocation,
              userTimezone,
            })
          );

          if (keepaliveTimerRef.current) window.clearInterval(keepaliveTimerRef.current);
          keepaliveTimerRef.current = window.setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              try {
                ws.send(JSON.stringify({ type: 'ping' }));
              } catch {}
            }
          }, 18000);

          try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
              audio: {
                channelCount: 1,
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
                sampleRate: 16000,
              },
            });
            if (cancelled) {
              mediaStream.getTracks().forEach((tr) => tr.stop());
              return;
            }
            streamRef.current = mediaStream;
            const inCtx = new AudioContext({ sampleRate: 16000 });
            if (inCtx.state === 'suspended') {
              await inCtx.resume().catch(() => {});
            }
            inputCtxRef.current = inCtx;
            const source = inCtx.createMediaStreamSource(mediaStream);

            // Filtro passa-altas para cortar ruídos mecânicos, vibrações e vento/AC (< 90Hz)
            const highpass = inCtx.createBiquadFilter();
            highpass.type = 'highpass';
            highpass.frequency.setValueAtTime(90, inCtx.currentTime);
            highpass.Q.setValueAtTime(0.7, inCtx.currentTime);

            // Realce de presença na faixa de fala humana (2.4kHz)
            const presence = inCtx.createBiquadFilter();
            presence.type = 'peaking';
            presence.frequency.setValueAtTime(2400, inCtx.currentTime);
            presence.gain.setValueAtTime(3.0, inCtx.currentTime);
            presence.Q.setValueAtTime(1.0, inCtx.currentTime);

            source.connect(highpass);
            highpass.connect(presence);

            const inAnalyser = inCtx.createAnalyser();
            inAnalyser.fftSize = 64;
            presence.connect(inAnalyser);
            inputAnalyserRef.current = inAnalyser;

            // 1024 samples (~64ms) para velocidade absurda de voz em tempo real
            const processor = inCtx.createScriptProcessor(1024, 1, 1);
            processorRef.current = processor;

            let speechHangover = 0;

            processor.onaudioprocess = (e) => {
              if (
                micMutedRef.current ||
                !sessionReadyRef.current ||
                ws.readyState !== WebSocket.OPEN
              ) {
                return;
              }

              const sens = micSensitivityRef.current;
              const noiseGateRms = sens === 'high' ? 0.002 : sens === 'low' ? 0.01 : 0.004;
              const peakThreshold = sens === 'high' ? 0.007 : sens === 'low' ? 0.022 : 0.012;

              const tonySpeaking = activeSourcesRef.current.length > 0 || isSpeakingRef.current;
              if (focusModeRef.current && tonySpeaking) {
                const floatCheck = e.inputBuffer.getChannelData(0);
                let checkSum = 0;
                for (let i = 0; i < floatCheck.length; i++) checkSum += floatCheck[i] * floatCheck[i];
                const checkRms = Math.sqrt(checkSum / floatCheck.length);
                const interruptThreshold = sens === 'high' ? 0.016 : sens === 'low' ? 0.034 : 0.022;
                if (checkRms < interruptThreshold) {
                  return; // Ignora eco enquanto Tonics fala
                }
                for (const s of activeSourcesRef.current) {
                  try { s.stop(); } catch {}
                }
                activeSourcesRef.current = [];
                if (outputCtxRef.current) {
                  nextStartTimeRef.current = outputCtxRef.current.currentTime;
                }
                setIsSpeaking(false);
              }

              const floatData = e.inputBuffer.getChannelData(0);

              if (focusModeRef.current) {
                let sumSq = 0;
                let peak = 0;
                for (let i = 0; i < floatData.length; i++) {
                  const val = Math.abs(floatData[i]);
                  sumSq += floatData[i] * floatData[i];
                  if (val > peak) peak = val;
                }
                const rms = Math.sqrt(sumSq / floatData.length);

                if (rms >= noiseGateRms && peak >= peakThreshold) {
                  speechHangover = 15;
                } else if (speechHangover > 0) {
                  speechHangover--;
                } else {
                  return;
                }
              }

              const b64 = pcmFloat32ToBase64(floatData);
              ws.send(JSON.stringify({ type: 'audio', data: b64 }));
            };

            presence.connect(processor);
            processor.connect(inCtx.destination);
          } catch {
            setIsMicMuted(true);
          }
        };

        ws.onmessage = (event) => {
          const msg = JSON.parse(event.data);

          if (msg.type === 'pong') {
            return;
          } else if (msg.type === 'ready') {
            sessionReadyRef.current = true;
            reconnectAttemptRef.current = 0;
            setStatus('connected');
            setErrorMsg('');
            ws.send(
              JSON.stringify({
                type: 'text',
                text: 'Oi! Acabei de entrar na chamada. Me cumprimente rápido em 1 frase super viva e direta (com a novidade do dia da Bíblia se aplicável) e já puxe assunto!',
              })
            );
          } else if (msg.type === 'audio' && msg.data) {
            if (!soundEnabledRef.current || !outputCtxRef.current) return;
            const ctx = outputCtxRef.current;
            if (ctx.state === 'suspended') {
              ctx.resume().catch(() => {});
            }
            const float32 = base64ToFloat32Pcm(msg.data);
            const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
            audioBuffer.getChannelData(0).set(float32);

            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            if (outputAnalyserRef.current) {
              source.connect(outputAnalyserRef.current);
            } else {
              source.connect(ctx.destination);
            }

            const startAt = Math.max(ctx.currentTime + 0.01, nextStartTimeRef.current);
            source.start(startAt);
            nextStartTimeRef.current = startAt + audioBuffer.duration;
            activeSourcesRef.current.push(source);
            setIsSpeaking(true);

            source.onended = () => {
              activeSourcesRef.current = activeSourcesRef.current.filter(
                (s) => s !== source
              );
              if (activeSourcesRef.current.length === 0) {
                setIsSpeaking(false);
              }
            };
          } else if (msg.type === 'interrupted') {
            for (const src of activeSourcesRef.current) {
              try {
                src.stop();
              } catch {
                // ignore
              }
            }
            activeSourcesRef.current = [];
            if (outputCtxRef.current) {
              nextStartTimeRef.current = outputCtxRef.current.currentTime;
            }
            setIsSpeaking(false);
          } else if (msg.type === 'inputTranscript' && msg.text) {
            setTranscripts((prev) => {
              const last = prev[prev.length - 1];
              const fullUserText =
                last && last.role === 'user' ? last.text + msg.text : msg.text;
              const reaction = analyzeReactionFromText(
                fullUserText,
                'user',
                personalityRef.current
              );
              triggerReaction(reaction.mood, reaction.cue);

              if (fullUserText.length >= 16 && fullUserText !== lastAutoCmdCheckRef.current) {
                lastAutoCmdCheckRef.current = fullUserText;
                const autoRes = maybeAutoRegisterCommand(fullUserText, 'voice_call');
                if (autoRes.saved) {
                  onBibleUpdated?.(autoRes.bible);
                  triggerReaction('celebrate', '📖 Comando salvo na Bíblia!');
                }
              }

              if (last && last.role === 'user') {
                return [
                  ...prev.slice(0, -1),
                  { ...last, text: fullUserText },
                ];
              }
              return [...prev, { role: 'user', text: msg.text }];
            });
          } else if (msg.type === 'outputTranscript' && msg.text) {
            setTranscripts((prev) => {
              const last = prev[prev.length - 1];
              const fullAssistantText =
                last && last.role === 'assistant'
                  ? last.text + msg.text
                  : msg.text;
              const reaction = analyzeReactionFromText(
                fullAssistantText,
                'assistant',
                personalityRef.current
              );
              triggerReaction(reaction.mood, reaction.cue);

              if (/(tá errado|ta errado|embolad|gaguej|cortad|fala direito|repete)/i.test(fullAssistantText)) {
                setSpeechFeedbackNote('Correção sincera: pronúncia precisa sair limpa sem embolar!');
              } else if (/(vai pagar|paga prenda|prenda|flexão|flexoes|polichinelo)/i.test(fullAssistantText)) {
                setSpeechStrikeCount((s) => Math.max(3, s));
                setActivePenalty((prevPenalty) => prevPenalty || 'Faltou natividade — cumpra a prenda ou repita 5x perfeito!');
              } else if (/(agora sim|perfeito|nativo|mandou bem|acertou)/i.test(fullAssistantText)) {
                setSpeechStrikeCount(0);
                setSpeechFeedbackNote(null);
                setActivePenalty(null);
              }

              if (last && last.role === 'assistant') {
                return [
                  ...prev.slice(0, -1),
                  { ...last, text: fullAssistantText },
                ];
              }
              return [...prev, { role: 'assistant', text: msg.text }];
            });
          } else if (msg.type === 'webSources' && Array.isArray(msg.sources)) {
            setTranscripts((prev) => {
              const last = prev[prev.length - 1];
              if (last && last.role === 'assistant') {
                return [
                  ...prev.slice(0, -1),
                  { ...last, sources: msg.sources },
                ];
              }
              return [
                ...prev,
                { role: 'assistant', text: '🌐 Fontes consultadas:', sources: msg.sources },
              ];
            });
          } else if (msg.type === 'toolCall' && Array.isArray(msg.calls)) {
            const responses = msg.calls.map((c: any) => {
              if (c.name === 'trocar_camera') {
                const lado = String(c.args?.lado || '').toLowerCase();
                const nextFacing: CameraFacing =
                  lado.includes('verso') || lado.includes('tras') || lado.includes('back')
                    ? 'environment'
                    : 'user';
                onSetCameraFacing(nextFacing);
                triggerReaction(
                  'gazeShift',
                  nextFacing === 'environment' ? '📷 Câmera traseira!' : '📷 Câmera frontal!'
                );
                return {
                  id: c.id,
                  name: c.name,
                  response: {
                    ok: true,
                    facing: nextFacing,
                    mensagem: `Câmera alternada para ${nextFacing === 'environment' ? 'verso (traseira)' : 'frente (frontal)'}.`,
                  },
                };
              }
              if (c.name === 'salvar_comando_biblia') {
                const cmdText = String(c.args?.comando || '').trim();
                const nextBible = registerTonicsCommand(cmdText, {
                  createTask: true,
                  targetScreen: 'voice_call',
                });
                onBibleUpdated?.(nextBible);
                triggerReaction('celebrate', '📖 Salvo na Bíblia!');
                return {
                  id: c.id,
                  name: c.name,
                  response: {
                    ok: true,
                    mensagem: `Comando salvo automaticamente na Bíblia do Tonics: "${cmdText}".`,
                  },
                };
              }
              if (c.name === 'registrar_tropeco_fala') {
                const acertou = Boolean(c.args?.acertou);
                const motivo = String(c.args?.motivo || '').trim();
                const palavraAlvo = String(c.args?.palavraAlvo || '').trim();
                const prendaArg = String(c.args?.prenda || '').trim();
                if (acertou) {
                  sfx.correct();
                  setSpeechStrikeCount(0);
                  setSpeechFeedbackNote(null);
                  setActivePenalty(null);
                  triggerReaction('celebrate', '🎯 Natividade 100%!', 'celebrate');
                  return {
                    id: c.id,
                    name: c.name,
                    response: { ok: true, strikes: 0, status: 'Pronúncia limpa aprovada!' },
                  };
                } else {
                  sfx.error();
                  let nextStrikes = 1;
                  setSpeechStrikeCount((prev) => {
                    nextStrikes = prev + 1;
                    if (nextStrikes >= 3 || prendaArg) {
                      setActivePenalty(
                        prendaArg ||
                          `Repetir "${palavraAlvo || 'a frase'}" 5 vezes perfeitamente sem embolar ou pagar 5 flexões!`
                      );
                    }
                    return nextStrikes;
                  });
                  setSpeechFeedbackNote(
                    motivo || `Pronúncia embolada/errada${palavraAlvo ? ` em "${palavraAlvo}"` : ''}. Repita direito!`
                  );
                  triggerReaction(
                    'angry',
                    prendaArg ? '🔥 Vai pagar prenda!' : '❌ Tá errado! Repete!',
                    'angry_glare'
                  );
                  return {
                    id: c.id,
                    name: c.name,
                    response: {
                      ok: true,
                      strikes: nextStrikes,
                      nivelIgnorancia: nextStrikes >= 3 ? 'MAXIMO_PRENDA' : nextStrikes === 2 ? 'ALTO' : 'FIRME',
                    },
                  };
                }
              }
              if (c.name === 'abrir_estudo_crianca') {
                sfx.success();
                triggerReaction('celebrate', '🧒 Estudo Kids!', 'wave_arm');
                if (onOpenKidsStudy) {
                  window.setTimeout(() => {
                    cleanupAudio();
                    onOpenKidsStudy();
                  }, 2400);
                }
                return {
                  id: c.id,
                  name: c.name,
                  response: {
                    ok: true,
                    mensagem:
                      'Estudo para Crianças ativado automaticamente! Termine a frase animada e deixe a criança explorar.',
                  },
                };
              }
              return {
                id: c.id,
                name: c.name,
                response: executarToolMemoria(c.name, c.args || {}),
              };
            });
            onMemoriesUpdated(listar_memorias());
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'toolResponse', responses }));
            }
          } else if (msg.type === 'switchToNormal') {
            onSwitchToNormal();
            triggerReaction('happy', '💚 Modo Normal ativado');
          } else if (msg.type === 'closed') {
            sessionReadyRef.current = false;
            cleanupAudio();
            scheduleAutoReconnect(
              'A conexão de voz encerrou após várias tentativas. Toque em Reconectar Voz.'
            );
          } else if (msg.type === 'error') {
            sessionReadyRef.current = false;
            cleanupAudio();
            scheduleAutoReconnect(msg.message || 'Erro ao conectar com Gemini Live.');
          }
        };

        ws.onerror = () => {
          sessionReadyRef.current = false;
          scheduleAutoReconnect('Instabilidade na conexão em tempo real.');
        };

        ws.onclose = () => {
          sessionReadyRef.current = false;
          if (!cancelled) {
            setIsSpeaking(false);
            activeSourcesRef.current = [];
          }
        };
      } catch (err: any) {
        if (!cancelled) {
          scheduleAutoReconnect(err.message || 'Erro ao iniciar chamada.');
        }
      }
    }

    startLiveSession();

    return () => {
      cancelled = true;
      sessionReadyRef.current = false;
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (keepaliveTimerRef.current) {
        window.clearInterval(keepaliveTimerRef.current);
        keepaliveTimerRef.current = null;
      }
      cleanupAudio();
      if (cueTimerRef.current) window.clearTimeout(cueTimerRef.current);
    };
  }, [reconnectNonce]);

  function cleanupAudio() {
    sessionReadyRef.current = false;
    if (keepaliveTimerRef.current) {
      window.clearInterval(keepaliveTimerRef.current);
      keepaliveTimerRef.current = null;
    }
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.close();
    }
  }

  const handleSendTextInCall = () => {
    resumeAudioContexts();
    const clean = textInput.trim();
    if (!clean) return;
    const reaction = analyzeReactionFromText(clean, 'user', personality);
    triggerReaction(reaction.mood, reaction.cue);

    const autoRes = maybeAutoRegisterCommand(clean, 'voice_call');
    if (autoRes.saved) {
      onBibleUpdated?.(autoRes.bible);
      triggerReaction('celebrate', '📖 Comando salvo na Bíblia!');
    }

    setTranscripts((prev) => [...prev, { role: 'user', text: clean }]);
    setTextInput('');
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && sessionReadyRef.current) {
      wsRef.current.send(JSON.stringify({ type: 'text', text: clean }));
    }
  };

  const handleFinishCall = () => {
    cleanupAudio();
    const userTurns = transcripts.filter((tr) => tr.role === 'user').length;
    const computedScore = Math.min(98, 76 + userTurns * 3 + Math.floor(Math.random() * 6));
    setFinalScore(computedScore);
    setMood('celebrate');
    setStatus('summary');
  };

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (status === 'summary') {
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    const callStats = { minutes: mins, pronunciationScore: finalScore };
    return (
      <div className="min-h-screen bg-[#08090C] text-white flex flex-col justify-between p-6">
        <div className="max-w-lg mx-auto w-full flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              onReturnWelcome ? onReturnWelcome(callStats) : onEndCall(callStats)
            }
            className="min-h-[40px] px-3.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-200 hover:text-white hover:border-neutral-600 flex items-center gap-1.5 text-xs font-semibold transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar para Tela Inicial</span>
          </button>
          <button
            type="button"
            onClick={() => onEndCall(callStats)}
            className="min-h-[40px] px-3.5 rounded-full bg-neutral-900 border border-neutral-800 text-emerald-300 hover:text-emerald-200 text-xs font-semibold transition"
          >
            Ir ao Painel
          </button>
        </div>

        <div className="max-w-lg mx-auto w-full my-auto py-4 space-y-6 text-center">
          <CharacterStage
            gender={gender}
            personality={personality}
            mood="celebrate"
            size="md"
          />
          <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto">
              <Award className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold font-display">{t.avgScore}</h2>
            <div className="text-5xl font-black text-emerald-400 tabular-nums">
              {finalScore}
              <span className="text-lg text-neutral-400 font-semibold">/100</span>
            </div>
            <p className="text-sm text-neutral-400">
              {personality === 'durona'
                ? 'Até que não passou tanta vergonha assim! Bora melhorar mais na próxima.'
                : 'Mandou muito bem na conversa de hoje! Cada minuto destrava sua fluência.'}
            </p>
            <div className="text-xs text-neutral-400 pt-2 border-t border-neutral-800 flex justify-around tabular-nums">
              <span>Duração: {formatDuration(elapsedSeconds)}</span>
              <span>Turno(s): {transcripts.filter((x) => x.role === 'user').length}</span>
            </div>
          </div>
          <PronunciationBreakdownChart />
        </div>

        <div className="max-w-lg mx-auto w-full pb-2 space-y-2.5">
          <button
            type="button"
            onClick={() => onEndCall(callStats)}
            className="w-full py-4 rounded-full bg-white text-black font-bold text-base hover:bg-neutral-200 transition"
          >
            {t.saveChanges}
          </button>
          <button
            type="button"
            onClick={() =>
              onReturnWelcome ? onReturnWelcome(callStats) : onEndCall(callStats)
            }
            className="w-full py-3.5 rounded-full bg-neutral-900 border border-neutral-700 text-white font-bold text-sm hover:bg-neutral-800 transition flex items-center justify-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar para Tela Inicial</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen text-white flex flex-col justify-between p-4 sm:p-6 transition-colors duration-500 ${
        personality === 'durona'
          ? 'bg-gradient-to-b from-[#210907] via-[#0D0707] to-[#08090C]'
          : 'bg-gradient-to-b from-[#071812] via-[#090B0E] to-[#08090C]'
      }`}
    >
      {HiddenCameraElement}

      {/* Top Bar - Responsive Mobile Optimized */}
      <div className="max-w-3xl mx-auto w-full flex items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={() => {
                cleanupAudio();
                onBack();
              }}
              className="h-9 sm:h-10 px-2 sm:px-3 rounded-full bg-neutral-900/85 border border-neutral-800 text-neutral-200 hover:text-white hover:border-neutral-600 flex items-center gap-1 text-xs font-semibold transition shrink-0"
              title="Voltar para o início do painel"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Voltar</span>
            </button>
          )}
          {onOpenMenu && (
            <button
              type="button"
              onClick={onOpenMenu}
              className="w-9 h-9 sm:w-10 sm:h-10 px-2 rounded-full bg-neutral-900/85 border border-neutral-800 text-neutral-200 hover:text-white hover:border-neutral-600 flex items-center justify-center gap-1 text-xs font-semibold transition shrink-0"
              title="Abrir Menu do Tonics"
            >
              <Menu className="w-4 h-4" />
              <span className="hidden md:inline">Menu</span>
            </button>
          )}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-300 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                status === 'connected'
                  ? 'bg-emerald-400 animate-pulse'
                  : status === 'error'
                    ? 'bg-red-500'
                    : 'bg-amber-400 animate-pulse'
              }`}
            />
            <span className="truncate max-w-[90px] xs:max-w-[140px] sm:max-w-[200px]">
              {status === 'connected'
                ? `${t.liveActive} · ${formatDuration(elapsedSeconds)}`
                : status === 'error'
                  ? 'Erro na chamada'
                  : 'Conectando...'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Study Music Toggle */}
          {onOpenStudyMusic && (
            <button
              type="button"
              onClick={onOpenStudyMusic}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-neutral-900/85 border border-neutral-800 text-emerald-400 hover:text-emerald-300 hover:border-emerald-500/50 flex items-center justify-center text-xs font-semibold transition shrink-0"
              title="Música de Estudo & Foco (Lo-Fi, Spotify, YouTube)"
            >
              <Music className="w-4 h-4" />
            </button>
          )}

          {/* Location permission / real-time GPS toggle */}
          <button
            type="button"
            onClick={onToggleLocation}
            className={`w-9 h-9 sm:w-10 sm:h-10 sm:px-2.5 rounded-full border flex items-center justify-center gap-1 text-xs font-semibold transition shrink-0 ${
              locationEnabled && userLocation
                ? 'bg-sky-500/20 border-sky-400/70 text-sky-300'
                : 'bg-neutral-900/80 border-neutral-800 text-neutral-400 hover:text-white'
            }`}
            title={
              locationEnabled && userLocation
                ? 'Localização em tempo real ativa'
                : 'Ativar localização em tempo real'
            }
          >
            <MapPin className="w-4 h-4" />
            <span className="hidden md:inline">
              {locationEnabled && userLocation ? 'GPS' : 'Local'}
            </span>
          </button>

          {/* Discreet Secret Camera Toggle */}
          <button
            type="button"
            onClick={onToggleSecretCamera}
            className={`w-9 h-9 sm:w-10 sm:h-10 sm:px-2.5 rounded-full border flex items-center justify-center gap-1.5 text-xs font-semibold transition shrink-0 ${
              secretCameraEnabled
                ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-300'
                : 'bg-neutral-900/80 border-neutral-800 text-neutral-400 hover:text-white'
            }`}
            title={
              secretCameraEnabled
                ? 'Câmera discreta ligada (toque para desligar)'
                : 'Ativar câmera discreta para Tonics ver você'
            }
          >
            {secretCameraEnabled ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
            <span className="hidden md:inline">
              {secretCameraEnabled
                ? cameraLiveActive
                  ? cameraFacing === 'environment'
                    ? 'Verso'
                    : 'Frente'
                  : 'Abrindo...'
                : 'Visão'}
            </span>
          </button>

          {secretCameraEnabled && (
            <button
              type="button"
              onClick={() =>
                onSetCameraFacing(cameraFacing === 'user' ? 'environment' : 'user')
              }
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-neutral-900/80 border border-neutral-700 text-neutral-200 hover:text-white flex items-center justify-center gap-1 text-xs font-semibold transition shrink-0"
              title="Trocar câmera Frente / Verso"
            >
              <SwitchCamera className="w-4 h-4" />
            </button>
          )}

          {/* Botão Foco Total / Não Perturbe (Isolamento de Ruído e Trava de Fala) */}
          <button
            type="button"
            onClick={handleToggleFocus}
            className={`w-9 h-9 sm:w-10 sm:h-10 sm:px-2.5 rounded-full border flex items-center justify-center gap-1 text-xs font-semibold transition shrink-0 ${
              internalFocusMode
                ? 'bg-emerald-500/20 border-emerald-400/80 text-emerald-300 shadow-sm'
                : 'bg-neutral-900/80 border-neutral-800 text-neutral-400 hover:text-white'
            }`}
            title={
              internalFocusMode
                ? 'Modo Foco Total Ativo: Ignora ruídos de fundo e impede que barulhos externos cortem a fala do Tony'
                : 'Foco Livre: Modo aberto onde qualquer som pode interromper'
            }
          >
            {internalFocusMode ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            ) : (
              <Shield className="w-4 h-4 text-neutral-400" />
            )}
            <span className="hidden md:inline">
              {internalFocusMode ? 'Foco' : 'Livre'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-neutral-900/80 border border-neutral-800 text-neutral-300 hover:text-white transition shrink-0"
            title="Som"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      {/* Center Stage & Live Transcript */}
      <div className="max-w-3xl mx-auto w-full my-auto py-4 flex flex-col items-center gap-5">
        <CharacterStage
          gender={gender}
          personality={personality}
          mood={
            isSpeaking
              ? mood === 'angry'
                ? 'angry'
                : mood === 'grimace'
                  ? 'grimace'
                  : mood === 'gazeShift'
                    ? 'gazeShift'
                    : 'speaking'
              : userSpeaking
                ? 'listening'
                : mood
          }
          pose={pose}
          isSpeaking={isSpeaking}
          audioLevel={audioLevel}
          userSpeaking={userSpeaking}
          userAudioLevel={userAudioLevel}
          cameraWatching={secretCameraEnabled && status === 'connected'}
          reactionCue={reactionCue}
          size="lg"
          onTapWithZone={(touchInfo: TouchTapInfo) => {
            const intensity = touchInfo.intensity || 'suave';
            sfx.touchImpact(intensity);
            tapCountRef.current += 1;
            const tapIdx = tapCountRef.current;
            const poses: CharacterPose[] = [
              'approach',
              'reach_out',
              'grimace',
              'peek_glasses',
              'wave_arm',
              'point_arm',
              'angry_glare',
              'celebrate',
              'surprised',
            ];
            const nextPose: CharacterPose = touchInfo.isAggressive
              ? 'recoil_hit'
              : poses[tapIdx % poses.length];
            let pool = VOICE_TAP_WORDS.filter(
              (w) => !usedVoiceTapWordsRef.current.has(w) && w !== lastVoiceTapWordRef.current
            );
            if (pool.length === 0) {
              usedVoiceTapWordsRef.current.clear();
              pool = VOICE_TAP_WORDS.filter((w) => w !== lastVoiceTapWordRef.current);
            }
            const chosenWord = touchInfo.isAggressive
              ? '🛡️ Ei, calma!'
              : pool[Math.floor(Math.random() * pool.length)] || '✨ Novidade!';
            usedVoiceTapWordsRef.current.add(chosenWord);
            lastVoiceTapWordRef.current = chosenWord;

            triggerReaction(
              touchInfo.isAggressive
                ? 'angry'
                : nextPose === 'grimace'
                  ? 'grimace'
                  : nextPose === 'angry_glare'
                    ? 'angry'
                    : nextPose === 'celebrate' || nextPose === 'approach'
                      ? 'celebrate'
                      : 'surprised',
              chosenWord,
              nextPose
            );
            if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
              wsRef.current.send(
                JSON.stringify({
                  type: 'text',
                  text: touchInfo.isAggressive
                    ? `[SENSOR DE AGRESSÃO FÍSICA nº ${tapIdx} · sequência ${touchInfo.tapStreak} · região: ${touchInfo.zone}] O usuário acabou de bater/tocar muito forte e rápido em você como agressão! Você SENTIU o impacto fisicamente! Reaja na hora em defesa com emoção real, sem travar!`
                    : `[SENSIBILIDADE FÍSICA AO TOQUE nº ${tapIdx} · intensidade ${intensity} · sequência ${touchInfo.tapStreak} · região: ${touchInfo.zone}] O usuário acabou de tocar fisicamente em você na região "${touchInfo.zone}" na tela! Você SENTIU o toque de verdade (${touchInfo.tapStreak >= 2 ? 'está tocando várias vezes seguidas, reaja às cócegas/cutucadas!' : 'sinta o toque direto!'}). Reaja imediatamente com fala clara e sem repetir nada!`,
                })
              );
            }
          }}
        />

        {/* Indicador de Foco, Natividade & Pressão/Prenda */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {internalFocusMode && (
            <div className="text-[11px] text-emerald-300 bg-emerald-950/60 border border-emerald-700/60 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Foco Total · Rigor Nativo Ativo</span>
            </div>
          )}
          {speechStrikeCount > 0 && (
            <div
              className={`text-[11px] px-3 py-1 rounded-full flex items-center gap-1.5 border font-bold tabular-nums ${
                speechStrikeCount >= 3
                  ? 'bg-red-950/90 border-red-500 text-red-200'
                  : 'bg-amber-950/80 border-amber-500/70 text-amber-200'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-red-400" />
              <span>
                Pressão Nível {speechStrikeCount}
                {speechStrikeCount >= 3 ? ' · VAI PAGAR PRENDA!' : ' · Repita Sem Embolar'}
              </span>
            </div>
          )}
          {isSpeaking && (
            <button
              type="button"
              onClick={() => {
                for (const s of activeSourcesRef.current) {
                  try {
                    s.stop();
                  } catch {}
                }
                activeSourcesRef.current = [];
                if (outputCtxRef.current) {
                  nextStartTimeRef.current = outputCtxRef.current.currentTime;
                }
                setIsSpeaking(false);
              }}
              className="text-[11px] text-amber-300 bg-neutral-900/95 border border-amber-500/50 hover:bg-neutral-800 px-3 py-1 rounded-full flex items-center gap-1.5 transition shadow animate-pulse"
              title="Interromper fala do Tony para falar agora"
            >
              <Mic className="w-3.5 h-3.5 text-amber-400" />
              <span>Interromper fala</span>
            </button>
          )}
        </div>

        {(speechFeedbackNote || activePenalty) && (
          <div className="w-full max-w-xl rounded-2xl bg-red-950/55 border border-red-500/45 px-4 py-3 space-y-2">
            {speechFeedbackNote && (
              <div className="flex items-center gap-2 text-xs font-semibold text-red-100">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{speechFeedbackNote}</span>
              </div>
            )}
            {activePenalty && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-red-500/25">
                <span className="text-xs font-bold text-amber-200">
                  Prenda ativa: {activePenalty}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sfx.correct();
                    setActivePenalty(null);
                    setSpeechStrikeCount(0);
                    setSpeechFeedbackNote(null);
                    if (
                      wsRef.current &&
                      wsRef.current.readyState === WebSocket.OPEN &&
                      sessionReadyRef.current
                    ) {
                      wsRef.current.send(
                        JSON.stringify({
                          type: 'text',
                          text: 'Já paguei a prenda! Pode mandar o próximo desafio para eu falar perfeito como nativo.',
                        })
                      );
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs inline-flex items-center gap-1 shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Paguei a Prenda!</span>
                </button>
              </div>
            )}
          </div>
        )}

        {cameraError && secretCameraEnabled && (
          <div className="bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs px-3.5 py-2 rounded-2xl max-w-md text-center">
            {cameraError}
          </div>
        )}

        {status === 'error' && (
          <div className="bg-red-500/15 border border-red-500/40 text-red-200 text-xs px-4 py-3 rounded-2xl max-w-md text-center space-y-2.5">
            <p>{errorMsg}</p>
            <button
              type="button"
              onClick={() => {
                reconnectAttemptRef.current = 0;
                setStatus('connecting');
                setReconnectNonce((n) => n + 1);
              }}
              className="px-4 py-2 rounded-full bg-white text-black font-bold text-xs inline-flex items-center gap-1.5 hover:bg-neutral-200 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reconectar Voz</span>
            </button>
          </div>
        )}

        <div className="w-full max-w-xl space-y-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Tamanho das Letras
            </span>
            <div className="inline-flex items-center gap-1 bg-neutral-900/90 border border-neutral-800 rounded-xl p-1">
              {(
                [
                  { id: 'normal', label: 'A', title: 'Normal' },
                  { id: 'grande', label: 'A+', title: 'Grande' },
                  { id: 'extra', label: 'A++', title: 'Extra Grande' },
                  { id: 'gigante', label: 'A+++', title: 'Gigante' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.title}
                  onClick={() => {
                    setTextSize(opt.id);
                    onChangeLiveTextSize?.(opt.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition ${
                    textSize === opt.id
                      ? 'bg-emerald-400 text-black'
                      : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div
            ref={transcriptBoxRef}
            className="w-full bg-neutral-900/75 border border-neutral-800/90 backdrop-blur-md rounded-3xl p-4 h-56 sm:h-64 overflow-y-auto space-y-3"
          >
            {transcripts.length === 0 ? (
              <div
                className={`h-full flex items-center justify-center text-neutral-400 text-center px-4 ${
                  textSize === 'gigante'
                    ? 'text-lg sm:text-xl'
                    : textSize === 'extra'
                      ? 'text-base sm:text-lg'
                      : 'text-sm sm:text-base'
                }`}
              >
                {status === 'connected'
                  ? 'Pode falar no microfone ou digitar abaixo! Pergunte o que quiser sem limites.'
                  : 'Preparando áudio em tempo real...'}
              </div>
            ) : (
              transcripts.map((item, idx) => {
                const bubbleSizeClass =
                  textSize === 'gigante'
                    ? 'text-xl sm:text-2xl leading-relaxed'
                    : textSize === 'extra'
                      ? 'text-lg sm:text-xl leading-relaxed'
                      : textSize === 'grande'
                        ? 'text-base sm:text-lg leading-relaxed'
                        : 'text-sm sm:text-base leading-relaxed';
                return (
                  <div
                    key={idx}
                    className={`flex flex-col ${item.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 ${bubbleSizeClass} ${
                        item.role === 'user'
                          ? 'bg-white text-black font-medium'
                          : personality === 'durona'
                            ? 'bg-orange-950/80 border border-orange-500/30 text-orange-50'
                            : 'bg-neutral-800 text-neutral-100'
                      }`}
                    >
                      {item.text}
                    </div>
                    {item.sources && item.sources.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1.5 max-w-[88%]">
                        {item.sources.slice(0, 3).map((src, sIdx) => (
                          <a
                            key={sIdx}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-sky-300 hover:text-sky-200 underline underline-offset-2"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span className="truncate max-w-[200px]">
                              {src.title || src.url}
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="max-w-xl mx-auto w-full space-y-3 pb-2">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => {
              setTextInput(e.target.value);
              if (e.target.value.length > 0 && !isSpeaking) {
                setMood('listening');
              }
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSendTextInCall()}
            placeholder={t.chatPlaceholder}
            className="flex-1 bg-neutral-900/90 border border-neutral-800 rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
          />
          <button
            type="button"
            onClick={handleSendTextInCall}
            className="min-w-[46px] min-h-[46px] rounded-full bg-white text-black flex items-center justify-center hover:bg-neutral-200 transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-center gap-5 pt-1">
          <button
            type="button"
            onClick={() => {
              resumeAudioContexts();
              setIsMicMuted((m) => !m);
            }}
            className={`min-w-[56px] min-h-[56px] rounded-full flex items-center justify-center border transition ${
              isMicMuted
                ? 'bg-neutral-900 border-neutral-700 text-neutral-400'
                : 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
            }`}
            title={isMicMuted ? 'Ativar microfone' : 'Silenciar microfone'}
          >
            {isMicMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          <button
            type="button"
            onClick={handleFinishCall}
            className="px-6 min-h-[56px] rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-sm flex items-center gap-2 shadow-xl transition"
          >
            <PhoneOff className="w-5 h-5" />
            <span>{t.endCall}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
