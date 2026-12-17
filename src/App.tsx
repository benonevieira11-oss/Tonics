import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Settings,
  BookOpen,
  MessageSquare,
  Award,
  Brain,
  ArrowRight,
  ChevronLeft,
  Check,
  X,
  BarChart2,
  Play,
  Flame,
  Smile,
  Send,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  SwitchCamera,
  MapPin,
  ExternalLink,
  Heart,
  Cpu,
  Activity,
  RotateCcw,
  History,
  Shield,
  ShieldCheck,
  Menu,
  ListTodo,
  Sparkles,
  LogIn,
  Lock,
  Gauge,
  CheckSquare,
  Square,
  Home,
  Timer,
  Puzzle,
  Zap,
  FolderOpen,
  TrendingUp,
  Target,
  Calendar,
  Scale,
  Headphones,
  Compass,
  Wand2,
  HelpCircle,
  Baby,
  Wrench,
  Mail,
  UserCheck,
  SlidersHorizontal,
  BookmarkCheck,
  BookA,
  Hand,
  Globe,
  Shirt,
} from 'lucide-react';
import {
  Language,
  Personality,
  SpeechStyle,
  LANGUAGE_OPTIONS,
  SPEECH_STYLE_OPTIONS,
  WORLD_LANGUAGES_EXTRA,
  UI_COPY,
} from './data/i18n';
import { LESSON_STAGES } from './data/lessons';
import {
  CharacterStage,
  CharacterMood,
  CharacterPose,
  TouchTapInfo,
} from './components/CharacterStage';
import { AvatarCustomizerModal } from './components/AvatarCustomizerModal';
import {
  AvatarCustomization,
  loadAvatarCustomization,
  saveAvatarCustomization,
  EYE_ACCESSORIES,
} from './data/avatarCatalog';
import { OrionMemoryPanel } from './components/OrionMemoryPanel';
import { VoiceCallView } from './components/VoiceCallView';
import { TonicsBibleView } from './components/TonicsBibleView';
import { PronunciationBreakdownChart } from './components/PronunciationBreakdownChart';
import {
  TonicsArcadeGame,
  ArcadeGameMode,
  ArcadeDifficulty,
} from './components/TonicsArcadeGame';
import { OrionProcessDomainView } from './components/OrionProcessDomainView';
import { KidsStudyView } from './components/KidsStudyView';
import { TonyDreamsView } from './components/TonyDreamsView';
import { SupremoView } from './components/SupremoView';
import { UniversalDictionaryModal } from './components/UniversalDictionaryModal';
import { LoginTutorialModal, LoginModalTab } from './components/LoginTutorialModal';
import {
  TonicsGuideModal,
  HiddenThingsModal,
  GuideDestination,
} from './components/TonicsGuideAndSecretsModals';
import {
  listar_memorias,
  executarToolMemoria,
  MemoryItem,
} from './utils/memory';
import {
  loadTonicsBible,
  saveTonicsBible,
  logTonicsAction,
  rotateTodayNoveltyTopic,
  getTodayNoveltyTopic,
  buildTonicsBiblePayload,
  registerTonicsCommand,
  maybeAutoRegisterCommand,
  recordActionAsTask,
  toggleBibleTask,
  TonicsBibleState,
  TonicsHiddenAbilityItem,
  TONICS_HIDDEN_ABILITIES,
} from './utils/tonicsBible';
import {
  loadLearningCheckpoint,
  saveLearningCheckpoint,
  saveLearningCheckpointNotes,
  formatCheckpointTime,
  LearningCheckpointState,
  CheckpointScreen,
} from './utils/learningCheckpoint';
import { useSecretCamera, CameraFacing } from './hooks/useSecretCamera';
import { useRealtimeLocation } from './hooks/useRealtimeLocation';
import { useVoiceInput } from './hooks/useVoiceInput';
import { analyzeReactionFromText } from './utils/reactions';
import {
  getCachedGeminiAudio,
  setCachedGeminiAudio,
  setGeminiTtsCooldown,
  isGeminiTtsInCooldown,
  stopStandaloneGeminiSpeech,
} from './utils/geminiTts';
import {
  sfx,
  setAppSoundEnabled,
  installGlobalButtonSfx,
} from './utils/soundEffects';

type Screen =
  | 'welcome'
  | 'voice_choice'
  | 'personality_choice'
  | 'onboarding'
  | 'dashboard'
  | 'voice_call'
  | 'quiz'
  | 'lessons'
  | 'chat'
  | 'progress'
  | 'arcade'
  | 'process_domain'
  | 'kids_study'
  | 'tony_dreams'
  | 'supremo';

interface VoiceOption {
  id: string;
  name: string;
  gender: 'M' | 'F';
  tone: string;
}

interface UserPrefs {
  targetLanguage: Language;
  explanationLanguage: Language;
  personality: Personality;
  voiceName: string;
  voiceGender: 'M' | 'F';
  liveVoiceName: string;
  liveVoiceGender: 'M' | 'F';
  timeGoalIndex: number;
  level: string;
  blocker: string;
  weeklySpeaking: string;
  dailyMinutes: string;
  soundEnabled: boolean;
  onboarded: boolean;
  secretCameraEnabled: boolean;
  cameraFacing: CameraFacing;
  locationEnabled: boolean;
  focusMode: boolean;
  voiceSpeed: 'normal' | 'agile' | 'turbo';
  micSensitivity: 'low' | 'normal' | 'high';
  quizAutoNext: boolean;
  userGoal: string;
  speechStyle: SpeechStyle;
  customTargetLanguage: string;
  touchSensorEnabled: boolean;
  syncLiveVoice: boolean;
  liveTextSize: 'normal' | 'grande' | 'extra' | 'gigante';
  googleUser?: { email: string; name: string } | null;
  appleUser?: { email: string; name: string } | null;
  emailUser?: { email: string; name: string } | null;
  completedTasks: string[];
  goalStartedAt?: string;
}

export interface ActionHistoryItem {
  id: string;
  timestamp: string;
  type: 'quiz' | 'arcade' | 'processo' | 'licao' | 'voz' | 'chat' | 'criancas' | 'sonhos' | 'supremo';
  detail: string;
  isCorrect: boolean;
}

interface ProgressData {
  weeklyMinutes: number;
  streakDays: number;
  pronunciationHistory: number[];
  completedLessons: string[];
  quizzesCompleted: number;
  totalCorrect: number;
  totalIncorrect: number;
  quizCorrect: number;
  quizIncorrect: number;
  arcadeCorrect: number;
  arcadeIncorrect: number;
  processCorrect: number;
  processIncorrect: number;
  recentActionHistory: ActionHistoryItem[];
}

const DEFAULT_VOICES: VoiceOption[] = [
  { id: 'Zephyr', name: 'Zephyr', gender: 'F', tone: 'Suave e brilhante' },
  { id: 'Kore', name: 'Kore', gender: 'F', tone: 'Firme e expressiva' },
  { id: 'Aoede', name: 'Aoede', gender: 'F', tone: 'Calorosa e natural' },
  { id: 'Leda', name: 'Leda', gender: 'F', tone: 'Jovem e energética' },
  { id: 'Puck', name: 'Puck', gender: 'M', tone: 'Divertido e ágil' },
  { id: 'Charon', name: 'Charon', gender: 'M', tone: 'Calmo e profundo' },
  { id: 'Fenrir', name: 'Fenrir', gender: 'M', tone: 'Intenso e marcante' },
  { id: 'Orus', name: 'Orus', gender: 'M', tone: 'Claro e confiante' },
];

interface SurpriseTaskItem {
  id: string;
  title: string;
  desc: string;
  difficultyLevel: 1 | 2 | 3 | 4;
  targetScreen: Screen;
  arcadeMode?: ArcadeGameMode;
  surprisePrompt?: string;
}

const SURPRISE_TASKS: SurpriseTaskItem[] = [
  {
    id: 'task_voice_daily',
    title: 'Conversa ao Vivo Sem Limites',
    desc: 'Fale com o Tonics usando o microfone e câmera perceptiva.',
    difficultyLevel: 1,
    targetScreen: 'voice_call',
  },
  {
    id: 'task_lesson_stage',
    title: 'Lições Guiadas: Frases Essenciais',
    desc: 'Ouça frases reais e marque uma etapa concluída.',
    difficultyLevel: 1,
    targetScreen: 'lessons',
  },
  {
    id: 'task_quiz_5',
    title: 'Desafio Quiz Relâmpago A-D',
    desc: 'Responda perguntas inéditas com voz ou toque.',
    difficultyLevel: 2,
    targetScreen: 'quiz',
  },
  {
    id: 'task_arcade_builder',
    title: 'Jogo: Construtor de Frases',
    desc: 'Monte frases corretas na ordem certa antes de errar.',
    difficultyLevel: 2,
    targetScreen: 'arcade',
    arcadeMode: 'builder',
  },
  {
    id: 'task_arcade_run',
    title: 'Jogo: Survival 15 Níveis',
    desc: 'Teste seus reflexos no jogo progressivo com 3 vidas.',
    difficultyLevel: 3,
    targetScreen: 'arcade',
    arcadeMode: 'survival',
  },
  {
    id: 'task_arcade_turbo',
    title: 'Jogo: Corrida Turbo 60s',
    desc: 'Responda o máximo de desafios em 60 segundos com combo.',
    difficultyLevel: 3,
    targetScreen: 'arcade',
    arcadeMode: 'turbo',
  },
  {
    id: 'task_process_orion',
    title: 'Domínio de Processos Orion',
    desc: 'Separe palavras certas e erradas em tempo real.',
    difficultyLevel: 3,
    targetScreen: 'process_domain',
  },
  {
    id: 'task_chat_slang',
    title: 'Surpresa: Gíria Nativa do Dia',
    desc: 'Aprenda uma expressão secreta que nativos usam todo dia.',
    difficultyLevel: 3,
    targetScreen: 'chat',
    surprisePrompt: 'Me surpreenda! Me ensine uma gíria ou expressão super autêntica e inesperada no idioma que estou aprendendo, com um exemplo engraçado.',
  },
  {
    id: 'task_chat_improv',
    title: 'Nível 4: Roleplay de Improviso',
    desc: 'Simule uma cena real intensa respondendo no idioma alvo.',
    difficultyLevel: 4,
    targetScreen: 'chat',
    surprisePrompt: 'Inicie agora um roleplay de Nível 4 (difícil) comigo em uma situação real inesperada (ex: aeroporto, entrevista ou restaurante agitado) e me desafie a responder no idioma alvo!',
  },
  {
    id: 'task_chat_twister',
    title: 'Nível 4: Trava-Línguas & Debate Nativo',
    desc: 'Treine dicção avançada e argumentação sem medo.',
    difficultyLevel: 4,
    targetScreen: 'chat',
    surprisePrompt: 'Me dê um trava-línguas avançado de Nível 4 no idioma alvo com pronúncia explicada e depois me faça uma pergunta polêmica para eu debater com você!',
  },
];

const DEFAULT_PREFS: UserPrefs = {
  targetLanguage: 'en',
  explanationLanguage: 'pt',
  personality: 'normal',
  voiceName: 'Zephyr',
  voiceGender: 'F',
  liveVoiceName: 'Zephyr',
  liveVoiceGender: 'F',
  timeGoalIndex: 2,
  level: 'Umas palavrinhas',
  blocker: 'Vergonha de errar',
  weeklySpeaking: 'Zero',
  dailyMinutes: '10',
  soundEnabled: true,
  onboarded: false,
  secretCameraEnabled: false,
  cameraFacing: 'user',
  locationEnabled: false,
  focusMode: true,
  voiceSpeed: 'normal',
  micSensitivity: 'normal',
  quizAutoNext: false,
  userGoal: '',
  speechStyle: 'natural',
  customTargetLanguage: '',
  touchSensorEnabled: true,
  syncLiveVoice: true,
  liveTextSize: 'grande',
  googleUser: null,
  appleUser: null,
  emailUser: null,
  completedTasks: [],
  goalStartedAt: new Date().toISOString(),
};

const DEFAULT_PROGRESS: ProgressData = {
  weeklyMinutes: 18,
  streakDays: 3,
  pronunciationHistory: [74, 79, 83, 86],
  completedLessons: [],
  quizzesCompleted: 0,
  totalCorrect: 14,
  totalIncorrect: 2,
  quizCorrect: 8,
  quizIncorrect: 1,
  arcadeCorrect: 4,
  arcadeIncorrect: 1,
  processCorrect: 2,
  processIncorrect: 0,
  recentActionHistory: [
    {
      id: 'init_1',
      timestamp: 'Hoje',
      type: 'quiz',
      detail: 'Treino de Vocabulário Básico: 8 acertos',
      isCorrect: true,
    },
    {
      id: 'init_2',
      timestamp: 'Hoje',
      type: 'arcade',
      detail: 'Tonics Survival: Avançou no Nível 4',
      isCorrect: true,
    },
  ],
};

export default function App() {
  const [prefs, setPrefs] = useState<UserPrefs>(() => {
    try {
      const saved = localStorage.getItem('tonics_prefs');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_PREFS,
          ...parsed,
          targetLanguage: parsed.targetLanguage || DEFAULT_PREFS.targetLanguage,
          explanationLanguage: parsed.explanationLanguage || DEFAULT_PREFS.explanationLanguage,
          personality: parsed.personality === 'durona' ? 'durona' : 'normal',
          voiceName: parsed.voiceName || DEFAULT_PREFS.voiceName,
          voiceGender: parsed.voiceGender === 'M' ? 'M' : 'F',
          syncLiveVoice: parsed.syncLiveVoice !== false,
          liveVoiceName:
            parsed.syncLiveVoice !== false
              ? parsed.voiceName || DEFAULT_PREFS.voiceName
              : parsed.liveVoiceName || parsed.voiceName || DEFAULT_PREFS.liveVoiceName,
          liveVoiceGender:
            parsed.syncLiveVoice !== false
              ? parsed.voiceGender === 'M'
                ? 'M'
                : 'F'
              : parsed.liveVoiceGender === 'M' || parsed.liveVoiceGender === 'F'
                ? parsed.liveVoiceGender
                : parsed.voiceGender === 'M'
                  ? 'M'
                  : 'F',
          liveTextSize:
            parsed.liveTextSize === 'normal' ||
            parsed.liveTextSize === 'extra' ||
            parsed.liveTextSize === 'gigante'
              ? parsed.liveTextSize
              : 'grande',
          timeGoalIndex:
            typeof parsed.timeGoalIndex === 'number' && !Number.isNaN(parsed.timeGoalIndex)
              ? parsed.timeGoalIndex
              : DEFAULT_PREFS.timeGoalIndex,
          level: parsed.level || DEFAULT_PREFS.level,
          blocker: parsed.blocker || DEFAULT_PREFS.blocker,
          weeklySpeaking: parsed.weeklySpeaking || DEFAULT_PREFS.weeklySpeaking,
          dailyMinutes: String(parsed.dailyMinutes || DEFAULT_PREFS.dailyMinutes),
          soundEnabled:
            typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
          onboarded: Boolean(parsed.onboarded),
          secretCameraEnabled: Boolean(parsed.secretCameraEnabled),
          cameraFacing: parsed.cameraFacing === 'environment' ? 'environment' : 'user',
          locationEnabled: Boolean(parsed.locationEnabled),
          focusMode: parsed.focusMode !== false,
          voiceSpeed:
            parsed.voiceSpeed === 'agile' || parsed.voiceSpeed === 'turbo'
              ? parsed.voiceSpeed
              : 'normal',
          micSensitivity:
            parsed.micSensitivity === 'low' || parsed.micSensitivity === 'high'
              ? parsed.micSensitivity
              : 'normal',
          quizAutoNext: Boolean(parsed.quizAutoNext),
          userGoal: typeof parsed.userGoal === 'string' ? parsed.userGoal : '',
          speechStyle:
            parsed.speechStyle === 'giria' ||
            parsed.speechStyle === 'formal' ||
            parsed.speechStyle === 'completo'
              ? parsed.speechStyle
              : 'natural',
          customTargetLanguage:
            typeof parsed.customTargetLanguage === 'string'
              ? parsed.customTargetLanguage
              : '',
          touchSensorEnabled: parsed.touchSensorEnabled !== false,
          googleUser: parsed.googleUser || null,
          appleUser: parsed.appleUser || null,
          emailUser: parsed.emailUser || null,
          completedTasks: Array.isArray(parsed.completedTasks) ? parsed.completedTasks : [],
          goalStartedAt:
            typeof parsed.goalStartedAt === 'string' && parsed.goalStartedAt
              ? parsed.goalStartedAt
              : DEFAULT_PREFS.goalStartedAt,
        };
      }
    } catch {
      // ignore
    }
    return DEFAULT_PREFS;
  });

  const [progress, setProgress] = useState<ProgressData>(() => {
    try {
      const saved = localStorage.getItem('tonics_progress');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_PROGRESS,
          ...parsed,
          pronunciationHistory: Array.isArray(parsed.pronunciationHistory)
            ? parsed.pronunciationHistory
            : DEFAULT_PROGRESS.pronunciationHistory,
          completedLessons: Array.isArray(parsed.completedLessons)
            ? parsed.completedLessons
            : DEFAULT_PROGRESS.completedLessons,
          totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : DEFAULT_PROGRESS.totalCorrect,
          totalIncorrect: typeof parsed.totalIncorrect === 'number' ? parsed.totalIncorrect : DEFAULT_PROGRESS.totalIncorrect,
          quizCorrect: typeof parsed.quizCorrect === 'number' ? parsed.quizCorrect : DEFAULT_PROGRESS.quizCorrect,
          quizIncorrect: typeof parsed.quizIncorrect === 'number' ? parsed.quizIncorrect : DEFAULT_PROGRESS.quizIncorrect,
          arcadeCorrect: typeof parsed.arcadeCorrect === 'number' ? parsed.arcadeCorrect : DEFAULT_PROGRESS.arcadeCorrect,
          arcadeIncorrect: typeof parsed.arcadeIncorrect === 'number' ? parsed.arcadeIncorrect : DEFAULT_PROGRESS.arcadeIncorrect,
          processCorrect: typeof parsed.processCorrect === 'number' ? parsed.processCorrect : DEFAULT_PROGRESS.processCorrect,
          processIncorrect: typeof parsed.processIncorrect === 'number' ? parsed.processIncorrect : DEFAULT_PROGRESS.processIncorrect,
          recentActionHistory: Array.isArray(parsed.recentActionHistory) ? parsed.recentActionHistory : DEFAULT_PROGRESS.recentActionHistory,
        };
      }
    } catch {
      // ignore
    }
    return DEFAULT_PROGRESS;
  });

  const [screen, setScreen] = useState<Screen>(() =>
    prefs.onboarded ? 'dashboard' : 'welcome'
  );
  const [voices, setVoices] = useState<VoiceOption[]>(DEFAULT_VOICES);
  const [memories, setMemories] = useState<MemoryItem[]>(() => listar_memorias());
  const [bible, setBible] = useState<TonicsBibleState>(() => loadTonicsBible());
  const [showMemoryPanel, setShowMemoryPanel] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'geral' | 'conta'>('geral');
  const [accountSavedNotice, setAccountSavedNotice] = useState(false);
  const [showBibleModal, setShowBibleModal] = useState(false);
  const [showAppMenu, setShowAppMenu] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginProvider, setLoginProvider] = useState<'google' | 'apple' | 'email'>('google');
  const [loginNameInput, setLoginNameInput] = useState('');
  const [loginEmailInput, setLoginEmailInput] = useState('');
  const [goalInput, setGoalInput] = useState(() => prefs.userGoal || '');
  const [quizRoundCount, setQuizRoundCount] = useState(0);
  const [surpriseNotice, setSurpriseNotice] = useState<string | null>(null);
  const [newCommandInput, setNewCommandInput] = useState('');
  const [arcadeInitialMode, setArcadeInitialMode] = useState<ArcadeGameMode>('survival');
  const [arcadeInitialDifficulty, setArcadeInitialDifficulty] =
    useState<ArcadeDifficulty>('normal');
  const [taskLevelFilter, setTaskLevelFilter] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showHiddenThingsModal, setShowHiddenThingsModal] = useState(false);
  const [showDictionaryModal, setShowDictionaryModal] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [avatarCustomization, setAvatarCustomization] = useState<AvatarCustomization>(() =>
    loadAvatarCustomization()
  );
  const handleUpdateAvatarCustomization = (next: AvatarCustomization) => {
    setAvatarCustomization(next);
    saveAvatarCustomization(next);
  };
  const [loginModalInitialTab, setLoginModalInitialTab] = useState<LoginModalTab>('tutorial');
  const [testedHiddenIds, setTestedHiddenIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tonics_hidden_tested_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const quizAutoNextTimerRef = useRef<number | null>(null);

  // Character reaction state
  const [mood, setMood] = useState<CharacterMood>(
    prefs.personality === 'durona' ? 'angry' : 'idle'
  );
  const [characterPose, setCharacterPose] = useState<CharacterPose>('idle');
  const [reactionCue, setReactionCue] = useState<string | null>(null);
  const [characterSpeechBubble, setCharacterSpeechBubble] = useState<string | null>(null);
  const cueTimerRef = useRef<number | null>(null);
  const poseTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const speechWatchdogRef = useRef<number | null>(null);
  const visionInFlightRef = useRef<boolean>(false);
  const lastVisionReactAtRef = useRef<number>(0);
  const visionRateLimitUntilRef = useRef<number>(0);
  const recentVisionLinesRef = useRef<string[]>([]);
  const tapCountRef = useRef<number>(0);
  const usedTapWordsRef = useRef<Set<string>>(new Set());
  const lastTapWordRef = useRef<string>('');
  const [isCharacterSpeaking, setIsCharacterSpeaking] = useState(false);
  const [ttsAudioLevel, setTtsAudioLevel] = useState(0);
  const [samplingVoiceId, setSamplingVoiceId] = useState<string | null>(null);

  const triggerReaction = (
    nextMood: CharacterMood,
    cue?: string,
    nextPose?: CharacterPose,
    spokenBubble?: string
  ) => {
    setMood(nextMood);
    if (nextPose) {
      setCharacterPose(nextPose);
      if (poseTimerRef.current) window.clearTimeout(poseTimerRef.current);
      poseTimerRef.current = window.setTimeout(() => setCharacterPose('idle'), 3200);
    }
    if (cue) {
      setReactionCue(cue);
      if (cueTimerRef.current) window.clearTimeout(cueTimerRef.current);
      cueTimerRef.current = window.setTimeout(() => setReactionCue(null), 2600);
    }
    if (spokenBubble) {
      setCharacterSpeechBubble(spokenBubble);
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = window.setTimeout(() => setCharacterSpeechBubble(null), 5500);
    }
  };

  // Personality warning modal
  const [showDuronaWarning, setShowDuronaWarning] = useState(false);
  const [duronaAcceptedMessage, setDuronaAcceptedMessage] = useState<string | null>(null);

  // Onboarding state (1..8)
  const [onboardStep, setOnboardStep] = useState(1);
  const [loadingPct, setLoadingPct] = useState(1);

  // Quiz state
  const [quizData, setQuizData] = useState<{
    question: string;
    japaneseReading?: string;
    options: string[];
    correct: number;
    explanation: string;
    commentCorrect?: string;
    commentWrong?: string;
  } | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [recentQuizQuestions, setRecentQuizQuestions] = useState<string[]>([]);
  const [autoSpeakEnabled, setAutoSpeakEnabled] = useState(true);
  const [quizVoiceReply, setQuizVoiceReply] = useState<{
    user: string;
    assistant: string;
  } | null>(null);
  const [quizVoiceLoading, setQuizVoiceLoading] = useState(false);

  // Chat state
  const [chatMessages, setChatMessages] = useState<
    Array<{
      role: 'user' | 'assistant';
      text: string;
      sources?: Array<{ url: string; title?: string }>;
    }>
  >([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Persistent "Onde Você Parou" checkpoint & active lesson stage
  const [learningCheckpoint, setLearningCheckpoint] =
    useState<LearningCheckpointState>(() => loadLearningCheckpoint());
  const [checkpointNoteDraft, setCheckpointNoteDraft] = useState<string>(
    () => loadLearningCheckpoint().notes || ''
  );
  const [checkpointSavedFlash, setCheckpointSavedFlash] = useState(false);
  const [activeStageId, setActiveStageId] = useState<string>(
    () => loadLearningCheckpoint().current?.stageId || LESSON_STAGES[0].id
  );

  // Audio player ref, anti-overlap generation lock, real-time speech meter & TTS cooldown ref
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsGenerationRef = useRef<number>(0);
  const ttsAbortControllerRef = useRef<AbortController | null>(null);
  const tapVisionAbortRef = useRef<AbortController | null>(null);
  const lastTouchMetaRef = useRef<TouchTapInfo>({
    zone: 'corpo',
    nx: 0,
    ny: 0,
    tapStreak: 1,
  });
  const ttsCooldownUntilRef = useRef<number>(0);
  const ttsBurstRef = useRef<number>(0);
  const ttsAnalyserRef = useRef<AnalyserNode | null>(null);
  const ttsCtxRef = useRef<AudioContext | null>(null);
  const sharedTtsCtxRef = useRef<AudioContext | null>(null);
  const lastInterimReactRef = useRef<number>(0);
  const screenTouchRef = useRef<{ lastAt: number; streak: number; lastTriggerAt: number }>({
    lastAt: 0,
    streak: 0,
    lastTriggerAt: 0,
  });

  // Stop any standalone/app TTS immediately before opening Live Voice Call so voices NEVER mix
  useEffect(() => {
    if (screen === 'voice_call') {
      stopSpeaking();
      stopStandaloneGeminiSpeech();
    }
  }, [screen]);

  // Real-time location & timezone
  const {
    location: userLocation,
    timezone: userTimezone,
    status: locationStatus,
    errorMsg: locationError,
    requestLocation,
  } = useRealtimeLocation(prefs.locationEnabled);

  // Secret background camera for Dashboard, Chat & Quiz screens when user opts in
  const {
    isActive: chatCameraActive,
    captureFrameBase64: captureChatFrame,
    HiddenCameraElement: ChatHiddenCameraElement,
  } = useSecretCamera({
    enabled:
      prefs.secretCameraEnabled &&
      (screen === 'dashboard' || screen === 'chat' || screen === 'quiz'),
    facing: prefs.cameraFacing,
    onFrame: (b64, motionScore) => {
      if (
        motionScore > 0.21 &&
        !chatLoading &&
        !quizVoiceLoading &&
        !isCharacterSpeaking
      ) {
        triggerReaction('gazeShift', '👀 Vi você mexendo!', 'peek_glasses');
        const now = Date.now();
        if (now - lastVisionReactAtRef.current > 8500) {
          void triggerVisionOrTapReaction('camera_watch', b64);
        }
      }
    },
  });

  const t = UI_COPY[prefs.explanationLanguage];
  const isDurona = prefs.personality === 'durona';

  useEffect(() => {
    localStorage.setItem('tonics_prefs', JSON.stringify(prefs));
    setAppSoundEnabled(prefs.soundEnabled);
  }, [prefs]);

  useEffect(() => {
    localStorage.setItem('tonics_hidden_tested_v1', JSON.stringify(testedHiddenIds));
  }, [testedHiddenIds]);

  useEffect(() => {
    localStorage.setItem('tonics_progress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    const cleanupSfx = installGlobalButtonSfx();
    fetch('/api/voices')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.voices) && data.voices.length > 0) {
          setVoices(data.voices);
        }
      })
      .catch(() => {});

    // Pre-warm SpeechSynthesis voice list across Chrome/Edge/Safari (emergency fallback only)
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      const onVoices = () => window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', onVoices);
      return () => {
        cleanupSfx();
        window.speechSynthesis.removeEventListener?.('voiceschanged', onVoices);
      };
    }
    return cleanupSfx;
  }, []);

  // Screen-wide Touch & Aggression Sensor (feels rapid taps / blows anywhere on screen)
  useEffect(() => {
    const activeTouchScreens = new Set<Screen>([
      'dashboard',
      'chat',
      'quiz',
      'lessons',
      'progress',
      'tony_dreams',
      'supremo',
      'kids_study',
    ]);
    if (!prefs.touchSensorEnabled || !activeTouchScreens.has(screen)) return;
    if (
      showSettings ||
      showLoginModal ||
      showDictionaryModal ||
      showMemoryPanel ||
      showBibleModal ||
      showAppMenu ||
      showGuideModal ||
      showHiddenThingsModal
    ) {
      return;
    }

    const onScreenPointerDown = (ev: PointerEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest(
          'button, input, textarea, select, a, label, [role="button"], [data-character-stage="true"]'
        )
      ) {
        return;
      }
      const now = Date.now();
      const st = screenTouchRef.current;
      const intervalMs = st.lastAt > 0 ? now - st.lastAt : 9999;
      const streak = intervalMs < 700 ? st.streak + 1 : 1;
      st.lastAt = now;
      st.streak = streak;

      const pressure = typeof ev.pressure === 'number' ? ev.pressure : 0.5;
      const isAggressive = (streak >= 4 && intervalMs < 240) || pressure >= 0.85;
      const intensity: TouchTapInfo['intensity'] = isAggressive
        ? 'agressivo'
        : streak >= 2
          ? 'insistente'
          : 'suave';

      // Trigger immediately on aggressive strike, rapid multi-tap anywhere, or background touch on dashboard
      const shouldFire =
        isAggressive ||
        streak >= 2 ||
        (screen === 'dashboard' && now - st.lastTriggerAt > 1200);
      if (!shouldFire) return;
      if (!isAggressive && now - st.lastTriggerAt < 480) return;
      st.lastTriggerAt = now;

      const nx = Math.max(-1, Math.min(1, (ev.clientX / Math.max(1, window.innerWidth)) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (ev.clientY / Math.max(1, window.innerHeight)) * 2 - 1));

      handleCharacterTap({
        zone: 'tela',
        nx,
        ny,
        tapStreak: streak,
        intensity,
        isAggressive,
        pressure,
        intervalMs,
      });
    };

    window.addEventListener('pointerdown', onScreenPointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onScreenPointerDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    prefs.touchSensorEnabled,
    screen,
    showSettings,
    showLoginModal,
    showDictionaryModal,
    showMemoryPanel,
    showBibleModal,
    showAppMenu,
    showGuideModal,
    showHiddenThingsModal,
  ]);

  const getBibleContextString = () => {
    const totalActs = progress.totalCorrect + progress.totalIncorrect;
    const accuracy = totalActs > 0 ? Math.round((progress.totalCorrect / totalActs) * 100) : 100;
    return buildTonicsBiblePayload({
      bible,
      weeklyMinutes: progress.weeklyMinutes,
      streakDays: progress.streakDays,
      quizzesCompleted: progress.quizzesCompleted,
      completedLessonsCount: progress.completedLessons.length,
      memoriesCount: memories.length,
      totalCorrect: progress.totalCorrect,
      totalIncorrect: progress.totalIncorrect,
      accuracy,
    });
  };

  const recordBibleActivity = (
    type: 'voz' | 'quiz' | 'chat' | 'licao' | 'memoria' | 'sistema',
    summary: string
  ) => {
    const updated = logTonicsAction(type, summary);
    setBible(updated);
  };

  const recordCheckpoint = (input: {
    screen: CheckpointScreen;
    detail: string;
    stageId?: string;
    arcadeMode?: ArcadeGameMode;
    arcadeDifficulty?: ArcadeDifficulty;
    topicHint?: string;
    nextStepHint?: string;
  }) => {
    const next = saveLearningCheckpoint({
      ...input,
      targetLanguage: prefs.targetLanguage,
      explanationLanguage: prefs.explanationLanguage,
    });
    setLearningCheckpoint(next);
  };

  const resumeFromCheckpoint = () => {
    const cur = learningCheckpoint.current;
    setShowAppMenu(false);
    setShowBibleModal(false);
    setPrefs((p) => ({ ...p, onboarded: true }));
    if (!cur) {
      setScreen('lessons');
      return;
    }
    if (cur.stageId) {
      setActiveStageId(cur.stageId);
    }
    if (cur.arcadeMode) {
      setArcadeInitialMode(cur.arcadeMode);
    }
    if (cur.arcadeDifficulty) {
      setArcadeInitialDifficulty(cur.arcadeDifficulty);
    }
    setScreen(cur.screen);
    if (cur.screen === 'quiz' && !quizData) {
      void loadQuizQuestion();
    }
    sfx.magic();
    triggerReaction('happy', `📌 Retomando: ${cur.screenLabel}!`);
  };

  const handleSaveCheckpointNote = () => {
    const next = saveLearningCheckpointNotes(checkpointNoteDraft);
    setLearningCheckpoint(next);
    setCheckpointSavedFlash(true);
    window.setTimeout(() => setCheckpointSavedFlash(false), 1800);
    sfx.magic();
  };

  // Auto-save "Onde Você Parou" whenever navigating to a learning module or switching lesson stage
  useEffect(() => {
    if (
      screen === 'welcome' ||
      screen === 'voice_choice' ||
      screen === 'personality_choice' ||
      screen === 'onboarding' ||
      screen === 'dashboard'
    ) {
      return;
    }
    const currentStage =
      LESSON_STAGES.find((s) => s.id === activeStageId) || LESSON_STAGES[0];
    let detail = '';
    let nextStepHint = '';

    if (screen === 'lessons') {
      detail = `Fase ativa: ${currentStage.title[prefs.explanationLanguage] || currentStage.title.pt}`;
      nextStepHint = `Praticar e concluir "${currentStage.title.pt}"`;
    } else if (screen === 'quiz') {
      detail = quizData?.question
        ? `Quiz: ${String(quizData.question).slice(0, 110)}`
        : `Quiz interativo A-D (${prefs.targetLanguage.toUpperCase()})`;
      nextStepHint = 'Responder pergunta e avançar para a próxima rodada';
    } else if (screen === 'arcade') {
      detail = `Jogo (${arcadeInitialMode}) · Dificuldade ${arcadeInitialDifficulty}`;
      nextStepHint = `Continuar partida em ${arcadeInitialMode}`;
    } else if (screen === 'chat') {
      const lastUser = [...chatMessages].reverse().find((m) => m.role === 'user');
      detail = lastUser
        ? `Conversa sobre: ${lastUser.text.slice(0, 110)}`
        : `Chat livre de prática e pesquisa web`;
      nextStepHint = 'Enviar próxima pergunta ou praticar frase corrigida';
    } else if (screen === 'voice_call') {
      detail = `Chamada de Voz ao Vivo (${prefs.targetLanguage.toUpperCase()})`;
      nextStepHint = 'Retomar conversa ao vivo e treino de pronúncia';
    } else if (screen === 'process_domain') {
      detail = 'Domínio de Processos Orion (Certas vs. Erradas)';
      nextStepHint = 'Zerar palavras erradas na lista de revisão';
    } else if (screen === 'kids_study') {
      detail = 'Estudo para Crianças (3 anos ao Nível Completo)';
      nextStepHint = 'Escolher próximo desafio infantil divertido';
    } else if (screen === 'tony_dreams') {
      detail = 'Tarefas Tony: Sonhos, Objetivos & Conquistas';
      nextStepHint = 'Revisar análise diária e concluir passo do sonho';
    } else if (screen === 'supremo') {
      detail = 'Comando Automático Supremo (Olho, Som, Zoom & 3D)';
      nextStepHint = 'Continuar diagnóstico técnico ou conserto em 3D';
    } else if (screen === 'progress') {
      detail = 'Pasta de Evolução & Veredito da Meta';
      nextStepHint = 'Verificar módulos pendentes e praticar agora';
    }

    if (detail) {
      recordCheckpoint({
        screen: screen as CheckpointScreen,
        detail,
        stageId: screen === 'lessons' ? currentStage.id : undefined,
        arcadeMode: screen === 'arcade' ? arcadeInitialMode : undefined,
        arcadeDifficulty: screen === 'arcade' ? arcadeInitialDifficulty : undefined,
        nextStepHint,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, activeStageId, arcadeInitialMode, arcadeInitialDifficulty]);

  const recordUserAction = (
    type: 'quiz' | 'arcade' | 'processo' | 'licao' | 'voz' | 'chat' | 'criancas' | 'sonhos' | 'supremo',
    detail: string,
    isCorrect: boolean
  ) => {
    const item: ActionHistoryItem = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type,
      detail,
      isCorrect,
    };

    setProgress((prev) => {
      const nextCorrect = prev.totalCorrect + (isCorrect ? 1 : 0);
      const nextIncorrect = prev.totalIncorrect + (isCorrect ? 0 : 1);
      const nextQuizCorrect = prev.quizCorrect + (type === 'quiz' && isCorrect ? 1 : 0);
      const nextQuizIncorrect = prev.quizIncorrect + (type === 'quiz' && !isCorrect ? 1 : 0);
      const nextArcadeCorrect = prev.arcadeCorrect + (type === 'arcade' && isCorrect ? 1 : 0);
      const nextArcadeIncorrect = prev.arcadeIncorrect + (type === 'arcade' && !isCorrect ? 1 : 0);
      const nextProcessCorrect = prev.processCorrect + (type === 'processo' && isCorrect ? 1 : 0);
      const nextProcessIncorrect = prev.processIncorrect + (type === 'processo' && !isCorrect ? 1 : 0);

      const updated: ProgressData = {
        ...prev,
        totalCorrect: nextCorrect,
        totalIncorrect: nextIncorrect,
        quizCorrect: nextQuizCorrect,
        quizIncorrect: nextQuizIncorrect,
        arcadeCorrect: nextArcadeCorrect,
        arcadeIncorrect: nextArcadeIncorrect,
        processCorrect: nextProcessCorrect,
        processIncorrect: nextProcessIncorrect,
        quizzesCompleted: type === 'quiz' ? prev.quizzesCompleted + 1 : prev.quizzesCompleted,
        recentActionHistory: [item, ...(prev.recentActionHistory || []).slice(0, 39)],
      };

      try {
        localStorage.setItem('tonics_progress', JSON.stringify(updated));
      } catch {}

      return updated;
    });

    const nextBible = recordActionAsTask(
      type,
      `${isCorrect ? '✅ Acerto' : '❌ Erro'}: ${detail}`
    );
    setBible(nextBible);

    const actionScreenMap: Record<typeof type, CheckpointScreen> = {
      quiz: 'quiz',
      arcade: 'arcade',
      processo: 'process_domain',
      licao: 'lessons',
      voz: 'voice_call',
      chat: 'chat',
      criancas: 'kids_study',
      sonhos: 'tony_dreams',
      supremo: 'supremo',
    };
    recordCheckpoint({
      screen: actionScreenMap[type],
      detail,
      stageId: type === 'licao' ? activeStageId : undefined,
      arcadeMode: type === 'arcade' ? arcadeInitialMode : undefined,
      arcadeDifficulty: type === 'arcade' ? arcadeInitialDifficulty : undefined,
      nextStepHint: isCorrect
        ? 'Avançar para o próximo nível ou desafio'
        : 'Revisar esse ponto para consolidar 100%',
    });
  };

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, chatLoading]);

  // Real-time vocal amplitude loop when Tonics is speaking in Quiz, Chat, Lessons, Onboarding, or Voice Samples
  useEffect(() => {
    if (!isCharacterSpeaking) {
      setTtsAudioLevel(0);
      ttsBurstRef.current = 0;
      return;
    }
    let rafId = 0;
    const bins = new Uint8Array(32);

    const tick = (now: number) => {
      if (ttsAnalyserRef.current && audioRef.current && !audioRef.current.paused) {
        ttsAnalyserRef.current.getByteFrequencyData(bins);
        let sum = 0;
        for (let i = 0; i < bins.length; i++) sum += bins[i];
        const avg = sum / (bins.length * 255);
        setTtsAudioLevel(Math.min(1, avg * 2.5));
      } else {
        ttsBurstRef.current = Math.max(0, ttsBurstRef.current * 0.9);
        const speed = prefs.personality === 'durona' ? 0.019 : 0.013;
        const cadence =
          0.28 +
          Math.abs(Math.sin(now * speed)) * 0.36 +
          Math.abs(Math.sin(now * (speed * 2.3))) * 0.16;
        setTtsAudioLevel(Number(Math.min(1, Math.max(cadence, ttsBurstRef.current)).toFixed(3)));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isCharacterSpeaking, prefs.personality]);

  const triggerVisionOrTapReaction = async (
    interactionType: 'camera_watch' | 'tap',
    explicitFrame?: string | null,
    fallbackCueWord?: string,
    touchMeta?: TouchTapInfo
  ) => {
    if (Date.now() < visionRateLimitUntilRef.current) {
      if (interactionType === 'tap' && fallbackCueWord && prefs.soundEnabled) {
        const spokenWord = fallbackCueWord.replace(/[^\p{L}\p{N}\s!?.,-]/gu, '').trim();
        if (spokenWord) void playTtsLine(prefs.voiceName, prefs.explanationLanguage, spokenWord);
      }
      return;
    }
    if (visionInFlightRef.current && interactionType !== 'tap') return;
    if (
      interactionType === 'camera_watch' &&
      (isCharacterSpeaking ||
        chatLoading ||
        quizVoiceLoading ||
        Date.now() - lastVisionReactAtRef.current < 12000)
    ) {
      return;
    }

    let tapController: AbortController | null = null;
    if (interactionType === 'tap') {
      if (tapVisionAbortRef.current) {
        tapVisionAbortRef.current.abort();
      }
      tapController = new AbortController();
      tapVisionAbortRef.current = tapController;
    }

    visionInFlightRef.current = true;
    if (interactionType === 'camera_watch') {
      lastVisionReactAtRef.current = Date.now();
    }

    try {
      const frame =
        explicitFrame ?? (chatCameraActive ? captureChatFrame() : null);

      const resp = await fetch('/api/vision-react', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: tapController?.signal,
        body: JSON.stringify({
          imageBase64: frame || undefined,
          interactionType,
          tapCount: tapCountRef.current,
          tapStreak: touchMeta?.tapStreak ?? lastTouchMetaRef.current.tapStreak ?? 1,
          touchZone: touchMeta?.zone ?? lastTouchMetaRef.current.zone ?? 'corpo',
          touchIntensity: touchMeta?.intensity ?? lastTouchMetaRef.current.intensity ?? 'suave',
          screen,
          targetLanguage: prefs.targetLanguage,
          customTargetLanguage: prefs.customTargetLanguage,
          explanationLanguage: prefs.explanationLanguage,
          personality: prefs.personality,
          speechStyle: prefs.speechStyle,
          voiceName: prefs.voiceName,
          wantAudio: interactionType === 'tap' && prefs.soundEnabled,
          cameraFacing: prefs.cameraFacing,
          recentReactions: recentVisionLinesRef.current,
          bibleContext: getBibleContextString(),
          userTimezone,
          userMemorySummary: memories
            .slice(-8)
            .map((m) => m.texto)
            .join(' | '),
        }),
      });
      if (tapController?.signal.aborted) return;
      const data = await resp.json().catch(() => null);
      if (resp.status === 429 || data?.rateLimited) {
        visionRateLimitUntilRef.current = Date.now() + 25000;
      }
      if (!resp.ok || !data || data.rateLimited) {
        if (interactionType === 'tap' && fallbackCueWord && prefs.soundEnabled) {
          const spokenWord = fallbackCueWord.replace(/[^\p{L}\p{N}\s!?.,-]/gu, '').trim();
          if (spokenWord) void playTtsLine(prefs.voiceName, prefs.explanationLanguage, spokenWord);
        }
        return;
      }

      const validMoods = new Set<CharacterMood>([
        'idle',
        'grimace',
        'angry',
        'gazeShift',
        'surprised',
        'tease',
        'happy',
        'celebrate',
        'empathy',
      ]);
      const validPoses = new Set<CharacterPose>([
        'idle',
        'grimace',
        'angry_glare',
        'point_arm',
        'wave_arm',
        'facepalm',
        'peek_glasses',
        'celebrate',
        'surprised',
        'approach',
        'reach_out',
        'recoil_hit',
      ]);

      const nextMood: CharacterMood = validMoods.has(data.mood)
        ? data.mood
        : 'surprised';
      const nextPose: CharacterPose = validPoses.has(data.pose)
        ? data.pose
        : 'approach';

      if (data.isChildDetected === true || data.detectedAction === 'child_detected') {
        const kidLine =
          String(data.spokenLine || '').trim() ||
          'Ah, então tu é criança! Então o teu estudo é para criança, beleza? Bora lá!';
        recentVisionLinesRef.current = [
          ...recentVisionLinesRef.current.slice(-11),
          kidLine,
        ];
        sfx.success();
        triggerReaction('celebrate', data.cue || '🧒 Estudo Kids!', 'wave_arm', kidLine);
        setBible(
          recordActionAsTask(
            'criancas',
            'Criança detectada pela câmera — estudo infantil ativado automaticamente'
          )
        );
        if (prefs.soundEnabled) {
          void playTtsLine(prefs.voiceName, prefs.explanationLanguage, kidLine);
        }
        if (screen !== 'kids_study') {
          window.setTimeout(() => {
            setPrefs((p) => ({ ...p, onboarded: true }));
            setScreen('kids_study');
          }, 2400);
        }
        return;
      }

      if (data.shouldSpeak && data.spokenLine) {
        const line = String(data.spokenLine).trim();
        recentVisionLinesRef.current = [
          ...recentVisionLinesRef.current.slice(-11),
          line,
        ];
        triggerReaction(nextMood, data.cue || undefined, nextPose, line);
        if (prefs.soundEnabled) {
          if (data.audioBase64) {
            void playInlineOrTtsAudio(
              String(data.audioBase64),
              String(data.mimeType || 'audio/wav'),
              line,
              prefs.voiceName,
              prefs.explanationLanguage
            );
          } else {
            void playTtsLine(prefs.voiceName, prefs.explanationLanguage, line);
          }
        }
      } else if (interactionType === 'tap') {
        triggerReaction(nextMood, data.cue || fallbackCueWord || '👀', nextPose);
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      if (interactionType === 'tap' && fallbackCueWord && prefs.soundEnabled) {
        const spokenWord = fallbackCueWord.replace(/[^\p{L}\p{N}\s!?.,-]/gu, '').trim();
        if (spokenWord) void playTtsLine(prefs.voiceName, prefs.explanationLanguage, spokenWord);
      }
    } finally {
      if (interactionType !== 'tap' || tapVisionAbortRef.current === tapController) {
        visionInFlightRef.current = false;
      }
    }
  };

  // Periodic background camera check (catches looking away, rude gestures, phone distraction even with subtle movement)
  useEffect(() => {
    if (!chatCameraActive) return;
    if (screen !== 'dashboard' && screen !== 'chat' && screen !== 'quiz') return;

    const timer = window.setInterval(() => {
      if (!isCharacterSpeaking && !chatLoading && !quizVoiceLoading) {
        void triggerVisionOrTapReaction('camera_watch');
      }
    }, 14000);

    return () => window.clearInterval(timer);
  }, [chatCameraActive, screen, isCharacterSpeaking, chatLoading, quizVoiceLoading]);

  const AVATAR_TAP_WORDS_NORMAL = [
    '✨ Brilho!',
    '🚀 Decolando!',
    '🎯 Na mosca!',
    '🌟 Genial!',
    '🔥 Mandou bem!',
    '💡 Ideia!',
    '🎧 Conectado!',
    '🌈 Criativo!',
    '🦁 Coragem!',
    '🦋 Leveza!',
    '🎵 Ritmo!',
    '👏 Incrível!',
    '🏆 Vitória!',
    '📚 Sabedoria!',
    '⚡ Energia!',
    '🌍 Explorando!',
    '💎 Precioso!',
    '🍀 Sorte!',
    '😜 Careta!',
    '🎉 Festa!',
    '🗣️ Fluência!',
    '🛸 Épico!',
    '🔔 Atenção!',
    '💪 Firmeza!',
    '😎 Estilo!',
    '🥳 Alegria!',
    '🌻 Inspiração!',
    '🧩 Mistério!',
    '🎨 Arte!',
    '☀️ Radiante!',
    '🌙 Sereno!',
    '🐬 Ágil!',
    '🎓 Mestre!',
    '🍓 Doce!',
    '🎈 Livre!',
    '⭐ Estrela!',
  ];

  const AVATAR_TAP_WORDS_DURONA = [
    '🔥 Foco!',
    '⚡ Acorda!',
    '🎯 Bora!',
    '💪 Sem desculpa!',
    '👀 Tô de olho!',
    '😤 Capricha!',
    '🚀 Acelera!',
    '🥊 Treino!',
    '👏 Boa!',
    '🏆 Campeão!',
    '🦁 Garra!',
    '💎 Padrão!',
    '😜 Careta!',
    '🔔 Atenção!',
    '🗣️ Fala alto!',
    '🎤 Mostra!',
    '🧠 Pensa rápido!',
    '⚔️ Desafio!',
    '🌟 Brilha!',
    '💣 Impacto!',
    '🛑 Sem medo!',
    '🏁 Chegada!',
    '🌪️ Furacão!',
    '😎 Atitude!',
    '🎓 Evolui!',
    '⚙️ Precisão!',
    '🦅 Visão!',
    '🔊 Clareza!',
    '🔋 Carga máxima!',
    '🌋 Potência!',
  ];

  const handleCharacterTap = (touchInfo?: TouchTapInfo) => {
    const intensity = touchInfo?.intensity || 'suave';
    sfx.touchImpact(intensity);
    stopSpeaking();
    tapCountRef.current += 1;
    const tapIdx = tapCountRef.current;
    if (touchInfo) {
      lastTouchMetaRef.current = touchInfo;
    }
    const quickPoses: CharacterPose[] = [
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
    const quickPose: CharacterPose = touchInfo?.isAggressive
      ? 'recoil_hit'
      : quickPoses[tapIdx % quickPoses.length];

    const sourceList =
      prefs.personality === 'durona'
        ? AVATAR_TAP_WORDS_DURONA
        : AVATAR_TAP_WORDS_NORMAL;
    let available = sourceList.filter(
      (w) => !usedTapWordsRef.current.has(w) && w !== lastTapWordRef.current
    );
    if (available.length === 0) {
      usedTapWordsRef.current.clear();
      available = sourceList.filter((w) => w !== lastTapWordRef.current);
    }
    const chosenWord = touchInfo?.isAggressive
      ? '🛡️ Ei, golpe sentido!'
      : available[Math.floor(Math.random() * available.length)] || '✨ Novidade!';
    usedTapWordsRef.current.add(chosenWord);
    lastTapWordRef.current = chosenWord;
    recentVisionLinesRef.current = [
      ...recentVisionLinesRef.current.slice(-11),
      chosenWord,
    ];

    const nextMood: CharacterMood = touchInfo?.isAggressive
      ? 'angry'
      : quickPose === 'grimace'
        ? 'grimace'
        : quickPose === 'angry_glare'
          ? 'angry'
          : quickPose === 'celebrate' || quickPose === 'approach'
            ? 'celebrate'
            : 'surprised';

    triggerReaction(nextMood, chosenWord, quickPose);

    // Every physical tap fires a real-time unlimited Gemini response sensing touch zone, screen & aggression
    void triggerVisionOrTapReaction('tap', undefined, chosenWord, touchInfo || lastTouchMetaRef.current);
  };

  const stopSpeaking = () => {
    ttsGenerationRef.current += 1;
    if (ttsAbortControllerRef.current) {
      ttsAbortControllerRef.current.abort();
      ttsAbortControllerRef.current = null;
    }
    stopStandaloneGeminiSpeech();
    if (speechWatchdogRef.current) {
      window.clearTimeout(speechWatchdogRef.current);
      speechWatchdogRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    ttsAnalyserRef.current = null;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    ttsBurstRef.current = 0;
    setTtsAudioLevel(0);
    setIsCharacterSpeaking(false);
    setSamplingVoiceId(null);
  };

  const cleanTextForSpeech = (raw: string) =>
    raw
      .replace(/[*_`#>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 600);

  const playAudioDataUrlSafe = async (dataUrl: string, myGen: number) => {
    if (myGen !== ttsGenerationRef.current) return false;
    const audio = new Audio(dataUrl);
    audioRef.current = audio;
    try {
      let ctx = sharedTtsCtxRef.current;
      if (!ctx || ctx.state === 'closed') {
        ctx = new AudioContext();
        sharedTtsCtxRef.current = ctx;
      }
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (myGen !== ttsGenerationRef.current) return false;
      if (ctx.state === 'running') {
        const src = ctx.createMediaElementSource(audio);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        src.connect(analyser);
        analyser.connect(ctx.destination);
        ttsCtxRef.current = ctx;
        ttsAnalyserRef.current = analyser;
      }
    } catch {
      // fallback cleanly to native audio + synthetic vocal cadence
    }
    if (myGen !== ttsGenerationRef.current) return false;
    audio.onended = () => {
      if (myGen !== ttsGenerationRef.current) return;
      ttsAnalyserRef.current = null;
      setIsCharacterSpeaking(false);
      setSamplingVoiceId(null);
    };
    audio.onerror = () => {
      if (myGen !== ttsGenerationRef.current) return;
      ttsAnalyserRef.current = null;
      setIsCharacterSpeaking(false);
      setSamplingVoiceId(null);
    };
    const speedMultiplier =
      prefs.voiceSpeed === 'turbo' ? 1.14 : prefs.voiceSpeed === 'agile' ? 1.05 : 1.0;
    audio.playbackRate = speedMultiplier;
    await audio.play();
    return true;
  };

  const playInlineOrTtsAudio = async (
    audioBase64: string,
    mimeType: string,
    fallbackText: string,
    voiceName: string,
    language: Language,
    voiceIdTag?: string
  ) => {
    if (!prefs.soundEnabled) return;
    stopSpeaking();
    const myGen = ttsGenerationRef.current;
    const cleanSpeech = cleanTextForSpeech(fallbackText);
    const dataUrl = `data:${mimeType || 'audio/wav'};base64,${audioBase64}`;
    const cacheKey = `${voiceName || 'Zephyr'}|${language}|${prefs.personality}|${cleanSpeech || '__tap__'}`;
    setCachedGeminiAudio(cacheKey, dataUrl);
    setSamplingVoiceId(voiceIdTag || voiceName);
    setIsCharacterSpeaking(true);
    try {
      await playAudioDataUrlSafe(dataUrl, myGen);
    } catch (err: any) {
      if (err?.name === 'AbortError' || myGen !== ttsGenerationRef.current) return;
      void playTtsLine(voiceName, language, cleanSpeech, voiceIdTag);
    }
  };

  // Helper to speak sample or any line using the Gemini human voice with strict anti-overlap lock
  const playTtsLine = async (
    voiceName: string,
    language: Language,
    customText?: string,
    voiceIdTag?: string
  ) => {
    if (!prefs.soundEnabled) return;
    stopSpeaking();
    const myGen = ttsGenerationRef.current;

    const cleanSpeech = customText ? cleanTextForSpeech(customText) : undefined;
    if (customText && !cleanSpeech) return;

    setSamplingVoiceId(voiceIdTag || voiceName);
    setIsCharacterSpeaking(true);

    let fallbackSpeechText = cleanSpeech || t.heroSubtitle;
    const cacheKey = `${voiceName || 'Zephyr'}|${language}|${prefs.personality}|${cleanSpeech || '__sample__'}`;
    let dataUrl = getCachedGeminiAudio(cacheKey);

    const canTryCloudTts =
      Boolean(dataUrl) ||
      (Date.now() > ttsCooldownUntilRef.current && !isGeminiTtsInCooldown());

    if (canTryCloudTts) {
      try {
        if (!dataUrl) {
          const controller = new AbortController();
          ttsAbortControllerRef.current = controller;
          const timer = window.setTimeout(() => controller.abort(), 14500);
          const resp = await fetch('/api/voice-sample', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              voiceName,
              language,
              personality: prefs.personality,
              customText: cleanSpeech,
            }),
          });
          window.clearTimeout(timer);
          if (myGen !== ttsGenerationRef.current) return;
          if (resp.status === 429) {
            ttsCooldownUntilRef.current = Date.now() + 45_000;
            setGeminiTtsCooldown(45_000);
          }
          const data = await resp.json();
          if (myGen !== ttsGenerationRef.current) return;
          if (data?.text && !cleanSpeech) {
            fallbackSpeechText = String(data.text);
          }
          if (data?.fallbackToBrowserSpeech) {
            ttsCooldownUntilRef.current = Date.now() + 2_000;
            setGeminiTtsCooldown(2_000);
          } else if (resp.ok && data.audioBase64) {
            dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
            setCachedGeminiAudio(cacheKey, dataUrl);
          }
        }

        if (myGen !== ttsGenerationRef.current) return;

        if (dataUrl) {
          await playAudioDataUrlSafe(dataUrl, myGen);
          return;
        }
      } catch (err: any) {
        if (err?.name === 'AbortError' || myGen !== ttsGenerationRef.current) return;
        ttsCooldownUntilRef.current = Date.now() + 20_000;
      }
    }

    if (myGen !== ttsGenerationRef.current) return;

    if ('speechSynthesis' in window) {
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
      const targetLangCode = langMap[language] || 'pt-BR';
      const utt = new SpeechSynthesisUtterance(fallbackSpeechText);
      utt.lang = targetLangCode;
      const available = window.speechSynthesis.getVoices();
      const matchingLang = available.filter((v) =>
        v.lang.toLowerCase().startsWith(targetLangCode.slice(0, 2).toLowerCase())
      );
      if (matchingLang.length > 0) {
        const preferMale = prefs.voiceGender === 'M';
        const genderMatch = matchingLang.find((v) => {
          const n = v.name.toLowerCase();
          return preferMale
            ? /(daniel|ricardo|felipe|paulo|antonio|male|david|mark|alex|george|jorge|pierre|thomas|ichiro|keita)/i.test(n)
            : /(luciana|maria|fernanda|vitoria|female|samantha|victoria|karen|monica|paulina|amelie|kyoko|haruka)/i.test(n);
        });
        utt.voice = genderMatch || matchingLang[0];
      }
      utt.pitch = prefs.voiceGender === 'M' ? 0.95 : 1.04;
      const baseRate =
        prefs.voiceSpeed === 'turbo' ? 1.12 : prefs.voiceSpeed === 'agile' ? 1.04 : 0.98;
      utt.rate = prefs.personality === 'durona' ? baseRate + 0.04 : baseRate;
      utt.onboundary = () => {
        if (myGen !== ttsGenerationRef.current) return;
        ttsBurstRef.current = prefs.personality === 'durona' ? 1.0 : 0.88;
      };
      const finishUtt = () => {
        if (myGen !== ttsGenerationRef.current) return;
        if (speechWatchdogRef.current) {
          window.clearTimeout(speechWatchdogRef.current);
          speechWatchdogRef.current = null;
        }
        ttsBurstRef.current = 0;
        setIsCharacterSpeaking(false);
        setSamplingVoiceId(null);
      };
      utt.onend = finishUtt;
      utt.onerror = finishUtt;
      // Short defer after cancel() avoids Chrome SpeechSynthesis silent-drop bug
      window.setTimeout(() => {
        if (myGen !== ttsGenerationRef.current) return;
        window.speechSynthesis.speak(utt);
        if (speechWatchdogRef.current) window.clearTimeout(speechWatchdogRef.current);
        speechWatchdogRef.current = window.setTimeout(() => {
          if (myGen !== ttsGenerationRef.current) return;
          if (!window.speechSynthesis.speaking) {
            finishUtt();
          }
        }, Math.max(1800, fallbackSpeechText.length * 75));
      }, 15);
    } else {
      setTimeout(() => {
        if (myGen !== ttsGenerationRef.current) return;
        setIsCharacterSpeaking(false);
        setSamplingVoiceId(null);
      }, 1500);
    }
  };

  const selectVoice = (voice: VoiceOption) => {
    setPrefs((prev) => ({
      ...prev,
      voiceName: voice.id,
      voiceGender: voice.gender,
      ...(prev.syncLiveVoice
        ? { liveVoiceName: voice.id, liveVoiceGender: voice.gender }
        : {}),
    }));
    setMood('happy');
    setTimeout(() => setMood(isDurona ? 'angry' : 'idle'), 900);
  };

  const selectLiveVoice = (voice: VoiceOption) => {
    setPrefs((prev) => ({
      ...prev,
      liveVoiceName: voice.id,
      liveVoiceGender: voice.gender,
      ...(prev.syncLiveVoice
        ? { voiceName: voice.id, voiceGender: voice.gender }
        : {}),
    }));
    setMood('happy');
    setTimeout(() => setMood(isDurona ? 'angry' : 'idle'), 900);
  };

  const toggleSound = () => {
    setPrefs((prev) => {
      const next = !prev.soundEnabled;
      if (!next) {
        stopSpeaking();
      }
      return { ...prev, soundEnabled: next };
    });
  };

  const formatQuizSpeechText = (q: { question: string; options: string[] }) => {
    const letters = ['A', 'B', 'C', 'D'];
    const opts = (q.options || [])
      .map((o, i) => `${letters[i]}: ${o.replace(/^[A-D]\)\s*/i, '')}`)
      .join('. ');
    return `${q.question}. ${opts}`;
  };

  const handleSelectQuizOption = (idx: number) => {
    if (!quizData || selectedQuizOption !== null) return;
    setSelectedQuizOption(idx);
    const isRight = idx === quizData.correct;
    const commentText = isRight
      ? quizData.commentCorrect || 'Mandou bem!'
      : quizData.commentWrong || 'Quase lá!';

    if (isRight) {
      triggerReaction('celebrate', '🎉 Acertou!');
    } else {
      triggerReaction(
        isDurona ? 'angry' : 'surprised',
        isDurona ? '🔥 Errou feio!' : '😲 Quase lá!'
      );
    }

    recordUserAction(
      'quiz',
      `Pergunta: "${quizData.question.slice(0, 60)}" — Opção ${['A', 'B', 'C', 'D'][idx]}`,
      isRight
    );

    if (prefs.soundEnabled && autoSpeakEnabled) {
      playTtsLine(
        prefs.voiceName,
        prefs.explanationLanguage,
        `${commentText} ${quizData.explanation || ''}`
      );
    }

    const nextRound = quizRoundCount + 1;
    setQuizRoundCount(nextRound);
    const completedFiveRound = nextRound % 5 === 0;
    if (completedFiveRound) {
      setSurpriseNotice(
        '🎁 Rodada de 5 concluída! O Tonics já está gerando um desafio surpresa inédito!'
      );
      recordBibleActivity('quiz', 'Rodada de 5 perguntas concluída — novo desafio surpresa gerado.');
    } else {
      setSurpriseNotice(null);
    }

    if (quizAutoNextTimerRef.current) {
      window.clearTimeout(quizAutoNextTimerRef.current);
      quizAutoNextTimerRef.current = null;
    }

    if (prefs.quizAutoNext || completedFiveRound) {
      quizAutoNextTimerRef.current = window.setTimeout(() => {
        quizAutoNextTimerRef.current = null;
        void loadQuizQuestion();
      }, completedFiveRound ? 2100 : 2400);
    }
  };

  const matchSpokenQuizOption = (spoken: string, options: string[]): number | null => {
    const norm = spoken
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w\s]/g, ' ')
      .trim();

    if (!norm) return null;

    const letterPatterns: Array<[RegExp, number]> = [
      [/^(?:letra\s+|opcao\s+|alternativa\s+|option\s+|resposta\s+)?a$/i, 0],
      [/^(?:letra\s+|opcao\s+|alternativa\s+|option\s+|resposta\s+)?b$/i, 1],
      [/^(?:letra\s+|opcao\s+|alternativa\s+|option\s+|resposta\s+)?c$/i, 2],
      [/^(?:letra\s+|opcao\s+|alternativa\s+|option\s+|resposta\s+)?d$/i, 3],
      [/^(?:primeira|primeiro|numero 1|um|1|first|one)$/i, 0],
      [/^(?:segunda|segundo|numero 2|dois|2|second|two)$/i, 1],
      [/^(?:terceira|terceiro|numero 3|tres|3|third|three)$/i, 2],
      [/^(?:quarta|quarto|numero 4|quatro|4|fourth|four)$/i, 3],
    ];
    for (const [rx, idx] of letterPatterns) {
      if (rx.test(norm) && idx < options.length) return idx;
    }

    for (let i = 0; i < options.length; i++) {
      const cleanOpt = options[i]
        .replace(/^[A-D]\)\s*/i, '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s]/g, ' ')
        .trim();
      if (cleanOpt && (norm === cleanOpt || (norm.length >= 4 && cleanOpt.includes(norm)) || norm.includes(cleanOpt))) {
        return i;
      }
    }
    return null;
  };

  const loadQuizQuestion = async () => {
    if (quizAutoNextTimerRef.current) {
      window.clearTimeout(quizAutoNextTimerRef.current);
      quizAutoNextTimerRef.current = null;
    }
    stopSpeaking();
    setQuizLoading(true);
    setQuizError(null);
    setSelectedQuizOption(null);
    setQuizVoiceReply(null);
    setMood('surprised');
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetLanguage: prefs.targetLanguage,
          explanationLanguage: prefs.explanationLanguage,
          level: prefs.level,
          personality: prefs.personality,
          speechStyle: prefs.speechStyle,
          customTargetLanguage: prefs.customTargetLanguage,
          recentQuestions: recentQuizQuestions,
          bibleContext: getBibleContextString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao carregar quiz');
      setQuizData(data);
      if (data?.question) {
        setRecentQuizQuestions((prev) => [...prev.slice(-19), String(data.question)]);
      }
      setMood(isDurona ? 'angry' : 'idle');
      if (prefs.soundEnabled && autoSpeakEnabled && data?.question) {
        playTtsLine(
          prefs.voiceName,
          prefs.explanationLanguage,
          formatQuizSpeechText(data)
        );
      }
    } catch (err: any) {
      setQuizError(err.message);
      setQuizData(null);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleQuizVoiceTranscript = async (spoken: string) => {
    const clean = spoken.trim();
    if (!clean || !quizData) return;

    const lower = clean.toLowerCase();
    if (
      selectedQuizOption !== null &&
      /(próxima|proxima|próximo|proximo|next|outra|avançar|avancar|continua|bora)/i.test(lower)
    ) {
      loadQuizQuestion();
      return;
    }

    if (selectedQuizOption === null) {
      const matched = matchSpokenQuizOption(clean, quizData.options || []);
      if (matched !== null) {
        handleSelectQuizOption(matched);
        return;
      }
    }

    // Spoken question / voice chat right inside Quiz
    setQuizVoiceLoading(true);
    setMood('thinking');
    try {
      const optionsSummary = (quizData.options || [])
        .map((o, i) => `${['A', 'B', 'C', 'D'][i]}) ${o.replace(/^[A-D]\)\s*/i, '')}`)
        .join(' | ');
      const contextPrompt = `[Modo Quiz com Voz — Pergunta atual: "${quizData.question}" | Alternativas: ${optionsSummary}${
        selectedQuizOption !== null ? ` | Explicação: ${quizData.explanation}` : ' (O aluno ainda não escolheu a resposta, NÃO entregue a resposta certa se ele não pediu, apenas ajude/responda a dúvida dele).'
      }]\nFala do aluno: ${clean}`;

      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: contextPrompt,
          history: [],
          targetLanguage: prefs.targetLanguage,
          explanationLanguage: prefs.explanationLanguage,
          personality: prefs.personality,
          level: prefs.level,
          userMemory: listar_memorias(),
          bibleContext: getBibleContextString(),
          imageBase64:
            prefs.secretCameraEnabled && chatCameraActive ? captureChatFrame() : null,
          cameraFacing: prefs.cameraFacing,
          userLocation,
          userTimezone,
          currentScreen: screen,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Erro ao responder no quiz');

      const replyText = data.reply || 'Bora tentar escolher uma alternativa!';
      setQuizVoiceReply({ user: clean, assistant: replyText });
      const aiReact = analyzeReactionFromText(replyText, 'assistant', prefs.personality);
      triggerReaction(aiReact.mood, aiReact.cue);

      if (prefs.soundEnabled) {
        playTtsLine(prefs.voiceName, prefs.explanationLanguage, replyText);
      }
    } catch (err: any) {
      setQuizVoiceReply({ user: clean, assistant: `⚠️ ${err.message}` });
      triggerReaction('surprised', '⚠️ Ops!');
    } finally {
      setQuizVoiceLoading(false);
    }
  };

  const handleSendChat = async (overrideText?: string) => {
    const clean = (typeof overrideText === 'string' ? overrideText : chatInput).trim();
    if (!clean || chatLoading) return;

    const userReact = analyzeReactionFromText(clean, 'user', prefs.personality);
    triggerReaction(userReact.mood, userReact.cue);

    const autoBible = maybeAutoRegisterCommand(clean, 'chat');
    if (autoBible.saved) {
      setBible(autoBible.bible);
      triggerReaction('happy', '📖 Salvo na Bíblia!');
    }
    recordCheckpoint({
      screen: 'chat',
      detail: `Chat: "${clean.slice(0, 110)}"`,
      nextStepHint: 'Continuar conversa e praticar o retorno do Tony',
    });

    const updatedHistory = [...chatMessages, { role: 'user' as const, text: clean }];
    setChatMessages(updatedHistory);
    if (typeof overrideText !== 'string') setChatInput('');
    setChatLoading(true);
    setMood('thinking');

    try {
      const allMemories = listar_memorias();
      const snapshotBase64 =
        prefs.secretCameraEnabled && chatCameraActive ? captureChatFrame() : null;

      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: chatMessages,
          targetLanguage: prefs.targetLanguage,
          explanationLanguage: prefs.explanationLanguage,
          personality: prefs.personality,
          level: prefs.level,
          speechStyle: prefs.speechStyle,
          customTargetLanguage: prefs.customTargetLanguage,
          userMemory: allMemories,
          bibleContext: getBibleContextString(),
          imageBase64: snapshotBase64,
          cameraFacing: prefs.cameraFacing,
          userLocation,
          userTimezone,
          currentScreen: screen,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Erro no chat');

      if (data.switchToNormal) {
        setPrefs((p) => ({ ...p, personality: 'normal' }));
        triggerReaction('happy', '💚 Modo Normal');
      }

      let finalReply = data.reply;
      let finalSources: Array<{ url: string; title?: string }> = data.sources || [];

      if (Array.isArray(data.pendingToolCalls) && data.pendingToolCalls.length > 0) {
        const toolResults = data.pendingToolCalls.map((call: any) => {
          if (call.preResolvedResult !== undefined) {
            return { id: call.id, name: call.name, result: call.preResolvedResult };
          }
          if (call.name === 'salvar_comando_biblia') {
            const cmdText = String(call.arguments?.comando || '').trim();
            if (!cmdText) {
              return { id: call.id, name: call.name, result: { ok: false, erro: 'Comando vazio.' } };
            }
            const nextBible = registerTonicsCommand(cmdText, {
              createTask: call.arguments?.criar_tarefa !== false,
              targetScreen: 'chat',
            });
            setBible(nextBible);
            return {
              id: call.id,
              name: call.name,
              result: {
                ok: true,
                mensagem: `Comando registrado automaticamente na Bíblia do Tonics: "${cmdText}"`,
              },
            };
          }
          return {
            id: call.id,
            name: call.name,
            result: executarToolMemoria(call.name, call.arguments || {}),
          };
        });
        const latestMemories = listar_memorias();
        setMemories(latestMemories);

        const contResp = await fetch('/api/tutor/tool-result', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            previousInteractionId: data.interactionId,
            toolResults,
            targetLanguage: prefs.targetLanguage,
            explanationLanguage: prefs.explanationLanguage,
            personality: data.switchToNormal ? 'normal' : prefs.personality,
            level: prefs.level,
            speechStyle: prefs.speechStyle,
            customTargetLanguage: prefs.customTargetLanguage,
            userMemory: latestMemories,
            bibleContext: getBibleContextString(),
            userLocation,
            userTimezone,
          }),
        });
        const contData = await contResp.json();
        if (contResp.ok && contData.reply) {
          finalReply = contData.reply;
        }
        if (Array.isArray(contData.sources) && contData.sources.length > 0) {
          finalSources = contData.sources;
        }
      }

      const replyText = finalReply || 'Vamos continuar!';
      setChatMessages([
        ...updatedHistory,
        { role: 'assistant', text: replyText, sources: finalSources },
      ]);
      setBible(recordActionAsTask('chat', `Chat (${prefs.targetLanguage}): ${clean.slice(0, 60)}`));
      const activePersonality = data.switchToNormal ? 'normal' : prefs.personality;
      const aiReact = analyzeReactionFromText(
        replyText,
        'assistant',
        activePersonality
      );
      triggerReaction(aiReact.mood, aiReact.cue);

      if (prefs.soundEnabled && autoSpeakEnabled) {
        playTtsLine(prefs.voiceName, prefs.explanationLanguage, replyText);
      } else {
        setIsCharacterSpeaking(true);
        window.setTimeout(() => setIsCharacterSpeaking(false), 1400);
      }
    } catch (err: any) {
      setChatMessages([
        ...updatedHistory,
        { role: 'assistant', text: `⚠️ ${err.message}` },
      ]);
      triggerReaction('surprised', '⚠️ Ops!');
      setIsCharacterSpeaking(false);
    } finally {
      setChatLoading(false);
    }
  };

  const handleLiveUserInterim = (interim: string) => {
    const now = Date.now();
    if (now - lastInterimReactRef.current < 550) return;
    lastInterimReactRef.current = now;
    const reaction = analyzeReactionFromText(interim, 'user', prefs.personality);
    if (reaction.cue) {
      triggerReaction(reaction.mood, reaction.cue);
    }
  };

  const quizVoice = useVoiceInput({
    language: prefs.explanationLanguage,
    onFinalTranscript: handleQuizVoiceTranscript,
    onInterimTranscript: handleLiveUserInterim,
    onStart: () => {
      stopSpeaking();
      setMood('listening');
    },
  });

  const chatVoice = useVoiceInput({
    language: prefs.explanationLanguage,
    onFinalTranscript: (spoken) => handleSendChat(spoken),
    onInterimTranscript: handleLiveUserInterim,
    onStart: () => {
      stopSpeaking();
      setMood('listening');
    },
  });

  const activeUserAudioLevel = Math.max(
    quizVoice.userAudioLevel,
    chatVoice.userAudioLevel,
    chatInput.trim().length > 0 ? 0.16 : 0
  );

  // Global background based on personality
  const pageBgClass = isDurona
    ? 'bg-gradient-to-b from-[#260A05] via-[#120706] to-[#08090C]'
    : 'bg-gradient-to-b from-[#061812] via-[#090B0E] to-[#08090C]';

  const SoundCornerButton = (
    <button
      type="button"
      onClick={toggleSound}
      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-neutral-900/80 border border-neutral-800 text-neutral-200 hover:bg-neutral-800 transition shrink-0"
      aria-label="Som"
    >
      {prefs.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-neutral-500" />}
    </button>
  );

  const DiscreetMemoryButton = (
    <button
      type="button"
      onClick={() => setShowMemoryPanel(true)}
      className="min-w-[40px] min-h-[40px] px-2.5 rounded-full bg-neutral-900/80 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600 transition flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0"
      title="Memória Orion"
      aria-label="Memória Orion"
    >
      <Brain className="w-4 h-4 text-emerald-400" />
      <span className="hidden md:inline tabular-nums">{memories.length}</span>
    </button>
  );

  const DiscreetFocusButton = (
    <button
      type="button"
      onClick={() => setPrefs((p) => ({ ...p, focusMode: !p.focusMode }))}
      className={`min-w-[40px] min-h-[40px] px-2.5 rounded-full border flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0 transition ${
        prefs.focusMode
          ? 'bg-emerald-500/20 border-emerald-400/80 text-emerald-300'
          : 'bg-neutral-900/80 border-neutral-800 text-neutral-400 hover:text-white'
      }`}
      title={
        prefs.focusMode
          ? 'Modo Foco Total Ativo: Ignora ruídos de fundo e impede interrupções acidentais enquanto o Tony fala'
          : 'Foco Livre: Modo aberto onde qualquer som pode interromper'
      }
      aria-label="Modo Foco e Não Perturbe"
    >
      {prefs.focusMode ? (
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
      ) : (
        <Shield className="w-4 h-4 text-neutral-400" />
      )}
      <span className="hidden md:inline">
        {prefs.focusMode ? 'Foco Total' : 'Livre'}
      </span>
    </button>
  );

  const handleSaveLoginAndGoal = (keepModalOpen?: boolean) => {
    const cleanEmail = loginEmailInput.trim();
    const cleanName = loginNameInput.trim() || (cleanEmail.includes('@') ? cleanEmail.split('@')[0] : 'Aluno Tonics');
    const cleanGoal = goalInput.trim();

    setPrefs((prev) => ({
      ...prev,
      onboarded: true,
      userGoal: cleanGoal || prev.userGoal,
      googleUser:
        loginProvider === 'google' && cleanEmail
          ? { email: cleanEmail, name: cleanName }
          : prev.googleUser,
      appleUser:
        loginProvider === 'apple' && cleanEmail
          ? { email: cleanEmail, name: cleanName }
          : prev.appleUser,
      emailUser:
        loginProvider === 'email' && cleanEmail
          ? { email: cleanEmail, name: cleanName }
          : prev.emailUser,
    }));

    if (cleanGoal) {
      executarToolMemoria('salvar_memoria', {
        texto: `Objetivo principal do usuário com o Tonics: ${cleanGoal}`,
        categoria: 'preferencias',
      });
      setMemories(listar_memorias());
      setBible(registerTonicsCommand(cleanGoal, { createTask: true, targetScreen: 'chat' }));
    }
    if (cleanEmail) {
      recordBibleActivity('sistema', `Conta conectada (${loginProvider}): ${cleanEmail}`);
    }

    if (keepModalOpen) {
      setAccountSavedNotice(true);
      window.setTimeout(() => setAccountSavedNotice(false), 2600);
      return;
    }

    setShowLoginModal(false);
    if (screen === 'welcome') {
      setScreen('dashboard');
    }
  };

  const handleAddBibleCommandTask = (rawText: string) => {
    const clean = rawText.trim();
    if (!clean) return;
    const updated = registerTonicsCommand(clean, { createTask: true, targetScreen: 'chat' });
    setBible(updated);
    setNewCommandInput('');
    triggerReaction('happy', '📖 Salvo na Bíblia e nas Tarefas!');
  };

  const handleSurpriseMe = () => {
    const randomTask =
      SURPRISE_TASKS[Math.floor(Math.random() * SURPRISE_TASKS.length)];
    setShowAppMenu(false);
    setPrefs((p) => ({ ...p, onboarded: true }));
    if (randomTask.arcadeMode) {
      setArcadeInitialMode(randomTask.arcadeMode);
    }
    triggerReaction(
      'celebrate',
      `✨ Nível ${randomTask.difficultyLevel}: ${randomTask.title}!`,
      'celebrate'
    );
    recordBibleActivity(
      'sistema',
      `Modo Me Surpreenda (Nível ${randomTask.difficultyLevel}): ${randomTask.title}`
    );
    setScreen(randomTask.targetScreen);
    if (randomTask.targetScreen === 'quiz') {
      void loadQuizQuestion();
    } else if (randomTask.targetScreen === 'chat' && randomTask.surprisePrompt) {
      void handleSendChat(randomTask.surprisePrompt);
    }
  };

  const handleGuideNavigate = (dest: GuideDestination) => {
    setPrefs((p) => ({ ...p, onboarded: true }));
    if (dest.type === 'screen') {
      if (dest.arcadeMode) {
        setArcadeInitialMode(dest.arcadeMode);
      }
      setScreen(dest.screen);
      if (dest.screen === 'quiz' && !quizData) {
        void loadQuizQuestion();
      }
    } else {
      if (dest.modal === 'settings') setShowSettings(true);
      else if (dest.modal === 'memory') setShowMemoryPanel(true);
      else if (dest.modal === 'bible') setShowBibleModal(true);
      else if (dest.modal === 'login') {
        setLoginModalInitialTab('tutorial');
        setShowLoginModal(true);
      } else if (dest.modal === 'tutorial') {
        setLoginModalInitialTab('tutorial');
        setShowLoginModal(true);
      } else if (dest.modal === 'dictionary') {
        setShowDictionaryModal(true);
      } else if (dest.modal === 'hidden_things') setShowHiddenThingsModal(true);
      else if (dest.modal === 'menu') setShowAppMenu(true);
    }
  };

  const handleTriggerHiddenAbility = (item: TonicsHiddenAbilityItem) => {
    setTestedHiddenIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    setBible(
      recordActionAsTask(
        item.actionTarget === 'guide' ? 'guia' : 'segredo',
        `Tonics coisas que você não sabia -> ${item.title}`
      )
    );
    setPrefs((p) => ({ ...p, onboarded: true }));

    switch (item.actionTarget) {
      case 'guide':
        setShowGuideModal(true);
        break;
      case 'kids_study':
        setScreen('kids_study');
        break;
      case 'tony_dreams':
        setScreen('tony_dreams');
        break;
      case 'supremo':
        setScreen('supremo');
        break;
      case 'dicionario':
        setShowDictionaryModal(true);
        break;
      case 'tutorial':
        setLoginModalInitialTab('tutorial');
        setShowLoginModal(true);
        break;
      case 'settings_camera':
        setPrefs((p) => ({ ...p, secretCameraEnabled: true }));
        setShowSettings(true);
        break;
      case 'voice_call':
        setScreen('voice_call');
        break;
      case 'quiz':
        setScreen('quiz');
        void loadQuizQuestion();
        break;
      case 'lessons':
        setScreen('lessons');
        break;
      case 'chat':
        setScreen('chat');
        void handleSendChat('Me surpreenda com uma curiosidade incrível e uma pesquisa ao vivo do mundo de hoje!');
        break;
      case 'arcade_builder':
        setArcadeInitialMode('builder');
        setScreen('arcade');
        break;
      case 'arcade_truefalse':
        setArcadeInitialMode('truefalse');
        setScreen('arcade');
        break;
      case 'arcade_listening':
        setArcadeInitialMode('listening');
        setScreen('arcade');
        break;
      case 'arcade_turbo':
        setArcadeInitialMode('turbo');
        setScreen('arcade');
        break;
      case 'process_domain':
        setScreen('process_domain');
        break;
      case 'progress':
        setScreen('progress');
        break;
      case 'memory':
        setShowMemoryPanel(true);
        break;
      case 'bible':
        setShowBibleModal(true);
        break;
      case 'onde_parou':
        resumeFromCheckpoint();
        break;
      case 'customizer':
        setShowAvatarModal(true);
        break;
      case 'arcade':
        setScreen('arcade');
        break;
    }
  };

  const activeConnectedUser =
    prefs.googleUser || prefs.appleUser || prefs.emailUser || null;

  const LoginGoalModal = (
    <LoginTutorialModal
      isOpen={showLoginModal}
      initialTab={loginModalInitialTab}
      onClose={() => setShowLoginModal(false)}
      activeConnectedUser={activeConnectedUser}
      googleUser={prefs.googleUser}
      appleUser={prefs.appleUser}
      emailUser={prefs.emailUser}
      loginProvider={loginProvider}
      setLoginProvider={setLoginProvider}
      loginNameInput={loginNameInput}
      setLoginNameInput={setLoginNameInput}
      loginEmailInput={loginEmailInput}
      setLoginEmailInput={setLoginEmailInput}
      goalInput={goalInput}
      setGoalInput={setGoalInput}
      onConfirmLogin={() => handleSaveLoginAndGoal(false)}
      explanationLanguage={prefs.explanationLanguage}
      personality={prefs.personality}
      voiceName={prefs.voiceName}
      gender={prefs.voiceGender}
      soundEnabled={prefs.soundEnabled}
    />
  );

  // Resumo dinâmico do que está faltando para o Tony (Plano que sobe no topo)
  const pendingLessonStages = LESSON_STAGES.filter(
    (s) => !progress.completedLessons.includes(s.id)
  );
  const pendingBibleTasks = bible.tasks.filter((t) => !t.completed);
  const untestedSecretsCount = Math.max(
    0,
    TONICS_HIDDEN_ABILITIES.length - testedHiddenIds.length
  );
  const missingForTonyItems: string[] = [
    pendingLessonStages.length > 0
      ? `${pendingLessonStages.length}/${LESSON_STAGES.length} fases de lições restantes (próxima: "${pendingLessonStages[0].title.pt}")`
      : 'Todas as fases principais de lições concluídas ✓',
    pendingBibleTasks.length > 0
      ? `${pendingBibleTasks.length} tarefas de prática pendentes na Bíblia`
      : 'Todas as tarefas principais da Bíblia concluídas ✓',
    untestedSecretsCount > 0
      ? `${untestedSecretsCount} funções avançadas em "Coisas que você não sabia" para explorar`
      : 'Todas as funções secretas já exploradas ✓',
  ];

  const renderTopResumePlanCard = (compact = false) => {
    const cur = learningCheckpoint.current;
    return (
      <div className="tonics-modal-pop rounded-2xl bg-gradient-to-br from-sky-950/75 via-emerald-950/40 to-neutral-950 border border-sky-400/50 p-3.5 sm:p-4 space-y-2.5 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-sky-400/20 border border-sky-400/40 text-sky-300 flex items-center justify-center shrink-0">
              <BookmarkCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300">
                Plano no Topo · Onde Você Parou
              </div>
              <div className="text-xs sm:text-sm font-bold text-white truncate">
                {cur ? cur.screenLabel : 'Ponto Inicial Pronto Para Guardar'}
              </div>
            </div>
          </div>
          <span className="text-[10px] text-sky-200/80 tabular-nums shrink-0">
            {cur ? formatCheckpointTime(cur.updatedAt) : 'Agora'}
          </span>
        </div>

        <div className="rounded-xl bg-black/40 border border-white/10 p-2.5 space-y-1">
          <div className="text-xs text-neutral-100 font-medium leading-snug">
            {cur
              ? cur.detail
              : 'Cada lição, quiz, jogo ou conversa que você abrir fica salvo aqui automaticamente para não se perder.'}
          </div>
          {cur?.nextStepHint && (
            <div className="text-[11px] text-emerald-300">
              Próximo passo: {cur.nextStepHint}
            </div>
          )}
        </div>

        {/* O que está faltando para o Tony */}
        <div className="space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            Coisas que faltam completar com o Tony:
          </div>
          <ul className="space-y-1">
            {missingForTonyItems.slice(0, compact ? 2 : 3).map((item, idx) => (
              <li
                key={idx}
                className="text-[11px] text-neutral-200 flex items-start gap-1.5 leading-snug"
              >
                <span className="text-amber-300 shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {!compact && (
          <div className="flex gap-1.5 pt-0.5">
            <input
              type="text"
              value={checkpointNoteDraft}
              onChange={(e) => setCheckpointNoteDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveCheckpointNote();
              }}
              placeholder="Anotação rápida de onde parei..."
              className="flex-1 bg-neutral-950/90 border border-neutral-800 rounded-xl px-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-sky-400"
            />
            <button
              type="button"
              onClick={handleSaveCheckpointNote}
              className="px-2.5 py-1.5 rounded-xl bg-neutral-900 border border-sky-400/40 hover:border-sky-300 text-sky-200 text-[11px] font-bold shrink-0 transition"
            >
              {checkpointSavedFlash ? 'Salvo ✓' : 'Anotar'}
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            data-sfx="magic"
            onClick={resumeFromCheckpoint}
            className="flex-1 py-2 px-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 transition shadow-md"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{cur ? 'Continuar de Onde Parei' : 'Começar Lição 1'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAppMenu(false);
              setScreen('progress');
            }}
            className="py-2 px-3 rounded-xl bg-neutral-900/90 border border-neutral-700 hover:border-emerald-400 text-neutral-200 font-bold text-[11px] transition shrink-0"
          >
            Evolução
          </button>
        </div>
      </div>
    );
  };

  const AppMenuModal = showAppMenu ? (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end">
      <div className="bg-[#101217] border-l border-neutral-800 w-full max-w-sm h-full p-5 flex flex-col justify-between overflow-y-auto shadow-2xl space-y-5">
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2">
              <Menu className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-bold font-display">Menu & Tarefas</h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAppMenu(false)}
              className="p-2 rounded-full bg-neutral-900 text-neutral-300 hover:text-white"
              aria-label="Fechar Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Plano que sobe no topo ao abrir Tarefas */}
          {renderTopResumePlanCard(false)}

          {/* Me Surpreenda CTA */}
          <button
            type="button"
            data-sfx="magic"
            onClick={() => {
              sfx.magic();
              handleSurpriseMe();
            }}
            className="tonics-card-float w-full p-4 rounded-2xl bg-gradient-to-r from-emerald-500/25 via-sky-500/20 to-amber-500/20 border border-emerald-400/50 hover:border-emerald-300 transition text-left flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-400 text-black flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-white">Me Surpreenda!</div>
                <div className="text-[11px] text-emerald-200">
                  Sorteia um desafio inédito agora mesmo
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-300 shrink-0" />
          </button>

          {/* Novas Ações: Tonics coisas que você não sabia + Tonics você não lembra mais eu te falo */}
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              data-sfx="magic"
              onClick={() => {
                sfx.magic();
                setShowAppMenu(false);
                setShowHiddenThingsModal(true);
              }}
              className="tonics-card-float w-full p-3 rounded-2xl bg-purple-500/15 border border-purple-400/50 hover:border-purple-300 text-left flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-purple-500/30 text-purple-200 flex items-center justify-center shrink-0">
                  <Wand2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-white truncate">
                    Tonics coisas que você não sabia
                  </div>
                  <div className="text-[10px] text-purple-200/80 truncate">
                    Bloco de tarefas secretas e poderes avançados
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-purple-300 shrink-0" />
            </button>

            <button
              type="button"
              data-sfx="magic"
              onClick={() => {
                sfx.magic();
                setShowAppMenu(false);
                setShowGuideModal(true);
              }}
              className="tonics-card-float w-full p-3 rounded-2xl bg-sky-500/15 border border-sky-400/50 hover:border-sky-300 text-left flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-sky-500/30 text-sky-200 flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-white truncate">
                    Tonics você não lembra mais eu te falo
                  </div>
                  <div className="text-[10px] text-sky-200/80 truncate">
                    Esqueceu onde tá algo? Eu te lembro e te levo lá!
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-sky-300 shrink-0" />
            </button>
          </div>

          {/* Navegação Rápida */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 px-1">
              Módulos e Atividades
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'dashboard' as Screen, label: 'Painel', icon: Home },
                { id: 'voice_call' as Screen, label: 'Voz ao Vivo', icon: Mic },
                { id: 'quiz' as Screen, label: 'Quiz A-D', icon: Award },
                { id: 'lessons' as Screen, label: 'Lições', icon: BookOpen },
                { id: 'chat' as Screen, label: 'Chat', icon: MessageSquare },
                { id: 'arcade' as Screen, label: 'Jogos', icon: Heart },
                { id: 'kids_study' as Screen, label: 'Crianças 3+', icon: Baby },
                { id: 'tony_dreams' as Screen, label: 'Sonhos & Metas', icon: Target },
                { id: 'supremo' as Screen, label: 'Supremo 3D', icon: Wrench },
                { id: 'process_domain' as Screen, label: 'Orion Lab', icon: Cpu },
                { id: 'progress' as Screen, label: 'Pasta Evolução', icon: FolderOpen },
              ].map((nav) => {
                const Icon = nav.icon;
                const isActive = screen === nav.id;
                return (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => {
                      setShowAppMenu(false);
                      setPrefs((p) => ({ ...p, onboarded: true }));
                      setScreen(nav.id);
                      if (nav.id === 'quiz' && !quizData) {
                        void loadQuizQuestion();
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
                      isActive
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-neutral-900/80 border-neutral-800 text-neutral-300 hover:border-neutral-600 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{nav.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Central de Jogos (20 Jogos + Música + 5 Vidas + Níveis) */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 px-1 flex items-center justify-between">
              <span>Jogos do Tonics (20 Jogos)</span>
              <span className="text-[10px] text-amber-400">5 Vidas · Música · Sobe Nível</span>
            </div>
            <div className="grid grid-cols-4 gap-1 px-0.5">
              {(
                [
                  { id: 'facil', label: 'Fácil' },
                  { id: 'normal', label: 'Normal' },
                  { id: 'dificil', label: 'Difícil' },
                  { id: 'hard', label: 'Hard' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setArcadeInitialDifficulty(d.id)}
                  className={`py-1 rounded-lg text-[10px] font-bold border transition ${
                    arcadeInitialDifficulty === d.id
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {[
                {
                  mode: 'survival' as ArcadeGameMode,
                  title: 'Sobrevivência 5 Vidas',
                  desc: '5 vidas · Nível sobe a cada acerto · Música & Surpresas',
                  icon: Heart,
                  badge: '5 Vidas',
                  accent: 'border-red-500/35 hover:border-red-400 text-red-300',
                },
                {
                  mode: 'turbo' as ArcadeGameMode,
                  title: 'Corrida Turbo 60s+',
                  desc: '+15s tempo extra · Baú Misterioso a cada 3 acertos',
                  icon: Timer,
                  badge: '+Tempo',
                  accent: 'border-amber-500/35 hover:border-amber-400 text-amber-300',
                },
                {
                  mode: 'builder' as ArcadeGameMode,
                  title: 'Construtor de Frases',
                  desc: 'Montagem rápida · Sobe nível a cada resposta certa',
                  icon: Puzzle,
                  badge: 'Montagem',
                  accent: 'border-sky-500/35 hover:border-sky-400 text-sky-300',
                },
                {
                  mode: 'truefalse' as ArcadeGameMode,
                  title: 'Duelo Verdadeiro ou Falso',
                  desc: '5 vidas · Pegadinhas, gírias e nível crescente',
                  icon: Scale,
                  badge: 'Duelo V/F',
                  accent: 'border-emerald-500/35 hover:border-emerald-400 text-emerald-300',
                },
                {
                  mode: 'listening' as ArcadeGameMode,
                  title: 'Escuta & Pronúncia + 15 Jogos',
                  desc: 'Soletração, Pares, Memória, Voz, Emojis & Boss Final!',
                  icon: Headphones,
                  badge: '20 Jogos',
                  accent: 'border-purple-500/35 hover:border-purple-400 text-purple-300',
                },
              ].map((game) => {
                const GIcon = game.icon;
                return (
                  <button
                    key={game.mode}
                    type="button"
                    onClick={() => {
                      setShowAppMenu(false);
                      setPrefs((p) => ({ ...p, onboarded: true }));
                      setArcadeInitialMode(game.mode);
                      setScreen('arcade');
                    }}
                    className={`w-full p-2.5 rounded-xl bg-neutral-900/90 border ${game.accent} transition text-left flex items-center justify-between gap-2`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <GIcon className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{game.title}</div>
                        <div className="text-[10px] text-neutral-400 truncate">{game.desc}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-neutral-950 border border-neutral-800 shrink-0">
                      {game.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tarefas de Prática por Nível de Dificuldade */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                <ListTodo className="w-3.5 h-3.5 text-emerald-400" />
                <span>Tarefas de Prática por Nível</span>
              </div>
              <span className="text-[11px] text-emerald-400 font-bold tabular-nums">
                {bible.tasks.filter((t) => t.completed).length}/{bible.tasks.length}
              </span>
            </div>

            {/* Filtro de Nível 1-4 */}
            <div className="grid grid-cols-5 gap-1">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 1, label: 'Nv 1' },
                  { id: 2, label: 'Nv 2' },
                  { id: 3, label: 'Nv 3' },
                  { id: 4, label: 'Nv 4' },
                ] as const
              ).map((lvl) => (
                <button
                  key={String(lvl.id)}
                  type="button"
                  onClick={() => setTaskLevelFilter(lvl.id)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold border transition ${
                    taskLevelFilter === lvl.id
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5">
              <input
                type="text"
                value={newCommandInput}
                onChange={(e) => setNewCommandInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddBibleCommandTask(newCommandInput);
                }}
                placeholder="Novo comando/tarefa pro Tonics..."
                className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                onClick={() => handleAddBibleCommandTask(newCommandInput)}
                className="px-3 py-2 rounded-xl bg-emerald-400 text-black font-bold text-xs hover:bg-emerald-300 transition shrink-0"
              >
                + Salvar
              </button>
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
              {[...bible.tasks]
                .filter((t) =>
                  taskLevelFilter === 'all'
                    ? true
                    : (t.difficultyLevel ?? 1) === taskLevelFilter
                )
                .sort((a, b) => (a.difficultyLevel ?? 1) - (b.difficultyLevel ?? 1))
                .map((task) => {
                  const done = task.completed;
                  const lvl = task.difficultyLevel ?? 1;
                  const lvlColor =
                    lvl === 1
                      ? 'text-emerald-300 border-emerald-500/35 bg-emerald-500/10'
                      : lvl === 2
                        ? 'text-sky-300 border-sky-500/35 bg-sky-500/10'
                        : lvl === 3
                          ? 'text-amber-300 border-amber-500/35 bg-amber-500/10'
                          : 'text-red-300 border-red-500/35 bg-red-500/10';
                  return (
                    <div
                      key={task.id}
                      className="p-2.5 rounded-xl bg-neutral-900/75 border border-neutral-800/90 flex items-start justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => setBible(toggleBibleTask(task.id))}
                        className="mt-0.5 text-emerald-400 shrink-0"
                        title="Marcar tarefa na Bíblia"
                      >
                        {done ? (
                          <CheckSquare className="w-4 h-4" />
                        ) : (
                          <Square className="w-4 h-4 text-neutral-500" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAppMenu(false);
                          setPrefs((p) => ({ ...p, onboarded: true }));
                          if (task.targetScreen === 'guide') {
                            sfx.magic();
                            setShowGuideModal(true);
                            return;
                          }
                          if (task.targetScreen === 'hidden_things') {
                            sfx.magic();
                            setShowHiddenThingsModal(true);
                            return;
                          }
                          const nextScreen: Screen =
                            (task.targetScreen as Screen) || 'chat';
                          if (nextScreen === 'arcade') {
                            setArcadeInitialMode('survival');
                          }
                          setScreen(nextScreen);
                          if (nextScreen === 'quiz') void loadQuizQuestion();
                          if (
                            nextScreen === 'chat' &&
                            (task.actionType === 'custom' || lvl >= 4 || task.id === 'core_task_debate')
                          ) {
                            void handleSendChat(`Execute esta tarefa de prática (Nível ${lvl}): ${task.title}`);
                          }
                        }}
                        className="flex-1 text-left min-w-0"
                      >
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${lvlColor}`}>
                            Nível {lvl}
                          </span>
                          <span className="text-[9px] text-neutral-400 uppercase tracking-wider">
                            {task.category === 'jogo' ? 'Jogo' : task.actionType === 'custom' ? 'Comando' : 'Prática'}
                          </span>
                        </div>
                        <div
                          className={`text-xs font-semibold truncate ${
                            done ? 'text-emerald-200' : 'text-neutral-200'
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="text-[10px] text-neutral-400 flex items-center justify-between mt-0.5">
                          <span>Toque para praticar</span>
                          <span className="tabular-nums">{task.completedCount}x feito</span>
                        </div>
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Pastas & Registros do Menu (Configurações ficam exclusivamente na Engrenagem) */}
          <div className="space-y-2 pt-2 border-t border-neutral-800">
            <button
              type="button"
              onClick={() => {
                setShowAppMenu(false);
                setScreen('progress');
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-neutral-900 border border-emerald-500/30 hover:border-emerald-400 text-xs font-semibold text-white flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-emerald-400" />
                <span>Pasta de Evolução</span>
              </span>
              <span className="text-[10px] text-emerald-300">Feito · Falta · Meta</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAppMenu(false);
                setShowMemoryPanel(true);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-600 text-xs font-semibold text-white flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-emerald-400" />
                <span>Memória Orion</span>
              </span>
              <span className="text-[10px] text-neutral-400 tabular-nums">{memories.length} itens</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAppMenu(false);
                setShowAvatarModal(true);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-neutral-900 border border-emerald-500/40 hover:border-emerald-300 text-xs font-semibold text-white flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <Shirt className="w-4 h-4 text-emerald-400" />
                <span>Estúdio de Avatar &amp; Olhos</span>
              </span>
              <span className="text-[10px] text-emerald-300 tabular-nums">
                {EYE_ACCESSORIES.length}+ olhos &amp; roupas
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAppMenu(false);
                setShowDictionaryModal(true);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-neutral-900 border border-sky-500/35 hover:border-sky-400 text-xs font-semibold text-white flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <BookA className="w-4 h-4 text-sky-400" />
                <span>Dicionário Universal</span>
              </span>
              <span className="text-[10px] text-sky-300">Todos idiomas & Gírias</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAppMenu(false);
                setLoginModalInitialTab('tutorial');
                setShowLoginModal(true);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-emerald-400 text-xs font-semibold text-white flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Tutorial Completo do Tonics</span>
              </span>
              <span className="text-[10px] text-neutral-400">Como funciona & Login</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAppMenu(false);
                setShowBibleModal(true);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-600 text-xs font-semibold text-white flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <span>Bíblia do Tonics</span>
              </span>
              <span className="text-[10px] text-neutral-400">Regras & Histórico</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAppMenu(false);
            setScreen('welcome');
          }}
          className="w-full py-2.5 px-3 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-neutral-600 text-xs font-semibold text-neutral-300 flex items-center justify-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Voltar para Tela Inicial</span>
        </button>
      </div>
    </div>
  ) : null;

  // =========================================================================
  // 1. WELCOME SCREEN
  // =========================================================================
  if (screen === 'welcome') {
    return (
      <div className={`min-h-screen ${pageBgClass} text-white flex flex-col justify-between p-5 sm:p-8 relative overflow-hidden`}>
        {/* Top Bar */}
        <header className="max-w-5xl mx-auto w-full flex items-center justify-between gap-4 z-20">
          <div className="flex items-center gap-2.5">
            <span className="text-xl font-black font-display tracking-tight text-white">
              tonics
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {DiscreetMemoryButton}
            {DiscreetFocusButton}
            <select
              value={prefs.explanationLanguage}
              onChange={(e) =>
                setPrefs({ ...prefs, explanationLanguage: e.target.value as Language })
              }
              aria-label={t.explainLabel}
              className="bg-neutral-900/90 border border-neutral-700 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold text-white focus:outline-none focus:border-emerald-400 min-h-[40px]"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.nativeName}
                </option>
              ))}
            </select>
            {SoundCornerButton}
          </div>
        </header>

        {/* Center Character & Floating Greeting Bubbles */}
        <main className="max-w-4xl mx-auto w-full my-auto py-6 flex flex-col items-center text-center gap-6 z-10">
          <CharacterStage
            gender={prefs.voiceGender}
            personality={prefs.personality}
            mood={mood}
            pose={characterPose}
            isSpeaking={isCharacterSpeaking}
            audioLevel={ttsAudioLevel}
            speechBubble={characterSpeechBubble}
            size="lg"
            showGreetingBubbles={true}
            selectedTargetLang={prefs.targetLanguage}
            onTapWithZone={handleCharacterTap}
            onSelectTargetLang={(lang) => {
              setPrefs({ ...prefs, targetLanguage: lang });
              setMood('happy');
              setTimeout(() => setMood(isDurona ? 'angry' : 'idle'), 800);
            }}
          />

          <div className="space-y-3 max-w-lg px-2">
            <h1 className="text-4xl sm:text-5xl font-black font-display tracking-tight leading-[1.08] text-balance">
              {t.heroTitleA}{' '}
              <span className={isDurona ? 'text-orange-400' : 'text-emerald-400'}>
                {t.heroTitleB}
              </span>
            </h1>
            <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Two Separate Language Choices: Study Language & Explanation Language */}
          <div className="w-full max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-3.5 space-y-1.5">
              <label className="text-xs font-semibold text-neutral-400 block">
                {t.learnLabel}
              </label>
              <select
                value={prefs.targetLanguage}
                onChange={(e) =>
                  setPrefs({ ...prefs, targetLanguage: e.target.value as Language })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-emerald-400"
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.nativeName}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-3.5 space-y-1.5">
              <label className="text-xs font-semibold text-neutral-400 block">
                {t.explainLabel}
              </label>
              <select
                value={prefs.explanationLanguage}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    explanationLanguage: e.target.value as Language,
                  })
                }
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-emerald-400"
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.nativeName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </main>

        {/* Bottom Big White CTA */}
        <footer className="max-w-md mx-auto w-full space-y-3 pb-2 z-20">
          <button
            type="button"
            onClick={() => setScreen('voice_choice')}
            className="w-full bg-white text-black font-bold py-4 rounded-full text-lg shadow-2xl hover:bg-neutral-200 active:scale-[0.99] transition flex items-center justify-center gap-2"
          >
            <span>{t.continueBtn}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setLoginModalInitialTab('tutorial');
                setShowLoginModal(true);
              }}
              className="text-xs text-neutral-400 hover:text-white transition"
            >
              {t.hasAccount}{' '}
              <span className="underline text-emerald-400 font-semibold">
                {t.signIn} &amp; Ver Tutorial
              </span>
            </button>
          </div>
        </footer>

        <OrionMemoryPanel
          isOpen={showMemoryPanel}
          onClose={() => setShowMemoryPanel(false)}
          onMemoriesChanged={setMemories}
        />
        {LoginGoalModal}
      </div>
    );
  }

  // =========================================================================
  // 2. VOICE CHOICE SCREEN (Swaps Male/Female Character Instantly + Sample)
  // =========================================================================
  if (screen === 'voice_choice') {
    return (
      <div className={`min-h-screen ${pageBgClass} text-white flex flex-col justify-between p-5 sm:p-8`}>
        <header className="max-w-4xl mx-auto w-full flex items-center justify-between">
          <button
            type="button"
            onClick={() => setScreen('welcome')}
            className="min-h-[44px] px-3 rounded-full text-sm text-neutral-300 hover:text-white flex items-center gap-1"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>{t.backBtn}</span>
          </button>
          <div className="flex items-center gap-2">
            {DiscreetMemoryButton}
            {DiscreetFocusButton}
            {SoundCornerButton}
          </div>
        </header>

        <main className="max-w-4xl mx-auto w-full my-auto py-4 flex flex-col items-center gap-6">
          {/* Reactive Character corresponding to selected voice gender */}
          <CharacterStage
            gender={prefs.voiceGender}
            personality={prefs.personality}
            mood={mood}
            pose={characterPose}
            isSpeaking={isCharacterSpeaking}
            audioLevel={ttsAudioLevel}
            speechBubble={characterSpeechBubble}
            size="md"
            onTapWithZone={handleCharacterTap}
          />

          <div className="text-center space-y-2 max-w-lg">
            <h2 className="text-2xl sm:text-4xl font-extrabold font-display">
              {t.voiceTitle}
            </h2>
            <p className="text-sm text-neutral-400">{t.voiceSubtitle}</p>
          </div>

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {voices.map((v) => {
              const selected = prefs.voiceName === v.id;
              const isPlayingThis = samplingVoiceId === v.id;
              return (
                <div
                  key={v.id}
                  onClick={() => selectVoice(v)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                    selected
                      ? 'bg-neutral-900 border-emerald-400 shadow-lg shadow-emerald-950/50'
                      : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-base text-white">{v.name}</div>
                      <div className="text-xs text-neutral-400">
                        {v.gender === 'M' ? 'Masculina' : 'Feminina'} · {v.tone}
                      </div>
                    </div>
                    {selected && (
                      <div className="w-6 h-6 rounded-full bg-emerald-400 text-black flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectVoice(v);
                      playTtsLine(v.id, prefs.targetLanguage, undefined, v.id);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-emerald-300 flex items-center justify-center gap-1.5 transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{isPlayingThis ? t.listeningSample : t.listenSample}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </main>

        <footer className="max-w-md mx-auto w-full pb-2">
          <button
            type="button"
            onClick={() => setScreen('personality_choice')}
            className="w-full bg-white text-black font-bold py-4 rounded-full text-lg shadow-xl hover:bg-neutral-200 transition flex items-center justify-center gap-2"
          >
            <span>{t.confirmVoice}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </footer>

        <OrionMemoryPanel
          isOpen={showMemoryPanel}
          onClose={() => setShowMemoryPanel(false)}
          onMemoriesChanged={setMemories}
        />
      </div>
    );
  }

  // =========================================================================
  // 3. PERSONALITY CHOICE SCREEN ("pego leve ou pego pesado?")
  // =========================================================================
  if (screen === 'personality_choice') {
    return (
      <div className={`min-h-screen ${pageBgClass} text-white flex flex-col justify-between p-5 sm:p-8 transition-colors duration-500`}>
        <header className="max-w-3xl mx-auto w-full flex items-center justify-between">
          <button
            type="button"
            onClick={() => setScreen('voice_choice')}
            className="min-h-[44px] px-3 rounded-full text-sm text-neutral-300 hover:text-white flex items-center gap-1"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>{t.backBtn}</span>
          </button>
          {SoundCornerButton}
        </header>

        <main className="max-w-3xl mx-auto w-full my-auto py-4 flex flex-col items-center gap-6">
          <CharacterStage
            gender={prefs.voiceGender}
            personality={prefs.personality}
            mood={mood}
            pose={characterPose}
            isSpeaking={isCharacterSpeaking}
            audioLevel={ttsAudioLevel}
            speechBubble={characterSpeechBubble}
            size="md"
            onTapWithZone={handleCharacterTap}
          />

          {duronaAcceptedMessage && (
            <div className="px-5 py-3 rounded-2xl bg-orange-600/25 border border-orange-500/60 text-orange-200 font-black font-display text-xl sm:text-2xl text-center animate-bounce">
              {duronaAcceptedMessage}
            </div>
          )}

          <h2 className="text-3xl sm:text-5xl font-black font-display text-center leading-tight text-balance max-w-xl">
            {t.personalityQuestion}
          </h2>

          {/* Two large cards side by side */}
          <div className="w-full grid grid-cols-2 gap-3 sm:gap-5 max-w-2xl">
            {/* Normal Card */}
            <button
              type="button"
              onClick={() => {
                setDuronaAcceptedMessage(null);
                setPrefs({ ...prefs, personality: 'normal' });
                setMood('happy');
              }}
              className={`text-left p-5 sm:p-6 rounded-3xl border transition-all flex flex-col justify-between gap-4 ${
                prefs.personality === 'normal'
                  ? 'bg-neutral-900 border-emerald-400 shadow-2xl shadow-emerald-950/60'
                  : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Smile className="w-6 h-6" />
                </div>
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    prefs.personality === 'normal'
                      ? 'border-emerald-400 bg-emerald-400 text-black'
                      : 'border-neutral-600'
                  }`}
                >
                  {prefs.personality === 'normal' && <Check className="w-4 h-4 stroke-[3]" />}
                </div>
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold font-display text-white">
                  {t.normalTitle}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">{t.normalDesc}</p>
              </div>
            </button>

            {/* Durona Card */}
            <button
              type="button"
              onClick={() => setShowDuronaWarning(true)}
              className={`text-left p-5 sm:p-6 rounded-3xl border transition-all flex flex-col justify-between gap-4 ${
                prefs.personality === 'durona'
                  ? 'bg-neutral-900 border-orange-500 shadow-2xl shadow-orange-950/60'
                  : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
                  <Flame className="w-6 h-6" />
                </div>
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    prefs.personality === 'durona'
                      ? 'border-orange-500 bg-orange-500 text-black'
                      : 'border-neutral-600'
                  }`}
                >
                  {prefs.personality === 'durona' && <Check className="w-4 h-4 stroke-[3]" />}
                </div>
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold font-display text-white">
                  {t.duronaTitle}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">{t.duronaDesc}</p>
              </div>
            </button>
          </div>
        </main>

        <footer className="max-w-md mx-auto w-full pb-2">
          <button
            type="button"
            onClick={() => {
              setOnboardStep(1);
              setScreen('onboarding');
            }}
            className="w-full bg-white text-black font-bold py-4 rounded-full text-lg shadow-xl hover:bg-neutral-200 transition flex items-center justify-center gap-2"
          >
            <span>{t.letsGo}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </footer>

        {/* Durona Warning Modal */}
        {showDuronaWarning && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#151010] border border-orange-500/40 rounded-3xl p-6 max-w-md w-full space-y-5 text-center shadow-2xl">
              <div className="w-14 h-14 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center mx-auto">
                <Flame className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-extrabold font-display text-white">
                {t.duronaWarningTitle}
              </h3>
              <p className="text-sm sm:text-base text-neutral-200 leading-relaxed">
                {t.duronaWarningText}
              </p>
              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowDuronaWarning(false);
                    setPrefs({ ...prefs, personality: 'durona' });
                    setMood('angry');
                    setDuronaAcceptedMessage(t.duronaAcceptedShout);
                    playTtsLine(
                      prefs.voiceName,
                      prefs.explanationLanguage,
                      t.duronaAcceptedShout
                    );
                  }}
                  className="w-full py-3.5 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm transition"
                >
                  {t.acceptSwearing}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDuronaWarning(false);
                    setDuronaAcceptedMessage(null);
                    setPrefs({ ...prefs, personality: 'normal' });
                    setMood('happy');
                  }}
                  className="w-full py-3.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-semibold text-sm transition"
                >
                  {t.chooseOtherWay}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 4. ONBOARDING PLAN BUILDER (Steps 1 to 8)
  // =========================================================================
  if (screen === 'onboarding') {
    const handleNextOnboard = () => {
      if (onboardStep === 6) {
        setOnboardStep(7);
        setLoadingPct(1);
        let pct = 1;
        const timer = setInterval(() => {
          pct += 8;
          if (pct >= 100) {
            clearInterval(timer);
            setLoadingPct(100);
            setTimeout(() => setOnboardStep(8), 200);
          } else {
            setLoadingPct(pct);
          }
        }, 40);
        return;
      }
      if (onboardStep < 8) {
        setMood('happy');
        setTimeout(() => setMood(isDurona ? 'angry' : 'idle'), 700);
        setOnboardStep(onboardStep + 1);
      } else {
        setPrefs((p) => ({ ...p, onboarded: true }));
        setScreen('dashboard');
      }
    };

    const currentGoal = t.q1Options[prefs.timeGoalIndex] || t.q1Options[1];
    const selectedMinutesOption =
      t.q5Options.find((o) => o.id === prefs.dailyMinutes) || t.q5Options[1];

    return (
      <div className={`min-h-screen ${pageBgClass} text-white flex flex-col justify-between p-5 sm:p-8`}>
        {/* Thin progress bar at top + sound button */}
        <header className="max-w-3xl mx-auto w-full flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              if (onboardStep > 1) setOnboardStep(onboardStep - 1);
              else setScreen('personality_choice');
            }}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-neutral-400 hover:text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 space-y-1">
            <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  isDurona ? 'bg-orange-500' : 'bg-emerald-400'
                }`}
                style={{ width: `${(onboardStep / 8) * 100}%` }}
              />
            </div>
          </div>

          {SoundCornerButton}
        </header>

        <main className="max-w-2xl mx-auto w-full my-auto py-4 flex flex-col items-center gap-5">
          <CharacterStage
            gender={prefs.voiceGender}
            personality={prefs.personality}
            mood={mood}
            pose={characterPose}
            isSpeaking={isCharacterSpeaking}
            audioLevel={ttsAudioLevel}
            speechBubble={characterSpeechBubble}
            size="md"
            onTapWithZone={handleCharacterTap}
          />

          {/* Step 1: Time Goal Slider */}
          {onboardStep === 1 && (
            <div className="w-full space-y-5 text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-balance">
                {t.q1Title}
              </h2>
              <p className="text-sm text-neutral-300 italic">
                “{isDurona ? t.q1Jokes.durona : t.q1Jokes.normal}”
              </p>

              <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-5 space-y-4">
                <div className="text-4xl">{currentGoal.animal}</div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-2xl font-black font-display">{currentGoal.label}</span>
                  {currentGoal.recommended && (
                    <span className="text-xs font-semibold text-emerald-400">
                      · Recomendado
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-400">{currentGoal.phrase}</p>

                <input
                  type="range"
                  min={0}
                  max={t.q1Options.length - 1}
                  step={1}
                  value={Math.min(t.q1Options.length - 1, prefs.timeGoalIndex)}
                  onChange={(e) =>
                    setPrefs({
                      ...prefs,
                      timeGoalIndex: Number(e.target.value),
                      goalStartedAt: new Date().toISOString(),
                    })
                  }
                  className="w-full accent-emerald-400 cursor-pointer"
                />

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                  {t.q1Options.map((opt, idx) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setPrefs({
                          ...prefs,
                          timeGoalIndex: idx,
                          goalStartedAt: new Date().toISOString(),
                        })
                      }
                      className={`py-2 px-1 rounded-xl text-xs font-semibold transition border ${
                        prefs.timeGoalIndex === idx
                          ? 'bg-white text-black border-white'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:text-white'
                      }`}
                    >
                      {opt.animal} {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Current Level */}
          {onboardStep === 2 && (
            <div className="w-full space-y-4 text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display">{t.q2Title}</h2>
              <p className="text-sm text-neutral-300 italic">
                “{isDurona ? t.q2Jokes.durona : t.q2Jokes.normal}”
              </p>
              <div className="space-y-2.5 text-left">
                {t.q2Options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, level: opt })}
                    className={`w-full p-4 rounded-2xl border font-semibold text-sm sm:text-base transition flex items-center justify-between ${
                      prefs.level === opt
                        ? 'bg-neutral-800 border-emerald-400 text-white'
                        : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                    }`}
                  >
                    <span>{opt}</span>
                    {prefs.level === opt && <Check className="w-5 h-5 text-emerald-400" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: What holds you back */}
          {onboardStep === 3 && (
            <div className="w-full space-y-4 text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display">{t.q3Title}</h2>
              <p className="text-sm text-neutral-300 italic">
                “{isDurona ? t.q3Jokes.durona : t.q3Jokes.normal}”
              </p>
              <div className="space-y-2.5 text-left">
                {t.q3Options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, blocker: opt })}
                    className={`w-full p-4 rounded-2xl border font-semibold text-sm sm:text-base transition flex items-center justify-between ${
                      prefs.blocker === opt
                        ? 'bg-neutral-800 border-emerald-400 text-white'
                        : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                    }`}
                  >
                    <span>{opt}</span>
                    {prefs.blocker === opt && <Check className="w-5 h-5 text-emerald-400" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Weekly speaking */}
          {onboardStep === 4 && (
            <div className="w-full space-y-4 text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display">{t.q4Title}</h2>
              <p className="text-sm text-neutral-300 italic">
                “{isDurona ? t.q4Jokes.durona : t.q4Jokes.normal}”
              </p>
              <div className="space-y-2.5 text-left">
                {t.q4Options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, weeklySpeaking: opt })}
                    className={`w-full p-4 rounded-2xl border font-semibold text-sm sm:text-base transition flex items-center justify-between ${
                      prefs.weeklySpeaking === opt
                        ? 'bg-neutral-800 border-emerald-400 text-white'
                        : 'bg-neutral-900/70 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                    }`}
                  >
                    <span>{opt}</span>
                    {prefs.weeklySpeaking === opt && <Check className="w-5 h-5 text-emerald-400" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Daily minutes */}
          {onboardStep === 5 && (
            <div className="w-full space-y-4 text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display">{t.q5Title}</h2>
              <p className="text-sm text-neutral-300 italic">
                “{isDurona ? t.q5Jokes.durona : t.q5Jokes.normal}”
              </p>
              <div className="grid grid-cols-2 gap-3">
                {t.q5Options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, dailyMinutes: opt.id })}
                    className={`p-5 rounded-2xl border text-center transition ${
                      prefs.dailyMinutes === opt.id
                        ? 'bg-neutral-800 border-emerald-400'
                        : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div className="text-2xl font-black font-display tabular-nums">
                      {opt.label}
                    </div>
                  </button>
                ))}
              </div>
              <div className="text-xs sm:text-sm text-emerald-300 bg-neutral-900/80 border border-neutral-800 rounded-2xl p-3">
                {isDurona
                  ? selectedMinutesOption.roastDurona
                  : selectedMinutesOption.roastNormal}
              </div>
            </div>
          )}

          {/* Step 6: Confidence Chart Promise */}
          {onboardStep === 6 && (
            <div className="w-full space-y-4 text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display">{t.q6Title}</h2>
              <p className="text-sm text-neutral-400">{t.q6Subtitle}</p>
              <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-5 space-y-4">
                <svg viewBox="0 0 320 140" className="w-full h-36 overflow-visible">
                  <line x1="20" y1="120" x2="300" y2="120" stroke="#262626" strokeWidth="1" />
                  <line x1="20" y1="70" x2="300" y2="70" stroke="#262626" strokeDasharray="4 4" strokeWidth="1" />
                  <line x1="20" y1="20" x2="300" y2="20" stroke="#262626" strokeDasharray="4 4" strokeWidth="1" />
                  {/* Without Tonics */}
                  <path
                    d="M 25 110 C 100 106, 200 100, 295 92"
                    fill="none"
                    stroke="#525252"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {/* With Tonics */}
                  <path
                    d="M 25 110 C 100 95, 190 45, 295 18"
                    fill="none"
                    stroke={isDurona ? '#F97316' : '#34D399'}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="295" cy="18" r="5" fill={isDurona ? '#F97316' : '#34D399'} />
                  <circle cx="295" cy="92" r="4" fill="#525252" />
                </svg>
                <div className="flex justify-between text-xs text-neutral-300 px-2">
                  <span className={isDurona ? 'text-orange-400 font-bold' : 'text-emerald-400 font-bold'}>
                    ● {t.q6WithTonics}
                  </span>
                  <span className="text-neutral-500">● {t.q6WithoutTonics}</span>
                </div>
              </div>
              <p className="text-sm text-neutral-300 italic">
                “{isDurona ? t.q6Joke.durona : t.q6Joke.normal}”
              </p>
            </div>
          )}

          {/* Step 7: Loading 1%..100% */}
          {onboardStep === 7 && (
            <div className="w-full space-y-5 text-center py-6">
              <div className="text-6xl font-black font-display tabular-nums text-white">
                {loadingPct}%
              </div>
              <h2 className="text-xl font-bold capitalize text-neutral-300">
                {t.q7Title}...
              </h2>
              <div className="w-full max-w-sm mx-auto h-2.5 bg-neutral-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-75 ${
                    isDurona ? 'bg-orange-500' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${loadingPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Step 8: Weekly Minutes Comparison + Final CTA */}
          {onboardStep === 8 && (
            <div className="w-full space-y-5 text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display">{t.q8Title}</h2>
              <p className="text-sm text-neutral-400">{t.q8Subtitle}</p>
              <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-6 space-y-5 text-left">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-neutral-400">
                    <span>{t.q8AloneLabel}</span>
                    <span className="tabular-nums font-bold">8 min/sem</span>
                  </div>
                  <div className="w-full h-3.5 bg-neutral-800 rounded-full overflow-hidden">
                    <div className="h-full bg-neutral-600 w-[12%] rounded-full" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-white">
                    <span className="font-bold">{t.q8TonicsLabel}</span>
                    <span className="tabular-nums font-bold text-emerald-400">
                      {Number(prefs.dailyMinutes) * 7} min/sem
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full w-[92%] rounded-full ${
                        isDurona ? 'bg-orange-500' : 'bg-emerald-400'
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="max-w-md mx-auto w-full pb-2">
          {onboardStep !== 7 && (
            <button
              type="button"
              onClick={handleNextOnboard}
              className="w-full bg-white text-black font-bold py-4 rounded-full text-lg shadow-xl hover:bg-neutral-200 transition flex items-center justify-center gap-2"
            >
              <span>{onboardStep === 8 ? t.q8Btn : t.nextBtn}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </footer>
      </div>
    );
  }

  // =========================================================================
  // 5. VOICE CALL SCREEN (Real-Time Gemini Live WebSocket)
  // =========================================================================
  if (screen === 'voice_call') {
    return (
      <>
        <VoiceCallView
          targetLanguage={prefs.targetLanguage}
          explanationLanguage={prefs.explanationLanguage}
          personality={prefs.personality}
          speechStyle={prefs.speechStyle}
          customTargetLanguage={prefs.customTargetLanguage}
          voiceName={prefs.syncLiveVoice ? prefs.voiceName : prefs.liveVoiceName || prefs.voiceName}
          gender={prefs.syncLiveVoice ? prefs.voiceGender : prefs.liveVoiceGender || prefs.voiceGender}
          level={prefs.level}
          soundEnabled={prefs.soundEnabled}
          secretCameraEnabled={prefs.secretCameraEnabled}
          cameraFacing={prefs.cameraFacing}
          locationEnabled={prefs.locationEnabled}
          userLocation={userLocation}
          userTimezone={userTimezone}
          bibleContext={getBibleContextString()}
          focusMode={prefs.focusMode}
          micSensitivity={prefs.micSensitivity}
          liveTextSize={prefs.liveTextSize}
          onChangeLiveTextSize={(size) =>
            setPrefs((p) => ({ ...p, liveTextSize: size }))
          }
          onToggleFocusMode={() =>
            setPrefs((p) => ({ ...p, focusMode: !p.focusMode }))
          }
          onToggleSound={toggleSound}
          onToggleSecretCamera={() =>
            setPrefs((p) => ({ ...p, secretCameraEnabled: !p.secretCameraEnabled }))
          }
          onSetCameraFacing={(facing) =>
            setPrefs((p) => ({ ...p, cameraFacing: facing }))
          }
          onToggleLocation={() => {
            setPrefs((p) => {
              const next = !p.locationEnabled;
              if (next) requestLocation();
              return { ...p, locationEnabled: next };
            });
          }}
          onSwitchToNormal={() => setPrefs((p) => ({ ...p, personality: 'normal' }))}
          onMemoriesUpdated={setMemories}
          onBibleUpdated={setBible}
          onBack={() => setScreen('dashboard')}
          onOpenMenu={() => setShowAppMenu(true)}
          onOpenKidsStudy={() => {
            setPrefs((p) => ({ ...p, onboarded: true }));
            setBible(
              recordActionAsTask(
                'criancas',
                'Criança detectada na chamada de voz/vídeo — estudo infantil ativado'
              )
            );
            setScreen('kids_study');
          }}
          onReturnWelcome={({ minutes, pronunciationScore }) => {
            setProgress((prev) => ({
              ...prev,
              weeklyMinutes: prev.weeklyMinutes + minutes,
              pronunciationHistory: [...prev.pronunciationHistory.slice(-9), pronunciationScore],
            }));
            setBible(
              recordActionAsTask(
                'voz',
                `Chamada de voz ao vivo (${prefs.targetLanguage}, ${minutes} min, nota ${pronunciationScore}/100)`
              )
            );
            setScreen('welcome');
          }}
          onEndCall={({ minutes, pronunciationScore }) => {
            setProgress((prev) => ({
              ...prev,
              weeklyMinutes: prev.weeklyMinutes + minutes,
              pronunciationHistory: [...prev.pronunciationHistory.slice(-9), pronunciationScore],
            }));
            setBible(
              recordActionAsTask(
                'voz',
                `Chamada de voz ao vivo (${prefs.targetLanguage}, ${minutes} min, nota ${pronunciationScore}/100)`
              )
            );
            setScreen('dashboard');
          }}
        />
        {AppMenuModal}
        {LoginGoalModal}
        <OrionMemoryPanel
          isOpen={showMemoryPanel}
          onClose={() => setShowMemoryPanel(false)}
          onMemoriesChanged={setMemories}
        />
        <TonicsGuideModal
          isOpen={showGuideModal}
          onClose={() => setShowGuideModal(false)}
          currentScreen={screen}
          targetLanguage={prefs.targetLanguage}
          explanationLanguage={prefs.explanationLanguage}
          personality={prefs.personality}
          voiceName={prefs.voiceName}
          gender={prefs.voiceGender}
          soundEnabled={prefs.soundEnabled}
          onNavigate={handleGuideNavigate}
          onRecordGuideUse={(q) =>
            setBible(
              recordActionAsTask(
                'guia',
                `Tonics você não lembra mais eu te falo: "${q.slice(0, 80)}"`
              )
            )
          }
        />
        <HiddenThingsModal
          isOpen={showHiddenThingsModal}
          onClose={() => setShowHiddenThingsModal(false)}
          completedIds={testedHiddenIds}
          onTriggerAbility={handleTriggerHiddenAbility}
        />
        <AvatarCustomizerModal
          isOpen={showAvatarModal}
          onClose={() => setShowAvatarModal(false)}
          value={avatarCustomization}
          onChange={handleUpdateAvatarCustomization}
          gender={prefs.voiceGender}
          personality={prefs.personality}
        />
      </>
    );
  }

  // =========================================================================
  // SHARED APP SHELL FOR DASHBOARD, QUIZ, LESSONS, CHAT, PROGRESS
  // =========================================================================
  const targetLangMeta =
    LANGUAGE_OPTIONS.find((l) => l.code === prefs.targetLanguage) || LANGUAGE_OPTIONS[1];

  return (
    <div className={`min-h-screen ${pageBgClass} text-white flex flex-col pb-24 sm:pb-8`}>
      {/* Desktop & Mobile Top Navigation */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#08090C]/75 border-b border-neutral-800/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setScreen('dashboard')}
            className="text-xl font-black font-display tracking-tight text-white whitespace-nowrap shrink-0"
          >
            tonics
          </button>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-400">
            {[
              { id: 'dashboard', label: t.navHome },
              { id: 'voice_call', label: t.navVoice },
              { id: 'quiz', label: t.navQuiz },
              { id: 'lessons', label: t.navLessons },
              { id: 'chat', label: t.navChat },
              { id: 'progress', label: t.navProgress },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'quiz') {
                    setScreen('quiz');
                    if (!quizData) loadQuizQuestion();
                  } else {
                    setScreen(item.id as Screen);
                  }
                }}
                className={`whitespace-nowrap transition-colors ${
                  screen === item.id
                    ? 'text-white font-semibold underline underline-offset-8 decoration-emerald-400'
                    : 'hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-sfx="magic"
              onClick={() => {
                sfx.magic();
                setShowGuideModal(true);
              }}
              className="min-w-[40px] min-h-[40px] px-2.5 rounded-full bg-sky-500/15 border border-sky-400/50 text-sky-200 hover:bg-sky-500/25 transition flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0"
              title="Tonics você não lembra mais eu te falo"
            >
              <HelpCircle className="w-4 h-4 text-sky-300" />
              <span className="hidden xl:inline">Não lembra? Eu te falo</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAppMenu(true)}
              className="min-w-[40px] min-h-[40px] px-2.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-200 hover:text-white hover:border-neutral-600 transition flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0"
              title="Menu do Tonics"
              aria-label="Abrir Menu"
            >
              <Menu className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Menu</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setPrefs((p) => ({ ...p, secretCameraEnabled: !p.secretCameraEnabled }))
              }
              className={`min-w-[40px] min-h-[40px] px-2.5 rounded-full border flex items-center justify-center gap-1.5 text-xs font-semibold transition shrink-0 ${
                prefs.secretCameraEnabled
                  ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-300'
                  : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
              }`}
              title={
                prefs.secretCameraEnabled
                  ? 'Câmera secreta ligada (Tonics está vendo você)'
                  : 'Ligar câmera secreta para Tonics ver e reagir'
              }
            >
              {prefs.secretCameraEnabled ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
              <span className="hidden lg:inline">
                {prefs.secretCameraEnabled ? 'Visão ON' : 'Visão'}
              </span>
            </button>
            {DiscreetMemoryButton}
            {DiscreetFocusButton}
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white transition"
              title={t.settingsTitle}
            >
              <Settings className="w-5 h-5" />
            </button>
            {SoundCornerButton}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main key={screen} className="tonics-screen-enter flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6">
        {/* DASHBOARD */}
        {screen === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {ChatHiddenCameraElement}
            {/* Left column: Character Stage + Live Call CTA */}
            <div className="lg:col-span-5 bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-6 flex flex-col items-center text-center gap-5">
              <CharacterStage
                gender={prefs.voiceGender}
                personality={prefs.personality}
                mood={mood}
                pose={characterPose}
                isSpeaking={isCharacterSpeaking}
                audioLevel={ttsAudioLevel}
                cameraWatching={prefs.secretCameraEnabled}
                reactionCue={reactionCue}
                speechBubble={characterSpeechBubble}
                size="md"
                onTapWithZone={handleCharacterTap}
              />
              <div className="space-y-1">
                <div className="text-xs text-neutral-400">
                  {targetLangMeta.flag} {targetLangMeta.nativeName} ·{' '}
                  {isDurona ? t.duronaTitle : t.normalTitle}
                </div>
                <h1 className="text-2xl font-extrabold font-display">
                  {t.voiceBannerTitle}
                </h1>
                <p className="text-sm text-neutral-400 max-w-sm">
                  {t.voiceBannerDesc}
                </p>
              </div>
              <div className="w-full space-y-2.5">
                <button
                  type="button"
                  onClick={() => setScreen('voice_call')}
                  className="w-full py-4 rounded-full bg-white text-black font-bold text-base hover:bg-neutral-200 transition flex items-center justify-center gap-2 shadow-xl"
                >
                  <Mic className="w-5 h-5" />
                  <span>{t.startCall}</span>
                </button>
                <button
                  type="button"
                  data-sfx="magic"
                  onClick={() => setShowAvatarModal(true)}
                  className="w-full py-2.5 rounded-full bg-neutral-900 border border-emerald-500/40 hover:border-emerald-300 text-emerald-200 font-bold text-xs transition flex items-center justify-center gap-2"
                >
                  <Shirt className="w-4 h-4 text-emerald-400" />
                  <span>Personalizar Avatar ({EYE_ACCESSORIES.length}+ Olhos &amp; Roupas)</span>
                </button>
              </div>
            </div>

            {/* Right column: Activities & Progress Cards */}
            <div className="lg:col-span-7 space-y-4">
              {learningCheckpoint.current && renderTopResumePlanCard(true)}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setScreen('quiz');
                    loadQuizQuestion();
                  }}
                  className="text-left p-5 rounded-3xl bg-neutral-900/75 border border-neutral-800 hover:border-neutral-600 transition space-y-3"
                >
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display">{t.quizTitle}</h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Múltipla escolha A, B, C, D gerada pela IA no seu nível.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen('lessons')}
                  className="text-left p-5 rounded-3xl bg-neutral-900/75 border border-neutral-800 hover:border-neutral-600 transition space-y-3"
                >
                  <div className="w-11 h-11 rounded-2xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display">{t.lessonsTitle}</h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Lições curtas por fases com áudio e progresso salvo.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen('chat')}
                  className="text-left p-5 rounded-3xl bg-neutral-900/75 border border-neutral-800 hover:border-neutral-600 transition space-y-3"
                >
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display">{t.chatTitle}</h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Pratique escrevendo com correção de um erro por vez.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen('progress')}
                  className="text-left p-5 rounded-3xl bg-neutral-900/75 border border-rose-500/30 hover:border-rose-400/60 transition space-y-3"
                >
                  <div className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center">
                    <FolderOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display">Pasta de Evolução</h3>
                    <p className="text-xs text-neutral-400 mt-1 tabular-nums">
                      O que já fez, o que falta, seu nível e resultado de {t.q1Options[prefs.timeGoalIndex]?.label || '3 meses'}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen('arcade')}
                  className="text-left p-5 rounded-3xl bg-neutral-900/75 border border-red-500/30 hover:border-red-500/60 transition space-y-3 group"
                >
                  <div className="w-11 h-11 rounded-2xl bg-red-500/15 text-red-400 flex items-center justify-center group-hover:scale-110 transition">
                    <Heart className="w-6 h-6 fill-current animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display text-red-300">Central de Jogos do Tonics</h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      20 jogos com música, efeitos satisfatórios, 5 vidas e subida de nível a cada pergunta certa!
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen('process_domain')}
                  className="tonics-card-float text-left p-5 rounded-3xl bg-neutral-900/75 border border-emerald-500/30 hover:border-emerald-500/60 transition space-y-3 group"
                >
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition">
                    <Cpu className="w-6 h-6 animate-spin" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display text-emerald-300">Domínio de Processos Orion</h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Separação de palavras certas/erradas em tempo real com métricas gráficas e prática!
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  data-sfx="magic"
                  onClick={() => {
                    sfx.magic();
                    setShowHiddenThingsModal(true);
                  }}
                  className="tonics-card-float text-left p-5 rounded-3xl bg-purple-950/30 border border-purple-500/40 hover:border-purple-400 transition space-y-3 group"
                >
                  <div className="w-11 h-11 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center group-hover:scale-110 transition">
                    <Wand2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display text-purple-200">
                      Tonics coisas que você não sabia
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Bloco especial com tarefas secretas, câmera perceptiva, jogos extras e truques avançados!
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  data-sfx="magic"
                  onClick={() => {
                    sfx.magic();
                    setShowGuideModal(true);
                  }}
                  className="tonics-card-float text-left p-5 rounded-3xl bg-sky-950/30 border border-sky-500/40 hover:border-sky-400 transition space-y-3 group"
                >
                  <div className="w-11 h-11 rounded-2xl bg-sky-500/20 text-sky-300 flex items-center justify-center group-hover:scale-110 transition">
                    <Compass className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display text-sky-200">
                      Tonics você não lembra mais eu te falo
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Com dúvida de onde fica alguma coisa? Eu te mostro na hora e levo direto!
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  data-sfx="magic"
                  onClick={() => {
                    sfx.magic();
                    setScreen('kids_study');
                  }}
                  className="tonics-card-float text-left p-5 rounded-3xl bg-amber-950/30 border border-amber-400/50 hover:border-amber-300 transition space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center group-hover:scale-110 transition">
                      <Baby className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold text-amber-200">
                      3 anos · Completo
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display text-amber-200">
                      Estudo para Crianças (Sem Limites!)
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Escolha a faixa de idade (3–4, 5–6, 7–9, 10–12 ou Nível Completo) e qualquer tema com voz humana!
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  data-sfx="magic"
                  onClick={() => {
                    sfx.magic();
                    setScreen('tony_dreams');
                  }}
                  className="tonics-card-float text-left p-5 rounded-3xl bg-emerald-950/25 border border-emerald-500/45 hover:border-emerald-300 transition space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center group-hover:scale-110 transition">
                      <Target className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-200">
                      Análise Diária Inédita
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display text-emerald-200">
                      Tarefas Tony: Sonhos & Conquistas
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Cadastre seus sonhos, veja o que falta conquistar com análise diferente todo dia e conhecimento sem limites!
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  data-sfx="magic"
                  onClick={() => {
                    sfx.magic();
                    setScreen('supremo');
                  }}
                  className="tonics-card-float text-left p-5 rounded-3xl bg-cyan-950/30 border border-cyan-500/45 hover:border-cyan-300 transition space-y-3 group sm:col-span-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center group-hover:scale-110 transition">
                      <Wrench className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold text-cyan-200">
                      Olho · Som · Zoom Auto · 3D
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display text-cyan-200">
                      Supremo (Visão de Olho, Som &amp; Conserto 3D)
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Lê sua puxada de olho e o que você escreve pelo movimento, ouve barulhos de defeitos, dá zoom automático onde está o erro real e mostra em 3D como consertar!
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  data-sfx="magic"
                  onClick={() => {
                    sfx.magic();
                    setShowDictionaryModal(true);
                  }}
                  className="tonics-card-float text-left p-5 rounded-3xl bg-sky-950/25 border border-sky-500/45 hover:border-sky-300 transition space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-sky-500/20 text-sky-300 flex items-center justify-center group-hover:scale-110 transition">
                      <BookA className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold text-sky-200">
                      Todos Idiomas · Gírias
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display text-sky-200">
                      Dicionário Universal &amp; Gírias
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Todos os dicionários do mundo com som, tom, soletração, jeito formal, natural e gíria da rua!
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  data-sfx="magic"
                  onClick={() => {
                    sfx.magic();
                    setLoginModalInitialTab('tutorial');
                    setShowLoginModal(true);
                  }}
                  className="tonics-card-float text-left p-5 rounded-3xl bg-neutral-900/80 border border-neutral-700 hover:border-emerald-400 transition space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center group-hover:scale-110 transition">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-200">
                      Guia + Conta
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display text-white">
                      Tutorial Completo &amp; Login
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Veja passo a passo como funciona tudo o que o Tony faz, sensor de toque e entra na sua conta.
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* QUIZ SCREEN */}
        {screen === 'quiz' && (
          <div className="max-w-2xl mx-auto space-y-6">
            {ChatHiddenCameraElement}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setScreen('dashboard')}
                className="min-h-[40px] px-3 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white flex items-center gap-1 text-xs font-semibold transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{t.backBtn}</span>
              </button>
              <span className="text-xs text-neutral-400 tabular-nums">
                Rodada: {(quizRoundCount % 5) + 1}/5
              </span>
            </div>

            {surpriseNotice && (
              <div className="bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 text-xs font-semibold px-4 py-3 rounded-2xl text-center">
                {surpriseNotice}
              </div>
            )}

            <div className="flex flex-col items-center gap-4">
              <CharacterStage
                gender={prefs.voiceGender}
                personality={prefs.personality}
                mood={quizVoice.isListening ? 'listening' : mood}
                pose={characterPose}
                isSpeaking={isCharacterSpeaking}
                audioLevel={ttsAudioLevel}
                userSpeaking={quizVoice.isListening}
                userAudioLevel={activeUserAudioLevel}
                cameraWatching={prefs.secretCameraEnabled}
                reactionCue={reactionCue}
                speechBubble={characterSpeechBubble}
                size="md"
                onTapWithZone={handleCharacterTap}
              />
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <h2 className="text-2xl font-extrabold font-display">{t.quizTitle}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setAutoSpeakEnabled((prev) => {
                      const next = !prev;
                      if (!next) stopSpeaking();
                      return next;
                    });
                  }}
                  className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition ${
                    autoSpeakEnabled && prefs.soundEnabled
                      ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-300'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                  }`}
                  title="Ativar ou desativar leitura automática da Tonics"
                >
                  {autoSpeakEnabled && prefs.soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  <span>{autoSpeakEnabled ? 'Lê automático' : 'Voz manual'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, quizAutoNext: !p.quizAutoNext }))}
                  className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition ${
                    prefs.quizAutoNext
                      ? 'bg-sky-500/20 border-sky-400/70 text-sky-300'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                  }`}
                  title="Gerar pergunta nova automaticamente após responder"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{prefs.quizAutoNext ? 'Auto-gerar ON' : 'Auto-gerar OFF'}</span>
                </button>
              </div>
            </div>

            {quizLoading && (
              <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-8 text-center text-sm text-neutral-400">
                Gerando pergunta personalizada...
              </div>
            )}

            {quizError && (
              <div className="bg-red-500/15 border border-red-500/40 rounded-3xl p-6 text-center space-y-3">
                <p className="text-sm text-red-200">{quizError}</p>
                <button
                  type="button"
                  onClick={loadQuizQuestion}
                  className="px-5 py-2.5 rounded-full bg-white text-black font-bold text-xs"
                >
                  Tentar novamente
                </button>
              </div>
            )}

            {!quizLoading && quizData && (
              <div className="bg-neutral-900/85 border border-neutral-800 rounded-3xl p-6 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <h3 className="text-xl font-bold leading-snug">{quizData.question}</h3>
                    {quizData.japaneseReading && (
                      <p className="text-xs text-emerald-300 font-medium">
                        {quizData.japaneseReading}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        playTtsLine(
                          prefs.voiceName,
                          prefs.explanationLanguage,
                          formatQuizSpeechText(quizData)
                        )
                      }
                      className="min-w-[44px] min-h-[44px] rounded-full bg-neutral-800 hover:bg-neutral-700 text-emerald-400 flex items-center justify-center transition"
                      title="Ouvir pergunta e opções"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={quizVoice.toggleListening}
                      disabled={quizVoiceLoading || quizVoice.isTranscribing}
                      className={`min-w-[44px] min-h-[44px] px-3.5 rounded-full border flex items-center justify-center gap-1.5 text-xs font-bold transition ${
                        quizVoice.isListening
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 animate-pulse'
                          : 'bg-white text-black border-white hover:bg-neutral-200'
                      }`}
                      title="Falar resposta (A, B, C, D) ou conversar por voz no Quiz"
                    >
                      {quizVoice.isListening ? (
                        <>
                          <MicOff className="w-4 h-4" />
                          <span>Ouvindo...</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4" />
                          <span className="hidden sm:inline">Falar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {(quizVoice.isListening || quizVoice.isTranscribing || quizVoiceLoading || quizVoice.voiceError) && (
                  <div className="rounded-2xl bg-neutral-950 border border-neutral-800 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
                    <span className={quizVoice.voiceError ? 'text-amber-300' : 'text-emerald-300'}>
                      {quizVoice.voiceError
                        ? quizVoice.voiceError
                        : quizVoice.isTranscribing
                          ? 'Entendendo sua voz...'
                          : quizVoiceLoading
                            ? 'Tonics está respondendo...'
                            : quizVoice.interimText || 'Pode falar a letra (A, B, C, D) ou perguntar qualquer dúvida!'}
                    </span>
                  </div>
                )}

                <div className="space-y-2.5">
                  {(quizData.options || []).map((opt, idx) => {
                    const isPicked = selectedQuizOption === idx;
                    const isRight = idx === quizData.correct;
                    let cardStyle =
                      'bg-neutral-950 border-neutral-800 text-neutral-100 hover:border-neutral-600';
                    if (selectedQuizOption !== null) {
                      if (isRight) {
                        cardStyle =
                          'bg-emerald-600/25 border-emerald-500 text-emerald-200 font-bold';
                      } else if (isPicked) {
                        cardStyle = 'bg-red-600/25 border-red-500 text-red-200';
                      }
                    }

                    const letter = ['A', 'B', 'C', 'D'][idx] || '';
                    const cleanLabel = opt.replace(/^[A-D]\)\s*/i, '');

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={selectedQuizOption !== null}
                        onClick={() => handleSelectQuizOption(idx)}
                        className={`w-full p-4 rounded-2xl border text-left transition flex items-center justify-between gap-3 ${cardStyle}`}
                      >
                        <span>
                          <span className="font-bold mr-2">{letter})</span>
                          {cleanLabel}
                        </span>
                        {selectedQuizOption !== null && isRight && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        )}
                        {selectedQuizOption !== null && isPicked && !isRight && (
                          <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {quizVoiceReply && (
                  <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
                    <div className="text-xs text-neutral-400">
                      Você disse: <span className="text-white font-medium">"{quizVoiceReply.user}"</span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm text-neutral-100 leading-relaxed flex-1">
                        {quizVoiceReply.assistant}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          playTtsLine(
                            prefs.voiceName,
                            prefs.explanationLanguage,
                            quizVoiceReply.assistant
                          )
                        }
                        className="p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-emerald-400 shrink-0 transition"
                        title="Ouvir resposta novamente"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {selectedQuizOption !== null && (
                  <div
                    className={`p-4 rounded-2xl border space-y-2 ${
                      selectedQuizOption === quizData.correct
                        ? 'bg-emerald-500/10 border-emerald-500/40'
                        : 'bg-red-500/10 border-red-500/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-bold">
                        {selectedQuizOption === quizData.correct
                          ? quizData.commentCorrect || 'Mandou bem!'
                          : quizData.commentWrong || 'Quase lá!'}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          playTtsLine(
                            prefs.voiceName,
                            prefs.explanationLanguage,
                            `${
                              selectedQuizOption === quizData.correct
                                ? quizData.commentCorrect || 'Mandou bem!'
                                : quizData.commentWrong || 'Quase lá!'
                            } ${quizData.explanation || ''}`
                          )
                        }
                        className="p-1.5 rounded-full bg-neutral-900/80 hover:bg-neutral-800 text-emerald-400 shrink-0 transition"
                        title="Ouvir explicação"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      {quizData.explanation}
                    </p>
                  </div>
                )}

                {selectedQuizOption !== null && (
                  <button
                    type="button"
                    onClick={loadQuizQuestion}
                    className="w-full py-4 rounded-full bg-white text-black font-bold text-base hover:bg-neutral-200 transition"
                  >
                    {t.nextQuestion} →
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* PHASED LESSONS SCREEN */}
        {screen === 'lessons' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setScreen('dashboard')}
                  className="min-h-[40px] px-3 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white flex items-center gap-1 text-xs font-semibold transition shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t.backBtn}</span>
                </button>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold font-display">
                    {t.lessonsTitle}
                  </h2>
                  <p className="text-xs text-neutral-400">
                    {targetLangMeta.flag} {targetLangMeta.nativeName} ·{' '}
                    {progress.completedLessons.length}/{LESSON_STAGES.length} fases concluídas
                  </p>
                </div>
              </div>
            </div>

            {/* Plano que sobe no topo ao entrar em Aprendizado / Lições */}
            {renderTopResumePlanCard(false)}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Stage List */}
              <div className="lg:col-span-4 space-y-2.5">
                {LESSON_STAGES.map((stage) => {
                  const done = progress.completedLessons.includes(stage.id);
                  const active = activeStageId === stage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setActiveStageId(stage.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between gap-3 ${
                        active
                          ? 'bg-neutral-800 border-emerald-400'
                          : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-sm">
                          {stage.title[prefs.explanationLanguage]}
                        </div>
                        <div className="text-xs text-neutral-400 mt-0.5">
                          {stage.description[prefs.explanationLanguage]}
                        </div>
                      </div>
                      {done && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Active Stage Phrases */}
              <div className="lg:col-span-8 bg-neutral-900/80 border border-neutral-800 rounded-3xl p-5 sm:p-6 space-y-4">
                {(() => {
                  const stage =
                    LESSON_STAGES.find((s) => s.id === activeStageId) ||
                    LESSON_STAGES[0];
                  const phrases = stage.phrases[prefs.targetLanguage] || [];
                  const isDone = progress.completedLessons.includes(stage.id);

                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-4">
                        <h3 className="text-xl font-bold font-display">
                          {stage.title[prefs.explanationLanguage]}
                        </h3>
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              const langLabel =
                                LANGUAGE_OPTIONS.find((l) => l.code === prefs.targetLanguage)?.nativeName ||
                                prefs.targetLanguage;
                              setScreen('chat');
                              void handleSendChat(
                                `Quero aprender o idioma ${langLabel} do zero passo a passo: me explique tudo sobre como funciona esse idioma, como se falam as palavras certas da lição "${stage.title.pt}", o tom e entonação exata, como se escreve e SOLETRE cada palavra, o significado completo e o passo a passo de como ler, falar e decorar!`
                              );
                            }}
                            className="px-3.5 py-2 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/25 transition inline-flex items-center gap-1.5"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Raio-X do Idioma</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setProgress((prev) => ({
                                ...prev,
                                completedLessons: isDone
                                  ? prev.completedLessons
                                  : [...prev.completedLessons, stage.id],
                              }));
                              if (!isDone) {
                                setBible(
                                  recordActionAsTask(
                                    'licao',
                                    `Lição concluída (${prefs.targetLanguage}): ${stage.title.pt}`
                                  )
                                );
                                recordCheckpoint({
                                  screen: 'lessons',
                                  stageId: stage.id,
                                  detail: `Concluiu fase: ${stage.title.pt} (${prefs.targetLanguage.toUpperCase()})`,
                                  nextStepHint: 'Avançar para a próxima fase das Lições ou testar no Quiz',
                                });
                              }
                              setMood('celebrate');
                            }}
                            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                              isDone
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-white text-black hover:bg-neutral-200'
                            }`}
                          >
                            {isDone ? 'Concluída ✓' : 'Marcar concluída'}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {phrases.map((ph, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="text-base sm:text-lg font-bold text-white">
                                {ph.target}
                              </div>
                              {ph.hiragana && (
                                <div className="text-xs text-emerald-300">
                                  Hiragana: {ph.hiragana} · Romaji: {ph.romaji}
                                </div>
                              )}
                              <div className="text-xs text-neutral-400">
                                {ph.meaning[prefs.explanationLanguage]}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  const langLabel =
                                    LANGUAGE_OPTIONS.find((l) => l.code === prefs.targetLanguage)?.nativeName ||
                                    prefs.targetLanguage;
                                  setScreen('chat');
                                  void handleSendChat(
                                    `Explique TUDO passo a passo sobre "${ph.target}" em ${langLabel}: 1) como se fala certo, 2) o tom e entonação exata, 3) como se escreve e SOLETRE letra por letra, 4) o significado completo e 5) como ler, falar e decorar!`
                                  );
                                }}
                                className="min-h-[40px] px-3 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition"
                                title="Explicar som, tom, soletração e como decorar"
                              >
                                <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="hidden sm:inline">Soletrar & Guia</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  playTtsLine(prefs.voiceName, prefs.targetLanguage, ph.target)
                                }
                                className="min-w-[44px] min-h-[44px] rounded-full bg-neutral-800 hover:bg-neutral-700 text-emerald-400 flex items-center justify-center shrink-0 transition"
                                title="Ouvir frase"
                              >
                                <Volume2 className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* WRITTEN & VOICE CHAT SCREEN */}
        {screen === 'chat' && (
          <div className="max-w-3xl mx-auto flex flex-col gap-4">
            {ChatHiddenCameraElement}
            <div className="flex items-center justify-between gap-4 bg-neutral-900/70 border border-neutral-800 rounded-3xl p-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => setScreen('dashboard')}
                  className="min-h-[38px] px-2.5 rounded-full bg-neutral-950 border border-neutral-800 text-neutral-300 hover:text-white flex items-center gap-1 text-xs font-semibold transition shrink-0"
                  title="Voltar ao painel"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.backBtn}</span>
                </button>
                <CharacterStage
                  gender={prefs.voiceGender}
                  personality={prefs.personality}
                  mood={chatVoice.isListening ? 'listening' : mood}
                  pose={characterPose}
                  isSpeaking={isCharacterSpeaking}
                  audioLevel={ttsAudioLevel}
                  userSpeaking={chatVoice.isListening || chatInput.trim().length > 0}
                  userAudioLevel={activeUserAudioLevel}
                  cameraWatching={prefs.secretCameraEnabled}
                  reactionCue={reactionCue}
                  size="sm"
                  onTapWithZone={handleCharacterTap}
                />
                <div>
                  <h2 className="text-lg font-bold font-display">{t.chatTitle}</h2>
                  <p className="text-xs text-neutral-400">
                    {targetLangMeta.flag} {targetLangMeta.nativeName} ·{' '}
                    {isDurona ? t.duronaTitle : t.normalTitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowDictionaryModal(true)}
                  className="min-w-[40px] min-h-[40px] px-2.5 rounded-full bg-sky-500/15 border border-sky-400/50 text-sky-200 hover:bg-sky-500/25 flex items-center justify-center gap-1 text-xs font-semibold transition"
                  title="Abrir Dicionário Universal"
                >
                  <BookA className="w-4 h-4" />
                  <span className="hidden sm:inline">Dicionário</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoSpeakEnabled((prev) => {
                      const next = !prev;
                      if (!next) stopSpeaking();
                      return next;
                    });
                  }}
                  className={`min-w-[40px] min-h-[40px] px-2.5 rounded-full border flex items-center justify-center gap-1 text-xs font-semibold transition ${
                    autoSpeakEnabled && prefs.soundEnabled
                      ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-300'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                  title={
                    autoSpeakEnabled
                      ? 'Leitura automática por voz ligada'
                      : 'Leitura automática desligada'
                  }
                >
                  {autoSpeakEnabled && prefs.soundEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">
                    {autoSpeakEnabled ? 'Lê' : 'Mudo'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPrefs((p) => {
                      const next = !p.locationEnabled;
                      if (next) requestLocation();
                      return { ...p, locationEnabled: next };
                    });
                  }}
                  className={`min-w-[40px] min-h-[40px] px-2.5 rounded-full border flex items-center justify-center gap-1 text-xs font-semibold transition ${
                    prefs.locationEnabled && userLocation
                      ? 'bg-sky-500/20 border-sky-400/70 text-sky-300'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                  title="Localização em tempo real"
                >
                  <MapPin className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPrefs((p) => ({
                      ...p,
                      secretCameraEnabled: !p.secretCameraEnabled,
                    }))
                  }
                  className={`min-w-[40px] min-h-[40px] px-2.5 rounded-full border flex items-center justify-center gap-1 text-xs font-semibold transition ${
                    prefs.secretCameraEnabled
                      ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-300'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                  title="Câmera discreta (Frente e Verso)"
                >
                  {prefs.secretCameraEnabled ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
                {prefs.secretCameraEnabled && (
                  <button
                    type="button"
                    onClick={() =>
                      setPrefs((p) => ({
                        ...p,
                        cameraFacing:
                          p.cameraFacing === 'user' ? 'environment' : 'user',
                      }))
                    }
                    className="min-w-[40px] min-h-[40px] px-2.5 rounded-full bg-neutral-950 border border-neutral-700 text-neutral-200 hover:text-white flex items-center justify-center gap-1 text-xs font-semibold transition"
                    title="Trocar câmera Frente / Verso"
                  >
                    <SwitchCamera className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div
              ref={chatScrollRef}
              className="bg-neutral-900/75 border border-neutral-800 rounded-3xl p-4 sm:p-5 h-[420px] overflow-y-auto space-y-3"
            >
              {chatMessages.length === 0 && (
                <div className="h-full flex items-center justify-center text-sm text-neutral-500 text-center px-4">
                  Escreva ou toque no microfone para falar com a Tonics! Ela lê todas as respostas em voz alta e conversa em tempo real.
                </div>
              )}
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-end gap-2 max-w-[85%]">
                    <div
                      className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-white text-black font-medium'
                          : isDurona
                            ? 'bg-orange-950/75 border border-orange-500/30 text-orange-50'
                            : 'bg-neutral-800 text-neutral-100'
                      }`}
                    >
                      {msg.text}
                    </div>
                    {msg.role === 'assistant' && (
                      <button
                        type="button"
                        onClick={() =>
                          playTtsLine(
                            prefs.voiceName,
                            prefs.explanationLanguage,
                            msg.text
                          )
                        }
                        className="p-2 rounded-full bg-neutral-900 border border-neutral-800 text-emerald-400 hover:text-emerald-300 shrink-0 transition"
                        title="Ouvir mensagem"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1.5 max-w-[82%]">
                      {msg.sources.slice(0, 3).map((src, sIdx) => (
                        <a
                          key={sIdx}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-sky-300 hover:text-sky-200 underline underline-offset-2"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span className="truncate max-w-[180px]">
                            {src.title || src.url}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {chatLoading && (
                <div className="text-xs text-neutral-400 animate-pulse">
                  Tonics está reagindo...
                </div>
              )}
            </div>

            {(chatVoice.isListening || chatVoice.isTranscribing || chatVoice.voiceError) && (
              <div className="rounded-2xl bg-neutral-900/90 border border-neutral-800 px-4 py-2 text-xs">
                <span className={chatVoice.voiceError ? 'text-amber-300' : 'text-emerald-300'}>
                  {chatVoice.voiceError
                    ? chatVoice.voiceError
                    : chatVoice.isTranscribing
                      ? 'Transcrevendo sua fala...'
                      : chatVoice.interimText || 'Pode falar agora...'}
                </span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={chatVoice.toggleListening}
                disabled={chatLoading || chatVoice.isTranscribing}
                className={`min-w-[48px] min-h-[48px] rounded-full border flex items-center justify-center shrink-0 transition ${
                  chatVoice.isListening
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 animate-pulse'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-200 hover:border-neutral-600'
                }`}
                title={chatVoice.isListening ? 'Parar de ouvir' : 'Falar por voz no chat'}
              >
                {chatVoice.isListening ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </button>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => {
                  setChatInput(e.target.value);
                  if (e.target.value.length > 0 && !chatLoading) {
                    setMood('listening');
                  } else if (!chatLoading) {
                    setMood(isDurona ? 'angry' : 'idle');
                  }
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder={t.chatPlaceholder}
                className="flex-1 bg-neutral-900 border border-neutral-800 rounded-full px-5 py-3.5 text-sm text-white focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                disabled={chatLoading}
                onClick={() => handleSendChat()}
                className="px-6 py-3.5 rounded-full bg-white text-black font-bold text-sm hover:bg-neutral-200 transition flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{t.sendBtn}</span>
              </button>
            </div>
          </div>
        )}

        {/* PROGRESS / PASTA DE EVOLUÇÃO SCREEN */}
        {screen === 'progress' && (() => {
          const totalActions = progress.totalCorrect + progress.totalIncorrect;
          const realAccuracy = totalActions > 0 ? Math.round((progress.totalCorrect / totalActions) * 100) : 100;
          const quizTotal = progress.quizCorrect + progress.quizIncorrect;
          const quizAccuracy = quizTotal > 0 ? Math.round((progress.quizCorrect / quizTotal) * 100) : 100;
          const arcadeTotal = progress.arcadeCorrect + progress.arcadeIncorrect;
          const arcadeAccuracy = arcadeTotal > 0 ? Math.round((progress.arcadeCorrect / arcadeTotal) * 100) : 100;
          const processTotal = progress.processCorrect + progress.processIncorrect;
          const processAccuracy = processTotal > 0 ? Math.round((progress.processCorrect / processTotal) * 100) : 100;

          const completedTasksList = bible.tasks.filter((tk) => tk.completed || tk.completedCount > 0);
          const pendingTasksList = [...bible.tasks]
            .filter((tk) => !tk.completed && tk.completedCount === 0)
            .sort((a, b) => (a.difficultyLevel ?? 1) - (b.difficultyLevel ?? 1));

          const taskCompletionPct =
            bible.tasks.length > 0 ? Math.round((completedTasksList.length / bible.tasks.length) * 100) : 0;
          const lastPronScore =
            progress.pronunciationHistory[progress.pronunciationHistory.length - 1] || 75;

          const goalMeta = t.q1Options[prefs.timeGoalIndex] || t.q1Options[2] || t.q1Options[0];
          const goalSpecs: Record<string, { days: number; targetActions: number; targetMinutes: number }> = {
            '1w': { days: 7, targetActions: 20, targetMinutes: 35 },
            '1m': { days: 30, targetActions: 45, targetMinutes: 120 },
            '3m': { days: 90, targetActions: 80, targetMinutes: 240 },
            '6m': { days: 180, targetActions: 120, targetMinutes: 360 },
            '1y': { days: 365, targetActions: 180, targetMinutes: 540 },
          };
          const spec = goalSpecs[goalMeta.id] || goalSpecs['3m'];

          const startedMs = prefs.goalStartedAt ? new Date(prefs.goalStartedAt).getTime() : Date.now();
          const daysElapsed = Math.max(
            1,
            Math.min(spec.days, Math.floor((Date.now() - startedMs) / (1000 * 60 * 60 * 24)) + 1)
          );

          const activityFactor = Math.min(100, Math.round((totalActions / spec.targetActions) * 100));
          const evolutionPct = Math.min(
            100,
            Math.round(
              realAccuracy * 0.35 +
                taskCompletionPct * 0.25 +
                activityFactor * 0.25 +
                lastPronScore * 0.15
            )
          );

          const userCurrentLevel =
            evolutionPct >= 85
              ? { num: 4, name: 'Mestre / Avançado' }
              : evolutionPct >= 65
                ? { num: 3, name: 'Intermediário Forte' }
                : evolutionPct >= 40
                  ? { num: 2, name: 'Em Evolução (Básico II)' }
                  : { num: 1, name: 'Iniciante (Base I)' };

          const improvementsNeeded: { title: string; reason: string; screenTarget: Screen }[] = [];
          if (quizTotal > 0 && quizAccuracy < 75) {
            improvementsNeeded.push({
              title: 'Subir precisão no Quiz A-D',
              reason: `Precisão atual de ${quizAccuracy}% (meta: acima de 75%).`,
              screenTarget: 'quiz',
            });
          }
          if (arcadeTotal > 0 && arcadeAccuracy < 75) {
            improvementsNeeded.push({
              title: 'Praticar frases e vocabulário nos Jogos',
              reason: `Precisão atual nos jogos de ${arcadeAccuracy}% — suba de nível no Construtor e Survival.`,
              screenTarget: 'arcade',
            });
          }
          if (processTotal > 0 && processAccuracy < 75) {
            improvementsNeeded.push({
              title: 'Melhorar separação no Domínio Orion',
              reason: `Precisão de ${processAccuracy}% nas palavras certas/erradas.`,
              screenTarget: 'process_domain',
            });
          }
          if (progress.completedLessons.length < LESSON_STAGES.length) {
            improvementsNeeded.push({
              title: `Completar Lições com Áudio (${progress.completedLessons.length}/${LESSON_STAGES.length})`,
              reason: 'Faltam fases guiadas para consolidar frases do dia a dia.',
              screenTarget: 'lessons',
            });
          }
          if (totalActions < spec.targetActions) {
            improvementsNeeded.push({
              title: 'Aumentar volume de prática ativa',
              reason: `Você fez ${totalActions} de ${spec.targetActions} ações recomendadas para sua meta de ${goalMeta.label}.`,
              screenTarget: 'voice_call',
            });
          }

          const finalVerdict =
            evolutionPct >= 70 && realAccuracy >= 75
              ? {
                  status: 'Indo Muito Bem!',
                  color: 'border-emerald-500/60 bg-emerald-950/35 text-emerald-200',
                  badgeBg: 'bg-emerald-400 text-black',
                  headline: `Você está indo muito bem na sua meta de ${goalMeta.label}!`,
                  detail: `Com ${evolutionPct}% de evolução e ${realAccuracy}% de precisão real no Nível ${userCurrentLevel.num}, seu desempenho está no ritmo certo para falar com segurança dentro do prazo de ${goalMeta.label}.`,
                }
              : evolutionPct >= 45 && realAccuracy >= 60
                ? {
                    status: 'Bom Ritmo — Pode Acelerar',
                    color: 'border-amber-500/60 bg-amber-950/35 text-amber-100',
                    badgeBg: 'bg-amber-400 text-black',
                    headline: `Evolução positiva na meta de ${goalMeta.label}, mas falta consistência.`,
                    detail: `Você está no Nível ${userCurrentLevel.num} (${evolutionPct}% de evolução). Para fechar os ${goalMeta.label} em alta, conclua as tarefas pendentes e reduza erros nos módulos listados acima.`,
                  }
                : {
                    status: 'Precisa Melhorar',
                    color: 'border-red-500/60 bg-red-950/35 text-red-100',
                    badgeBg: 'bg-red-500 text-white',
                    headline: `Atenção: você precisa melhorar para bater sua meta de ${goalMeta.label}.`,
                    detail: `Sua evolução atual está em ${evolutionPct}% (Nível ${userCurrentLevel.num}). Pratique mais no Chat de Voz ao Vivo, complete as Lições e suba de nível nos Jogos para virar esse resultado!`,
                  };

          return (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-800">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setScreen('dashboard')}
                    className="min-h-[40px] px-3 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white flex items-center gap-1 text-xs font-semibold transition shrink-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{t.backBtn}</span>
                  </button>
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold font-display flex items-center gap-2">
                      <FolderOpen className="w-6 h-6 text-emerald-400" />
                      <span>Pasta de Evolução</span>
                    </h2>
                    <p className="text-xs text-neutral-400 mt-1">
                      Seu nível atual, o que você já fez, o que falta melhorar e o resultado da sua meta.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1.5 rounded-full text-emerald-400 font-bold text-xs self-start sm:self-auto">
                  <Activity className="w-3.5 h-3.5 animate-pulse" />
                  <span>Nível {userCurrentLevel.num} · {evolutionPct}% Evolução</span>
                </div>
              </div>

              {/* Nível Atual & Nível de Evolução Banner */}
              <div className="bg-gradient-to-br from-neutral-900 via-neutral-900 to-emerald-950/30 border border-emerald-500/35 rounded-3xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4" />
                      <span>Onde você está agora</span>
                    </div>
                    <h3 className="text-2xl font-black font-display text-white">
                      Nível {userCurrentLevel.num} — {userCurrentLevel.name}
                    </h3>
                    <p className="text-xs text-neutral-300">
                      Meta ativa: <strong className="text-white">{goalMeta.animal} {goalMeta.label}</strong> · Dia {daysElapsed} de {spec.days}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <div className="text-4xl font-black font-display text-emerald-400 tabular-nums">
                      {evolutionPct}%
                    </div>
                    <div className="text-[11px] text-neutral-400">Nível Geral de Evolução</div>
                  </div>
                </div>

                <div className="w-full h-3 bg-neutral-950 border border-neutral-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 via-sky-400 to-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(4, evolutionPct)}%` }}
                  />
                </div>
              </div>

              {/* 4 Main Real-Time Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-neutral-900/90 border border-emerald-500/30 rounded-3xl p-5 space-y-1 shadow-lg">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>Acertos Reais</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-3xl font-black font-display tabular-nums text-emerald-400">
                    {progress.totalCorrect}
                  </div>
                  <div className="text-[11px] text-emerald-500/80 font-medium">Ações corretas</div>
                </div>

                <div className="bg-neutral-900/90 border border-red-500/30 rounded-3xl p-5 space-y-1 shadow-lg">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>Erros Reais</span>
                    <XCircle className="w-4 h-4 text-red-400" />
                  </div>
                  <div className="text-3xl font-black font-display tabular-nums text-red-400">
                    {progress.totalIncorrect}
                  </div>
                  <div className="text-[11px] text-red-500/80 font-medium">Ações a melhorar</div>
                </div>

                <div className="bg-neutral-900/90 border border-sky-500/30 rounded-3xl p-5 space-y-1 shadow-lg">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>Precisão Real</span>
                    <Award className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="text-3xl font-black font-display tabular-nums text-sky-400">
                    {realAccuracy}%
                  </div>
                  <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden mt-1">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        realAccuracy >= 80 ? 'bg-emerald-400' : realAccuracy >= 50 ? 'bg-amber-400' : 'bg-red-400'
                      }`}
                      style={{ width: `${realAccuracy}%` }}
                    />
                  </div>
                </div>

                <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-5 space-y-1 shadow-lg">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>{t.weeklyMinutes}</span>
                    <Flame className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-3xl font-black font-display tabular-nums text-white">
                    {progress.weeklyMinutes} min
                  </div>
                  <div className="text-[11px] text-neutral-400">{progress.streakDays} dias seguidos</div>
                </div>
              </div>

              {/* Duas Colunas: O que JÁ FEZ vs O que FALTA MELHORAR */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-left">
                {/* O que já fez */}
                <div className="bg-neutral-900/80 border border-emerald-500/30 rounded-3xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold font-display text-emerald-300 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>O que você já fez</span>
                    </h3>
                    <span className="text-xs font-bold text-emerald-400 tabular-nums">
                      {completedTasksList.length} tarefas · {progress.completedLessons.length} lições
                    </span>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {completedTasksList.length === 0 && progress.completedLessons.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-400">
                        Ainda não há tarefas concluídas — comece pelo Nível 1 no Menu ou fale ao vivo com o Tonics!
                      </div>
                    ) : (
                      completedTasksList.map((task) => (
                        <div
                          key={task.id}
                          className="p-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/25 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-emerald-100 truncate">{task.title}</div>
                            <div className="text-[10px] text-emerald-400/80">
                              Nível {task.difficultyLevel ?? 1} · Praticado {Math.max(1, task.completedCount)}x
                            </div>
                          </div>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        </div>
                      ))
                    )}

                    {progress.completedLessons.length > 0 && (
                      <div className="p-3 rounded-2xl bg-sky-950/20 border border-sky-500/25 text-xs text-sky-200 flex items-center justify-between">
                        <span>Fases de Lições Guiadas concluídas</span>
                        <span className="font-bold tabular-nums">
                          {progress.completedLessons.length}/{LESSON_STAGES.length}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* O que falta para melhorar */}
                <div className="bg-neutral-900/80 border border-amber-500/30 rounded-3xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold font-display text-amber-300 flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      <span>O que falta para melhorar</span>
                    </h3>
                    <span className="text-xs font-bold text-amber-400 tabular-nums">
                      {pendingTasksList.length + improvementsNeeded.length} pontos
                    </span>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {improvementsNeeded.map((imp, i) => (
                      <button
                        key={`imp_${i}`}
                        type="button"
                        onClick={() => {
                          setScreen(imp.screenTarget);
                          if (imp.screenTarget === 'quiz' && !quizData) void loadQuizQuestion();
                        }}
                        className="w-full text-left p-3 rounded-2xl bg-amber-950/20 border border-amber-500/30 hover:border-amber-400 transition flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-amber-200">{imp.title}</div>
                          <div className="text-[11px] text-neutral-300 mt-0.5">{imp.reason}</div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-amber-400 text-black font-bold text-[10px] shrink-0">
                          Treinar
                        </span>
                      </button>
                    ))}

                    {pendingTasksList.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => {
                          if (task.targetScreen === 'guide') {
                            sfx.magic();
                            setShowGuideModal(true);
                            return;
                          }
                          if (task.targetScreen === 'hidden_things') {
                            sfx.magic();
                            setShowHiddenThingsModal(true);
                            return;
                          }
                          const nextScreen: Screen =
                            (task.targetScreen as Screen) || 'chat';
                          setScreen(nextScreen);
                          if (nextScreen === 'quiz' && !quizData) void loadQuizQuestion();
                        }}
                        className="w-full text-left p-3 rounded-2xl bg-neutral-950 border border-neutral-800 hover:border-emerald-400/60 transition flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-neutral-200 truncate">{task.title}</div>
                          <div className="text-[10px] text-neutral-400">
                            Falta concluir · Nível {task.difficultyLevel ?? 1}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-neutral-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* RESULTADO FINAL DO PERÍODO ESCOLHIDO (1 semana, 1 mês, 3 meses, 6 meses ou 1 ano) */}
              <div className={`border rounded-3xl p-6 space-y-4 text-left ${finalVerdict.color}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-5 h-5 shrink-0" />
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                        Resultado Final da Meta Escolhida ({goalMeta.label})
                      </div>
                      <h3 className="text-lg sm:text-xl font-black font-display">
                        {finalVerdict.headline}
                      </h3>
                    </div>
                  </div>
                  <span className={`px-3.5 py-1.5 rounded-full text-xs font-black shrink-0 self-start sm:self-auto ${finalVerdict.badgeBg}`}>
                    {finalVerdict.status}
                  </span>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed opacity-90">
                  {finalVerdict.detail}
                </p>

                {/* Trocar/Comparar período rapidamente */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="text-[11px] font-semibold opacity-80">
                    Prazo escolhido para sua avaliação:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {t.q1Options.map((opt, idx) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, timeGoalIndex: idx }))}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                          prefs.timeGoalIndex === idx
                            ? 'bg-white text-black border-white'
                            : 'bg-black/30 border-white/20 text-white/80 hover:border-white/50'
                        }`}
                      >
                        {opt.animal} {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown by Feature / Module */}
              <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold font-display text-white">
                    Desempenho Real por Módulo do Tonics
                  </h3>
                  <span className="text-xs text-neutral-500 tabular-nums">
                    Total: {totalActions} interações
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Quiz Module */}
                  <div className="bg-neutral-950/80 border border-neutral-800/80 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
                      <span>Quiz Inteligente</span>
                      <span className="text-emerald-400 tabular-nums">{quizAccuracy}%</span>
                    </div>
                    <div className="text-xs text-neutral-400 flex justify-between">
                      <span className="text-emerald-300">✓ {progress.quizCorrect} acertos</span>
                      <span className="text-red-300">✗ {progress.quizIncorrect} erros</span>
                    </div>
                    <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${quizAccuracy}%` }} />
                    </div>
                  </div>

                  {/* Arcade Module */}
                  <div className="bg-neutral-950/80 border border-neutral-800/80 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
                      <span>Central de Jogos</span>
                      <span className="text-sky-400 tabular-nums">{arcadeAccuracy}%</span>
                    </div>
                    <div className="text-xs text-neutral-400 flex justify-between">
                      <span className="text-emerald-300">✓ {progress.arcadeCorrect} acertos</span>
                      <span className="text-red-300">✗ {progress.arcadeIncorrect} erros</span>
                    </div>
                    <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-sky-400 h-full rounded-full" style={{ width: `${arcadeAccuracy}%` }} />
                    </div>
                  </div>

                  {/* Process Domain Module */}
                  <div className="bg-neutral-950/80 border border-neutral-800/80 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
                      <span>Domínio de Processos</span>
                      <span className="text-amber-400 tabular-nums">{processAccuracy}%</span>
                    </div>
                    <div className="text-xs text-neutral-400 flex justify-between">
                      <span className="text-emerald-300">✓ {progress.processCorrect} certas</span>
                      <span className="text-red-300">✗ {progress.processIncorrect} a melhorar</span>
                    </div>
                    <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: `${processAccuracy}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Pronunciation Evolution Chart */}
              <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-6 space-y-4">
                <h3 className="text-base font-bold font-display">
                  Evolução da nota de pronúncia
                </h3>
                <div className="h-44 flex items-end gap-3 pt-4">
                  {progress.pronunciationHistory.map((score, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[11px] font-bold tabular-nums text-neutral-400">
                        {score}
                      </span>
                      <div
                        className={`w-full max-w-[44px] rounded-t-xl transition-all ${
                          isDurona ? 'bg-orange-500/80' : 'bg-emerald-400/85'
                        }`}
                        style={{ height: `${Math.max(15, score)}%` }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Syllable Breakdown Chart */}
              <PronunciationBreakdownChart />

              {/* Live Action History Feed (O que entrou e saiu gravado na Bíblia do Tonics) */}
              <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-6 space-y-4 text-left">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-base font-bold font-display text-white">
                      Auditoria em Tempo Real (Gravado na Bíblia do Tonics)
                    </h3>
                  </div>
                  <span className="text-[11px] text-neutral-500">
                    Tudo que entra e sai fica salvo
                  </span>
                </div>

                <div className="space-y-2.5 max-h-64 overflow-y-auto">
                  {(!progress.recentActionHistory || progress.recentActionHistory.length === 0) ? (
                    <div className="text-xs text-neutral-500 py-4 text-center">
                      Nenhuma ação registrada ainda. Faça um quiz, arcade ou processo para calcular!
                    </div>
                  ) : (
                    progress.recentActionHistory.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-3 text-xs transition ${
                          item.isCorrect
                            ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                            : 'bg-red-950/20 border-red-500/30 text-red-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {item.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                          )}
                          <span className="font-semibold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-md bg-neutral-900 border border-neutral-800">
                            {item.type}
                          </span>
                          <span className="text-neutral-300 font-medium truncate max-w-[280px] sm:max-w-md">
                            {item.detail}
                          </span>
                        </div>
                        <span className="text-[11px] text-neutral-500 tabular-nums shrink-0">
                          {item.timestamp}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {screen === 'arcade' && (
          <TonicsArcadeGame
            targetLanguage={prefs.targetLanguage}
            explanationLanguage={prefs.explanationLanguage}
            personality={prefs.personality}
            gender={prefs.voiceGender}
            voiceName={prefs.voiceName}
            soundEnabled={prefs.soundEnabled}
            initialMode={arcadeInitialMode}
            initialDifficulty={arcadeInitialDifficulty}
            onBack={() => setScreen('dashboard')}
            onOpenAvatarStudio={() => setShowAvatarModal(true)}
            onAnswerResult={(isCorrect, detail) => {
              recordUserAction('arcade', detail, isCorrect);
            }}
            onScoreEarned={() => {
              setProgress((p) => ({
                ...p,
                pronunciationHistory: [...p.pronunciationHistory.slice(-9), Math.min(100, (p.pronunciationHistory[p.pronunciationHistory.length - 1] || 85) + 5)],
              }));
            }}
          />
        )}

        {screen === 'process_domain' && (
          <OrionProcessDomainView
            targetLanguage={prefs.targetLanguage}
            explanationLanguage={prefs.explanationLanguage}
            personality={prefs.personality}
            gender={prefs.voiceGender}
            onBack={() => setScreen('dashboard')}
            onWordAction={(isCorrect, word) => {
              recordUserAction('processo', `Palavra: "${word}"`, isCorrect);
            }}
          />
        )}

        {screen === 'kids_study' && (
          <KidsStudyView
            targetLanguage={prefs.targetLanguage}
            explanationLanguage={prefs.explanationLanguage}
            personality={prefs.personality}
            gender={prefs.voiceGender}
            voiceName={prefs.voiceName}
            soundEnabled={prefs.soundEnabled}
            onBack={() => setScreen('dashboard')}
            onActivityDone={(detail, isCorrect) => {
              recordUserAction('criancas', detail, isCorrect);
            }}
            onOpenVoiceCall={() => setScreen('voice_call')}
          />
        )}

        {screen === 'tony_dreams' && (
          <TonyDreamsView
            targetLanguage={prefs.targetLanguage}
            explanationLanguage={prefs.explanationLanguage}
            personality={prefs.personality}
            gender={prefs.voiceGender}
            voiceName={prefs.voiceName}
            soundEnabled={prefs.soundEnabled}
            onBack={() => setScreen('dashboard')}
            onTaskProgress={(detail, isCorrect) => {
              recordUserAction('sonhos', detail, isCorrect);
            }}
            onOpenVoiceCall={() => setScreen('voice_call')}
            onOpenGuide={() => setShowGuideModal(true)}
          />
        )}

        {screen === 'supremo' && (
          <SupremoView
            targetLanguage={prefs.targetLanguage}
            explanationLanguage={prefs.explanationLanguage}
            personality={prefs.personality}
            gender={prefs.voiceGender}
            voiceName={prefs.voiceName}
            soundEnabled={prefs.soundEnabled}
            initialCameraFacing={prefs.cameraFacing}
            bibleContext={getBibleContextString()}
            onBack={() => setScreen('dashboard')}
            onRecordAction={(detail, isCorrect) => {
              recordUserAction('supremo', detail, isCorrect);
            }}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0C0E13]/95 backdrop-blur-md border-t border-neutral-800 grid grid-cols-5 h-16">
        {[
          { id: 'dashboard', label: t.navHome, icon: BookOpen },
          { id: 'voice_call', label: t.navVoice, icon: Mic },
          { id: 'quiz', label: t.navQuiz, icon: Award },
          { id: 'lessons', label: t.navLessons, icon: Play },
          { id: 'progress', label: t.navProgress, icon: BarChart2 },
        ].map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'quiz') {
                  setScreen('quiz');
                  if (!quizData) loadQuizQuestion();
                } else {
                  setScreen(item.id as Screen);
                }
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                active ? 'text-emerald-400' : 'text-neutral-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Dedicated Bíblia do Tonics Modal (kept out of Settings so Settings is 100% Configurações) */}
      {showBibleModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111318] border border-neutral-800 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <TonicsBibleView
              bible={bible}
              stats={{
                weeklyMinutes: progress.weeklyMinutes,
                streakDays: progress.streakDays,
                quizzesCompleted: progress.quizzesCompleted,
                completedLessonsCount: progress.completedLessons.length,
                memoriesCount: memories.length,
                totalCorrect: progress.totalCorrect,
                totalIncorrect: progress.totalIncorrect,
                accuracy:
                  progress.totalCorrect + progress.totalIncorrect > 0
                    ? Math.round(
                        (progress.totalCorrect /
                          (progress.totalCorrect + progress.totalIncorrect)) *
                          100
                      )
                    : 100,
              }}
              onBack={() => setShowBibleModal(false)}
              onChangeRuleMode={(mode) => {
                const next = { ...bible, dailyRuleMode: mode };
                saveTonicsBible(next);
                setBible(next);
              }}
              onToggleOptionalToday={() => {
                const next = {
                  ...bible,
                  optionalRuleEnabledToday: !bible.optionalRuleEnabledToday,
                };
                saveTonicsBible(next);
                setBible(next);
              }}
              onRotateTodayTopic={() => {
                const rotated = rotateTodayNoveltyTopic(bible);
                setBible(rotated);
              }}
              onAddCustomRule={(rule) => {
                const nextWithRule = {
                  ...bible,
                  customRules: [...bible.customRules, rule],
                };
                saveTonicsBible(nextWithRule);
                const synced = registerTonicsCommand(rule, { createTask: true, targetScreen: 'chat' });
                setBible(synced);
              }}
              onRemoveCustomRule={(idx) => {
                const next = {
                  ...bible,
                  customRules: bible.customRules.filter((_, i) => i !== idx),
                };
                saveTonicsBible(next);
                setBible(next);
              }}
              onToggleTask={(taskId) => {
                setBible(toggleBibleTask(taskId));
              }}
              onRegisterCommand={(cmd) => {
                setBible(registerTonicsCommand(cmd, { createTask: true, targetScreen: 'chat' }));
              }}
              onClearActivityLog={() => {
                const next = { ...bible, activityLog: [] };
                saveTonicsBible(next);
                setBible(next);
              }}
              onResumeCheckpoint={resumeFromCheckpoint}
            />
          </div>
        </div>
      )}

      {/* Settings Modal — Organized Geral & Conta/Login Hub */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F1218] border border-neutral-800 rounded-3xl p-5 sm:p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-emerald-400" />
                <h3 className="text-lg font-bold font-display">{t.settingsTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="p-2 rounded-full bg-neutral-900 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Clean Tab Switcher inside Settings */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-neutral-950 border border-neutral-800/80">
              <button
                type="button"
                onClick={() => setSettingsTab('geral')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  settingsTab === 'geral'
                    ? 'bg-neutral-800 text-white shadow'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
                <span>Geral, Voz & Câmera</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsTab('conta')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  settingsTab === 'conta'
                    ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 shadow'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Conta & Login</span>
              </button>
            </div>

            {settingsTab === 'geral' && (
              <div className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5 font-semibold">
                    Prazo da Meta (para avaliação de evolução)
                  </label>
                  <select
                    value={prefs.timeGoalIndex}
                    onChange={(e) =>
                      setPrefs({
                        ...prefs,
                        timeGoalIndex: Number(e.target.value),
                        goalStartedAt: new Date().toISOString(),
                      })
                    }
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white"
                  >
                    {t.q1Options.map((opt, idx) => (
                      <option key={opt.id} value={idx}>
                        {opt.animal} {opt.label} — {opt.phrase}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5 font-semibold">
                      {t.learnLabel}
                    </label>
                    <select
                      value={prefs.targetLanguage}
                      onChange={(e) =>
                        setPrefs({ ...prefs, targetLanguage: e.target.value as Language })
                      }
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white text-xs sm:text-sm"
                    >
                      {LANGUAGE_OPTIONS.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.flag} {l.nativeName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5 font-semibold">
                      {t.explainLabel}
                    </label>
                    <select
                      value={prefs.explanationLanguage}
                      onChange={(e) =>
                        setPrefs({
                          ...prefs,
                          explanationLanguage: e.target.value as Language,
                        })
                      }
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white text-xs sm:text-sm"
                    >
                      {LANGUAGE_OPTIONS.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.flag} {l.nativeName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Idioma Ilimitado Personalizado + Estilo de Fala (Gírias / Natural / Formal) */}
                <div className="pt-2 border-t border-neutral-800/80 space-y-3">
                  <div>
                    <label className="block text-xs text-neutral-300 mb-1.5 font-semibold flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-sky-400" />
                      <span>Outro idioma qualquer do mundo (opcional · sem limites)</span>
                    </label>
                    <input
                      type="text"
                      value={prefs.customTargetLanguage}
                      onChange={(e) =>
                        setPrefs({ ...prefs, customTargetLanguage: e.target.value })
                      }
                      list="tonics-world-langs"
                      placeholder="Ex: Grego, Turco, Finlandês, Latim... (vazio usa o seletor acima)"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white text-xs sm:text-sm focus:outline-none focus:border-sky-400"
                    />
                    <datalist id="tonics-world-langs">
                      {WORLD_LANGUAGES_EXTRA.map((w) => (
                        <option key={w.name} value={w.name} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-300 mb-1.5 font-semibold">
                      Como você quer que o Tonics fale com você? (Jeito / Gírias)
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {SPEECH_STYLE_OPTIONS.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setPrefs({ ...prefs, speechStyle: st.id })}
                          className={`p-2.5 rounded-xl border text-left transition ${
                            prefs.speechStyle === st.id
                              ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                              : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                          }`}
                        >
                          <div className="text-xs font-bold">{st.label}</div>
                          <div className="text-[10px] opacity-80 mt-0.5 leading-snug">
                            {st.shortDesc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5 font-semibold">
                    {t.personalityLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPrefs({ ...prefs, personality: 'normal' });
                        setMood('happy');
                      }}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold ${
                        prefs.personality === 'normal'
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      {t.normalTitle}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPrefs({ ...prefs, personality: 'durona' });
                        setMood('angry');
                      }}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold ${
                        prefs.personality === 'durona'
                          ? 'bg-orange-500/20 border-orange-500 text-orange-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      {t.duronaTitle}
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-emerald-200">
                      Voz Única Natural do Chat ao Vivo (Tela Inicial &amp; Toques)
                    </div>
                    <p className="text-[11px] text-neutral-300">
                      Mantém a mesma voz humana natural do Gemini Live no começo do app e nas reações ao toque.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPrefs((p) => ({
                        ...p,
                        syncLiveVoice: !p.syncLiveVoice,
                        ...(!p.syncLiveVoice
                          ? { liveVoiceName: p.voiceName, liveVoiceGender: p.voiceGender }
                          : {}),
                      }))
                    }
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border transition shrink-0 ${
                      prefs.syncLiveVoice
                        ? 'bg-emerald-400 text-black border-emerald-300'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                    }`}
                  >
                    {prefs.syncLiveVoice ? 'Sincronizada' : 'Separadas'}
                  </button>
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5 font-semibold">
                    {prefs.syncLiveVoice
                      ? 'Voz Natural Unificada (Tela Inicial + Toques + Chat ao Vivo)'
                      : 'Voz Inicial & Módulos (Quiz, Lições, Chat & Tela Inicial)'}
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={prefs.voiceName}
                      onChange={(e) => {
                        const found = voices.find((v) => v.id === e.target.value);
                        if (found) selectVoice(found);
                      }}
                      className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white"
                    >
                      {voices.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.gender === 'M' ? 'Masculina' : 'Feminina'})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        playTtsLine(prefs.voiceName, prefs.targetLanguage)
                      }
                      className="px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-emerald-400 text-xs font-bold flex items-center gap-1"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{t.listenSample}</span>
                    </button>
                  </div>
                </div>

                {!prefs.syncLiveVoice && (
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5 font-semibold">
                      Voz Exclusiva do Chat de Voz ao Vivo
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={prefs.liveVoiceName}
                        onChange={(e) => {
                          const found = voices.find((v) => v.id === e.target.value);
                          if (found) selectLiveVoice(found);
                        }}
                        className="flex-1 bg-neutral-950 border border-emerald-500/40 rounded-xl px-3.5 py-2.5 text-white"
                      >
                        {voices.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} ({v.gender === 'M' ? 'Masculina' : 'Feminina'})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          playTtsLine(
                            prefs.liveVoiceName,
                            prefs.targetLanguage,
                            undefined,
                            `live_${prefs.liveVoiceName}`
                          )
                        }
                        className="px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Ouvir</span>
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5 font-semibold">
                    Tamanho das letras no Chat de Voz ao Vivo
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(
                      [
                        { id: 'normal', label: 'Normal (A)' },
                        { id: 'grande', label: 'Grande (A+)' },
                        { id: 'extra', label: 'Extra (A++)' },
                        { id: 'gigante', label: 'Gigante (A+++)' },
                      ] as const
                    ).map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, liveTextSize: sz.id }))}
                        className={`py-2 px-2 rounded-xl border text-xs font-bold transition ${
                          prefs.liveTextSize === sz.id
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Secret Background Camera (Front & Back) Opt-In */}
                <div className="pt-2 border-t border-neutral-800/80 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-neutral-200">
                        Câmera discreta (Frente e Verso)
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        Se você ativar, fica ligada em segundo plano sem mostrar na tela para a Tonics ver suas expressões e o ambiente.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPrefs((p) => ({
                          ...p,
                          secretCameraEnabled: !p.secretCameraEnabled,
                        }))
                      }
                      className={`px-3.5 py-2 rounded-full text-xs font-bold border transition shrink-0 flex items-center gap-1.5 ${
                        prefs.secretCameraEnabled
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      {prefs.secretCameraEnabled ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ligada</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Desligada</span>
                        </>
                      )}
                    </button>
                  </div>

                  {prefs.secretCameraEnabled && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPrefs({ ...prefs, cameraFacing: 'user' })}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                          prefs.cameraFacing === 'user'
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                        }`}
                      >
                        Câmera Frontal (Frente)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrefs({ ...prefs, cameraFacing: 'environment' })}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                          prefs.cameraFacing === 'environment'
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                        }`}
                      >
                        Câmera Traseira (Verso)
                      </button>
                    </div>
                  )}
                </div>

                {/* Real-time Location Permission Opt-In */}
                <div className="pt-2 border-t border-neutral-800/80 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-neutral-200">
                        Localização em tempo real
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        Permite que a Tonics saiba sua região, hora exata e busque clima ou dicas locais na web ao vivo.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPrefs((p) => {
                          const next = !p.locationEnabled;
                          if (next) requestLocation();
                          return { ...p, locationEnabled: next };
                        });
                      }}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold border transition shrink-0 flex items-center gap-1.5 ${
                        prefs.locationEnabled && userLocation
                          ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>
                        {prefs.locationEnabled
                          ? locationStatus === 'requesting'
                            ? 'Pedindo...'
                            : userLocation
                              ? 'Ativa'
                              : 'Erro'
                          : 'Ativar'}
                      </span>
                    </button>
                  </div>
                  {locationError && prefs.locationEnabled && (
                    <p className="text-[11px] text-amber-300">{locationError}</p>
                  )}
                </div>

                {/* Velocidade da Voz, Sensibilidade do Microfone, Foco & Quiz Auto */}
                <div className="pt-2 border-t border-neutral-800/80 space-y-3.5">
                  <div className="text-xs font-bold text-neutral-200 flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Voz, Microfone e Quiz Inteligente</span>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5 font-semibold">
                      Velocidade da voz
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'normal' as const, label: 'Natural 1.0x' },
                        { id: 'agile' as const, label: 'Ágil 1.05x' },
                        { id: 'turbo' as const, label: 'Turbo 1.14x' },
                      ].map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => setPrefs({ ...prefs, voiceSpeed: sp.id })}
                          className={`py-2 px-2 rounded-xl border text-xs font-bold transition ${
                            prefs.voiceSpeed === sp.id
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                              : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                          }`}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5 font-semibold">
                      Sensibilidade do microfone (Voz ao Vivo)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'low' as const, label: 'Anti-barulho' },
                        { id: 'normal' as const, label: 'Equilibrada' },
                        { id: 'high' as const, label: 'Alta' },
                      ].map((ms) => (
                        <button
                          key={ms.id}
                          type="button"
                          onClick={() => setPrefs({ ...prefs, micSensitivity: ms.id })}
                          className={`py-2 px-2 rounded-xl border text-xs font-bold transition ${
                            prefs.micSensitivity === ms.id
                              ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                              : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                          }`}
                        >
                          {ms.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-neutral-200">
                        Modo Foco Total e Anti-Ruído
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        Filtra barulhos de fundo e foca só na sua voz.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, focusMode: !p.focusMode }))}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold border transition shrink-0 ${
                        prefs.focusMode
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      {prefs.focusMode ? 'Ativo' : 'Livre'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-neutral-200">
                        Quiz: gerar próxima automaticamente
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        Após responder, gera um novo desafio sem precisar clicar.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, quizAutoNext: !p.quizAutoNext }))}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold border transition shrink-0 ${
                        prefs.quizAutoNext
                          ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      {prefs.quizAutoNext ? 'Ligado' : 'Manual'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-neutral-200 flex items-center gap-1.5">
                        <Hand className="w-3.5 h-3.5 text-amber-400" />
                        <span>Sensor de Toque &amp; Defesa na Tela e no Avatar</span>
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        Sente toques na tela e reage na hora se você tocar forte ou bater nele.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPrefs((p) => ({
                          ...p,
                          touchSensorEnabled: !p.touchSensorEnabled,
                        }))
                      }
                      className={`px-3.5 py-2 rounded-full text-xs font-bold border transition shrink-0 ${
                        prefs.touchSensorEnabled
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      {prefs.touchSensorEnabled ? 'Ativo' : 'Desligado'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Redesigned Account & Login Page inside Settings */}
            {settingsTab === 'conta' && (
              <div className="space-y-4">
                {/* Profile Summary Card */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-neutral-950 via-neutral-900 to-emerald-950/35 border border-neutral-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-400/20 border border-emerald-400/50 text-emerald-300 font-black text-lg flex items-center justify-center shrink-0">
                      {activeConnectedUser
                        ? activeConnectedUser.name.slice(0, 1).toUpperCase()
                        : <UserCheck className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-white truncate">
                        {activeConnectedUser ? activeConnectedUser.name : 'Visitante Tonics'}
                      </div>
                      <div className="text-[11px] text-neutral-400 truncate">
                        {activeConnectedUser
                          ? activeConnectedUser.email
                          : 'Escolha um método abaixo para conectar sua conta'}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                      activeConnectedUser
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {activeConnectedUser ? 'Conectado' : 'Offline'}
                  </span>
                </div>

                {/* Connected Providers Quick Status */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    {
                      id: 'google' as const,
                      label: 'Google',
                      badge: 'G',
                      user: prefs.googleUser,
                    },
                    {
                      id: 'apple' as const,
                      label: 'Apple ID',
                      badge: '',
                      user: prefs.appleUser,
                    },
                    {
                      id: 'email' as const,
                      label: 'E-mail',
                      badge: <Mail className="w-3.5 h-3.5" />,
                      user: prefs.emailUser,
                    },
                  ].map((prov) => {
                    const selected = loginProvider === prov.id;
                    return (
                      <div
                        key={prov.id}
                        className={`p-3 rounded-2xl border flex flex-col justify-between gap-2 transition ${
                          selected
                            ? 'bg-emerald-500/10 border-emerald-400'
                            : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setLoginProvider(prov.id);
                            if (prov.user) {
                              setLoginNameInput(prov.user.name);
                              setLoginEmailInput(prov.user.email);
                            }
                          }}
                          className="flex flex-col items-center gap-1.5 text-center"
                        >
                          <div className="w-8 h-8 rounded-full bg-white text-black font-black text-xs flex items-center justify-center">
                            {prov.badge}
                          </div>
                          <div className="text-xs font-bold text-white">{prov.label}</div>
                          <div className="text-[10px] text-neutral-400 truncate max-w-full">
                            {prov.user ? prov.user.email : 'Não conectado'}
                          </div>
                        </button>
                        {prov.user && (
                          <button
                            type="button"
                            onClick={() =>
                              setPrefs((p) => ({
                                ...p,
                                ...(prov.id === 'google' ? { googleUser: null } : {}),
                                ...(prov.id === 'apple' ? { appleUser: null } : {}),
                                ...(prov.id === 'email' ? { emailUser: null } : {}),
                              }))
                            }
                            className="w-full py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 text-[10px] font-bold"
                          >
                            Desconectar
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Inline Clean Login & Objective Form */}
                <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                      <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                      <span>
                        Entrar ou Atualizar via{' '}
                        {loginProvider === 'google' ? 'Google' : loginProvider === 'apple' ? 'Apple ID' : 'E-mail'}
                      </span>
                    </span>
                    {accountSavedNotice && (
                      <span className="text-[11px] font-bold text-emerald-400">
                        Salvo com sucesso!
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-neutral-400 mb-1 font-semibold">
                        Seu nome
                      </label>
                      <input
                        type="text"
                        value={loginNameInput}
                        onChange={(e) => setLoginNameInput(e.target.value)}
                        placeholder="Ex: Lucas"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-neutral-400 mb-1 font-semibold">
                        E-mail da conta
                      </label>
                      <input
                        type="email"
                        value={loginEmailInput}
                        onChange={(e) => setLoginEmailInput(e.target.value)}
                        placeholder="seuemail@exemplo.com"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-emerald-300 mb-1 font-semibold">
                      O que você quer que o Tonics faça por você?
                    </label>
                    <textarea
                      rows={2}
                      value={goalInput}
                      onChange={(e) => setGoalInput(e.target.value)}
                      placeholder="Descreva seu objetivo principal aqui..."
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400 resize-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSaveLoginAndGoal(true)}
                    className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-extrabold text-xs transition"
                  >
                    Salvar Conta e Objetivo Agora
                  </button>
                </div>

                {/* Security Shield Note */}
                <div className="p-3 rounded-2xl bg-emerald-950/25 border border-emerald-500/25 flex items-start gap-2.5 text-[11px] text-emerald-200/85">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    Segurança máxima ativa: chaves e credenciais protegidas exclusivamente no servidor proxy privado.
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-full py-3.5 rounded-full bg-white text-black font-bold text-sm hover:bg-neutral-200 transition"
              >
                {t.saveChanges}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSettings(false);
                  setScreen('welcome');
                }}
                className="w-full py-2.5 rounded-full bg-neutral-950 border border-neutral-800 text-neutral-300 hover:text-white font-semibold text-xs transition flex items-center justify-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Voltar à Tela Inicial</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <OrionMemoryPanel
        isOpen={showMemoryPanel}
        onClose={() => setShowMemoryPanel(false)}
        onMemoriesChanged={setMemories}
      />
      {AppMenuModal}
      {LoginGoalModal}
      <TonicsGuideModal
        isOpen={showGuideModal}
        onClose={() => setShowGuideModal(false)}
        currentScreen={screen}
        targetLanguage={prefs.targetLanguage}
        explanationLanguage={prefs.explanationLanguage}
        personality={prefs.personality}
        voiceName={prefs.voiceName}
        gender={prefs.voiceGender}
        soundEnabled={prefs.soundEnabled}
        onNavigate={handleGuideNavigate}
        onRecordGuideUse={(q) =>
          setBible(
            recordActionAsTask(
              'guia',
              `Tonics você não lembra mais eu te falo: "${q.slice(0, 80)}"`
            )
          )
        }
      />
      <HiddenThingsModal
        isOpen={showHiddenThingsModal}
        onClose={() => setShowHiddenThingsModal(false)}
        completedIds={testedHiddenIds}
        onTriggerAbility={handleTriggerHiddenAbility}
      />
      <UniversalDictionaryModal
        isOpen={showDictionaryModal}
        onClose={() => setShowDictionaryModal(false)}
        targetLanguage={prefs.targetLanguage}
        explanationLanguage={prefs.explanationLanguage}
        customTargetLanguage={prefs.customTargetLanguage}
        personality={prefs.personality}
        voiceName={prefs.voiceName}
        gender={prefs.voiceGender}
        soundEnabled={prefs.soundEnabled}
        onMemoriesUpdated={setMemories}
        onRecordDictionaryUse={(searchedWord, langLabel) =>
          setBible(
            recordActionAsTask(
              'licao',
              `Dicionário (${langLabel}): "${searchedWord.slice(0, 60)}"`
            )
          )
        }
      />
      <AvatarCustomizerModal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        value={avatarCustomization}
        onChange={handleUpdateAvatarCustomization}
        gender={prefs.voiceGender}
        personality={prefs.personality}
      />
    </div>
  );
}
