import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Target,
  Sparkles,
  CheckCircle2,
  Square,
  CheckSquare,
  Plus,
  Trash2,
  RefreshCw,
  Volume2,
  Mic,
  MicOff,
  Send,
  Compass,
  BookOpen,
  TrendingUp,
} from 'lucide-react';
import { CharacterStage, CharacterMood, CharacterPose } from './CharacterStage';
import { Language, Personality } from '../data/i18n';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { speakWithGeminiHumanVoice } from '../utils/geminiTts';
import { sfx } from '../utils/soundEffects';

export interface DreamTaskItem {
  id: string;
  title: string;
  xpLevel: string;
  whyItMatters: string;
  done: boolean;
}

export interface DreamDailyAnalysis {
  date: string;
  todayAngle: string;
  honestCheckIn: string;
  readinessPercent: number;
  missingDiagnostics: string[];
  dailyTasks: DreamTaskItem[];
  knowledgeLesson: string;
}

export interface TonyDreamGoal {
  id: string;
  title: string;
  context: string;
  knowledgeLevel: string;
  createdAt: string;
  completedTasksTotal: number;
  previousAngles: string[];
  analyses: DreamDailyAnalysis[];
}

interface TonyDreamsViewProps {
  targetLanguage: Language;
  explanationLanguage: Language;
  personality: Personality;
  gender: 'M' | 'F';
  voiceName: string;
  soundEnabled: boolean;
  onBack: () => void;
  onTaskProgress: (detail: string, isCorrect: boolean) => void;
  onOpenVoiceCall: () => void;
  onOpenGuide: () => void;
}

const DREAMS_STORAGE_KEY = 'tonics_dreams_goals_v1';

const KNOWLEDGE_LEVELS = [
  'Essencial',
  'Avançado',
  'Especialista',
  'Sem Limites',
];

const DREAM_SUGGESTIONS = [
  'Falar inglês e outros idiomas com fluência nativa',
  'Construir liberdade financeira e meu próprio negócio',
  'Dominar programação, IA e tecnologia sem limites',
  'Transformar saúde, físico e disciplina diária',
  'Passar em prova, concurso ou carreira internacional',
];

const DREAM_TAP_WORDS = [
  '🎯 Foco total!',
  '🚀 Vai conquistar!',
  '💎 Sem limites!',
  '🔥 Execução hoje!',
  '🧠 Mente afiada!',
  '🏆 Rumo ao topo!',
  '⚡ Ação imediata!',
  '🌟 Novo ângulo!',
  '📈 Evolução real!',
  '🗝️ Chave mestra!',
];

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadSavedDreams(): TonyDreamGoal[] {
  try {
    const raw = localStorage.getItem(DREAMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

function saveDreams(list: TonyDreamGoal[]): void {
  try {
    localStorage.setItem(DREAMS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

export const TonyDreamsView: React.FC<TonyDreamsViewProps> = ({
  targetLanguage,
  explanationLanguage,
  personality,
  gender,
  voiceName,
  soundEnabled,
  onBack,
  onTaskProgress,
  onOpenVoiceCall,
  onOpenGuide,
}) => {
  const [dreams, setDreams] = useState<TonyDreamGoal[]>(() => loadSavedDreams());
  const [selectedDreamId, setSelectedDreamId] = useState<string>(
    () => loadSavedDreams()[0]?.id || ''
  );

  const [newDreamTitle, setNewDreamTitle] = useState('');
  const [newDreamContext, setNewDreamContext] = useState('');
  const [knowledgeLevel, setKnowledgeLevel] = useState<string>('Sem Limites');
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  // Unlimited Knowledge Ask-Anything inside Dreams
  const [askInput, setAskInput] = useState('');
  const [askAnswer, setAskAnswer] = useState<string | null>(null);
  const [askLoading, setAskLoading] = useState(false);

  const [mood, setMood] = useState<CharacterMood>('happy');
  const [pose, setPose] = useState<CharacterPose>('idle');
  const [cue, setCue] = useState<string | null>(null);
  const [tapIdx, setTapIdx] = useState(0);

  useEffect(() => {
    saveDreams(dreams);
  }, [dreams]);

  const activeDream = dreams.find((d) => d.id === selectedDreamId) || dreams[0] || null;
  const todayIso = getTodayIso();
  const latestAnalysis = activeDream?.analyses[activeDream.analyses.length - 1] || null;
  const hasTodayAnalysis = Boolean(latestAnalysis && latestAnalysis.date === todayIso);

  const speakLine = useCallback(
    (text: string) => {
      if (!soundEnabled || !text.trim()) return;
      void speakWithGeminiHumanVoice({
        text,
        voiceName,
        language: explanationLanguage,
        personality,
        gender,
        playbackRate: 1.06,
        soundEnabled,
      });
    },
    [soundEnabled, voiceName, explanationLanguage, personality, gender]
  );

  const triggerDailyAnalysis = async (dream: TonyDreamGoal, forceNewToday = false) => {
    setLoadingAnalysis(true);
    setAnalysisError('');
    setMood('thinking');
    setCue('Analisando seu sonho...');
    try {
      const resp = await fetch('/api/tony-dreams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dreamTitle: dream.title,
          dreamContext: dream.context,
          knowledgeLevel: dream.knowledgeLevel || knowledgeLevel,
          previousAngles: dream.previousAngles || [],
          completedTasksCount: dream.completedTasksTotal || 0,
          explanationLanguage,
          personality,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Não foi possível gerar a análise hoje.');

      const mappedTasks: DreamTaskItem[] = (Array.isArray(data.dailyTasks) ? data.dailyTasks : []).map(
        (item: any, idx: number) => ({
          id: `dt_${Date.now().toString(36)}_${idx}`,
          title: String(item.title || `Passo prático ${idx + 1}`),
          xpLevel: String(item.xpLevel || 'Nível Avançado'),
          whyItMatters: String(item.whyItMatters || ''),
          done: false,
        })
      );

      const newAnalysis: DreamDailyAnalysis = {
        date: todayIso,
        todayAngle: String(data.todayAngle || 'Plano Estratégico de Hoje'),
        honestCheckIn: String(data.honestCheckIn || ''),
        readinessPercent: Math.min(99, Math.max(5, Number(data.readinessPercent) || 35)),
        missingDiagnostics: Array.isArray(data.missingDiagnostics) ? data.missingDiagnostics : [],
        dailyTasks: mappedTasks,
        knowledgeLesson: String(data.knowledgeLesson || ''),
      };

      setDreams((prev) =>
        prev.map((item) => {
          if (item.id !== dream.id) return item;
          const filteredAnalyses = forceNewToday
            ? item.analyses.filter((a) => a.date !== todayIso)
            : item.analyses;
          return {
            ...item,
            previousAngles: [...item.previousAngles, newAnalysis.todayAngle].slice(-20),
            analyses: [...filteredAnalyses, newAnalysis].slice(-14),
          };
        })
      );

      sfx.magic();
      setMood('celebrate');
      setPose('celebrate');
      setCue('Análise de hoje pronta!');
      onTaskProgress(`Análise de Sonho (${dream.title}): ${newAnalysis.todayAngle}`, true);
      speakLine(`${newAnalysis.todayAngle}. ${newAnalysis.honestCheckIn}`);
    } catch (err: any) {
      setAnalysisError(err?.message || 'Erro ao gerar análise diária.');
      setMood('empathy');
    } finally {
      setLoadingAnalysis(false);
    }
  };

  // Auto-generate a fresh different analysis whenever a new day arrives for the active dream
  useEffect(() => {
    if (activeDream && !hasTodayAnalysis && !loadingAnalysis) {
      void triggerDailyAnalysis(activeDream, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDream?.id, hasTodayAnalysis]);

  const handleCreateDream = async () => {
    const cleanTitle = newDreamTitle.trim();
    if (!cleanTitle) return;
    sfx.magic();

    const created: TonyDreamGoal = {
      id: `dream_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      context: newDreamContext.trim(),
      knowledgeLevel,
      createdAt: todayIso,
      completedTasksTotal: 0,
      previousAngles: [],
      analyses: [],
    };

    setDreams((prev) => [created, ...prev]);
    setSelectedDreamId(created.id);
    setNewDreamTitle('');
    setNewDreamContext('');
    await triggerDailyAnalysis(created, false);
  };

  const handleToggleDreamTask = (dreamId: string, analysisIdx: number, taskId: string) => {
    let toggledTitle = '';
    let becomesDone = false;

    setDreams((prev) =>
      prev.map((d) => {
        if (d.id !== dreamId) return d;
        const nextAnalyses = d.analyses.map((an, idx) => {
          if (idx !== analysisIdx) return an;
          return {
            ...an,
            dailyTasks: an.dailyTasks.map((tk) => {
              if (tk.id !== taskId) return tk;
              becomesDone = !tk.done;
              toggledTitle = tk.title;
              return { ...tk, done: becomesDone };
            }),
          };
        });
        return {
          ...d,
          completedTasksTotal: Math.max(
            0,
            d.completedTasksTotal + (becomesDone ? 1 : -1)
          ),
          analyses: nextAnalyses,
        };
      })
    );

    if (becomesDone && toggledTitle) {
      sfx.correct();
      setMood('celebrate');
      setPose('celebrate');
      setCue('Passo conquistado!');
      onTaskProgress(`Conquista diária: ${toggledTitle}`, true);
    } else {
      sfx.click();
    }
  };

  const handleDeleteDream = (dreamId: string) => {
    sfx.nav();
    setDreams((prev) => {
      const next = prev.filter((d) => d.id !== dreamId);
      if (selectedDreamId === dreamId) {
        setSelectedDreamId(next[0]?.id || '');
      }
      return next;
    });
  };

  const handleAskUnlimited = async (rawQuestion?: string) => {
    const clean = (rawQuestion ?? askInput).trim();
    if (!clean || askLoading) return;
    if (!rawQuestion) setAskInput('');
    setAskLoading(true);
    setMood('thinking');

    try {
      const dreamContextBlock = activeDream
        ? `[Módulo Tarefas Tony — Sonhos, Objetivos & Conquistas | Sonho Ativo: "${activeDream.title}" | Nível de conhecimento solicitado: ${activeDream.knowledgeLevel}]`
        : '[Módulo Tarefas Tony — Sonhos, Objetivos & Conquistas | Conhecimento Ilimitado]';
      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `${dreamContextBlock}\nPergunta ou dúvida do usuário (responda com profundidade sem limites de conhecimento; se ele perguntar onde fica algo no app, indique exatamente o caminho): ${clean}`,
          history: [],
          targetLanguage,
          explanationLanguage,
          personality,
          level: 'avancado',
          currentScreen: 'tony_dreams',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Erro ao responder');
      const reply = String(data.reply || 'Aqui está a resposta completa.');
      setAskAnswer(reply);
      setMood('happy');
      speakLine(reply);
      onTaskProgress(`Dúvida ilimitada sobre sonho: ${clean.slice(0, 60)}`, true);
    } catch (err: any) {
      setAskAnswer(`Não foi possível responder agora: ${err?.message || 'tente novamente.'}`);
    } finally {
      setAskLoading(false);
    }
  };

  const dreamVoiceInput = useVoiceInput({
    language: explanationLanguage,
    onFinalTranscript: (spoken) => {
      setNewDreamTitle(spoken);
    },
  });

  const askVoiceInput = useVoiceInput({
    language: explanationLanguage,
    onFinalTranscript: (spoken) => {
      setAskInput(spoken);
      void handleAskUnlimited(spoken);
    },
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          data-sfx="nav"
          onClick={() => {
            sfx.nav();
            onBack();
          }}
          className="min-h-[40px] px-3.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-200 hover:text-white flex items-center gap-1.5 text-xs font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-sfx="nav"
            onClick={() => {
              sfx.nav();
              onOpenGuide();
            }}
            className="min-h-[40px] px-3.5 rounded-full bg-neutral-900 border border-neutral-800 hover:border-sky-400 text-sky-300 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Compass className="w-4 h-4" />
            <span>Onde Fica no App?</span>
          </button>
          <button
            type="button"
            data-sfx="voice"
            onClick={() => {
              sfx.voice();
              onOpenVoiceCall();
            }}
            className="min-h-[40px] px-3.5 rounded-full bg-emerald-500 text-black hover:bg-emerald-400 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Mic className="w-4 h-4" />
            <span>Falar ao Vivo</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Companion + New Dream Creation + Saved Dreams List */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-4">
              <CharacterStage
                gender={gender}
                personality={personality}
                mood={mood}
                pose={pose}
                reactionCue={cue}
                size="sm"
                onTap={() => {
                  sfx.pop();
                  const nextIdx = (tapIdx + 1) % DREAM_TAP_WORDS.length;
                  setTapIdx(nextIdx);
                  const w = DREAM_TAP_WORDS[nextIdx];
                  setCue(w);
                  setMood('celebrate');
                  setPose('wave_arm');
                  speakLine(w);
                }}
              />
              <div className="min-w-0 space-y-1">
                <h1 className="text-xl font-extrabold font-display text-white">
                  Tarefas Tony: Sonhos & Conquistas
                </h1>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Defina qualquer objetivo de vida. Todo dia o Tony cria uma análise diferente do que falta até você conquistar, em níveis sem limites.
                </p>
              </div>
            </div>

            <div className="border-t border-neutral-800 pt-4 space-y-3">
              <label className="block text-xs font-bold text-neutral-300">
                Qual sonho ou objetivo você quer conquistar?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newDreamTitle}
                  onChange={(e) => setNewDreamTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleCreateDream();
                  }}
                  placeholder="Ex: Falar inglês fluente, abrir negócio, ficar milionário..."
                  className="flex-1 bg-neutral-950 border border-neutral-800 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                />
                <button
                  type="button"
                  onClick={() => dreamVoiceInput.toggleListening()}
                  className={`px-3 rounded-2xl border flex items-center justify-center ${
                    dreamVoiceInput.isListening
                      ? 'bg-red-600 border-red-400 text-white'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:text-white'
                  }`}
                  title="Ditar seu sonho por voz"
                >
                  {dreamVoiceInput.isListening ? (
                    <Mic className="w-4 h-4" />
                  ) : (
                    <MicOff className="w-4 h-4" />
                  )}
                </button>
              </div>

              <textarea
                rows={2}
                value={newDreamContext}
                onChange={(e) => setNewDreamContext(e.target.value)}
                placeholder="Onde você está hoje e o que acha que falta? (opcional)"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-400 resize-none"
              />

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-neutral-400">
                  Profundidade do Conhecimento:
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {KNOWLEDGE_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setKnowledgeLevel(lvl);
                      }}
                      className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition ${
                        knowledgeLevel === lvl
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                data-sfx="magic"
                disabled={!newDreamTitle.trim() || loadingAnalysis}
                onClick={() => void handleCreateDream()}
                className="w-full py-3 rounded-2xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                <Plus className="w-4 h-4" />
                <span>Criar Plano do Sonho & Analisar Hoje</span>
              </button>

              {dreams.length === 0 && (
                <div className="pt-2 space-y-1.5">
                  <div className="text-[11px] text-neutral-500">Ideias rápidas para começar:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {DREAM_SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setNewDreamTitle(s)}
                        className="text-left text-[11px] px-2.5 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-emerald-400 text-neutral-300"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Saved Dreams Selector */}
          {dreams.length > 0 && (
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
                <span>Seus Sonhos & Metas</span>
                <span className="text-neutral-500 tabular-nums">{dreams.length} ativo(s)</span>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {dreams.map((d) => {
                  const isSelected = activeDream?.id === d.id;
                  return (
                    <div
                      key={d.id}
                      className={`p-3 rounded-2xl border flex items-center justify-between gap-2 transition ${
                        isSelected
                          ? 'bg-emerald-950/35 border-emerald-400/70'
                          : 'bg-neutral-950/70 border-neutral-800 hover:border-neutral-600'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setSelectedDreamId(d.id);
                        }}
                        className="flex-1 text-left min-w-0"
                      >
                        <div className="text-xs font-bold text-white truncate">{d.title}</div>
                        <div className="text-[11px] text-neutral-400 flex items-center gap-1.5 tabular-nums mt-0.5">
                          <span>Nível {d.knowledgeLevel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{d.completedTasksTotal} tarefa(s) cumprida(s)</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDream(d.id)}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400 transition"
                        title="Remover meta"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Daily Different Analysis + Missing Gaps + Tasks + Unlimited Q&A */}
        <div className="lg:col-span-7 space-y-5">
          {!activeDream ? (
            <div className="bg-neutral-900/75 border border-neutral-800 rounded-3xl p-8 text-center space-y-3">
              <Target className="w-10 h-10 text-emerald-400 mx-auto" />
              <h2 className="text-lg font-bold font-display text-white">
                Cadastre seu primeiro sonho ao lado
              </h2>
              <p className="text-xs text-neutral-400 max-w-md mx-auto leading-relaxed">
                O Tonics vai analisar o que falta até a sua conquista, montar tarefas práticas diárias e trazer uma visão 100% diferente todos os dias com conhecimento sem limites.
              </p>
            </div>
          ) : (
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-800 pb-4">
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-neutral-400 flex items-center gap-2 tabular-nums">
                    <span>Meta selecionada</span>
                    <span aria-hidden="true">·</span>
                    <span>Hoje: {todayIso}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeDream.previousAngles.length} análise(s) gerada(s)</span>
                  </div>
                  <h2 className="text-xl font-extrabold font-display text-white">
                    {activeDream.title}
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={loadingAnalysis}
                  onClick={() => void triggerDailyAnalysis(activeDream, true)}
                  className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-xs font-bold text-white flex items-center gap-1.5 transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingAnalysis ? 'animate-spin' : ''}`} />
                  <span>Gerar Nova Análise Diferente</span>
                </button>
              </div>

              {analysisError && (
                <div className="p-3 rounded-2xl bg-red-950/50 border border-red-500/40 text-xs text-red-200">
                  {analysisError}
                </div>
              )}

              {loadingAnalysis && !latestAnalysis ? (
                <div className="py-10 text-center space-y-2 text-xs text-neutral-400">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-400" />
                  <p>Montando análise inédita de hoje e diagnóstico completo do que falta...</p>
                </div>
              ) : latestAnalysis ? (
                <div className="space-y-5">
                  {/* Angle & Readiness */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                        <TrendingUp className="w-4 h-4 shrink-0" />
                        <span>Ângulo de Hoje: {latestAnalysis.todayAngle}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakLine(
                            `${latestAnalysis.todayAngle}. ${latestAnalysis.honestCheckIn}`
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-neutral-800 text-neutral-200 hover:text-white text-[11px] font-semibold flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Ouvir</span>
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">
                      {latestAnalysis.honestCheckIn}
                    </p>
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[11px] text-neutral-400 tabular-nums">
                        <span>Preparo estimado até conquistar</span>
                        <span className="font-bold text-emerald-300">
                          {latestAnalysis.readinessPercent}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-neutral-950 overflow-hidden border border-neutral-800">
                        <div
                          className="h-full bg-emerald-400 transition-all duration-500"
                          style={{ width: `${latestAnalysis.readinessPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Missing diagnostics */}
                  <div className="border-t border-neutral-800 pt-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      O Que Falta Até o Objetivo Ser Cumprido
                    </h3>
                    <ul className="space-y-2">
                      {latestAnalysis.missingDiagnostics.map((gap, i) => (
                        <li
                          key={i}
                          className="text-xs text-neutral-200 bg-neutral-950/75 border border-neutral-800 rounded-xl px-3.5 py-2.5 leading-relaxed"
                        >
                          {gap}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Concrete Daily Tasks */}
                  <div className="border-t border-neutral-800 pt-4 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                      Tarefas Práticas do Dia (Marque Quando Cumprir)
                    </h3>
                    <div className="space-y-2">
                      {latestAnalysis.dailyTasks.map((task) => {
                        const analysisIdx = activeDream.analyses.length - 1;
                        return (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() =>
                              handleToggleDreamTask(activeDream.id, analysisIdx, task.id)
                            }
                            className={`w-full text-left p-3.5 rounded-2xl border flex items-start gap-3 transition ${
                              task.done
                                ? 'bg-emerald-950/30 border-emerald-500/45 text-emerald-100'
                                : 'bg-neutral-950/75 border-neutral-800 hover:border-neutral-600 text-neutral-100'
                            }`}
                          >
                            <span className="mt-0.5 text-emerald-400 shrink-0">
                              {task.done ? (
                                <CheckSquare className="w-4 h-4" />
                              ) : (
                                <Square className="w-4 h-4 text-neutral-500" />
                              )}
                            </span>
                            <div className="min-w-0 space-y-1">
                              <div className="text-xs font-bold flex items-center gap-2 flex-wrap">
                                <span className={task.done ? 'line-through opacity-75' : ''}>
                                  {task.title}
                                </span>
                                <span className="text-[11px] font-normal text-neutral-400">
                                  · {task.xpLevel}
                                </span>
                              </div>
                              {task.whyItMatters && (
                                <p className="text-[11px] text-neutral-400 leading-relaxed">
                                  {task.whyItMatters}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Unlimited Knowledge Lesson */}
                  <div className="border-t border-neutral-800 pt-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Conhecimento Sem Limites Para Hoje</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => speakLine(latestAnalysis.knowledgeLesson)}
                        className="text-[11px] text-purple-300 hover:text-purple-200 flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Ouvir aula</span>
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed bg-neutral-950/75 border border-neutral-800 rounded-2xl p-4">
                      {latestAnalysis.knowledgeLesson}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Unlimited Knowledge Q&A + Where-Is-It Box */}
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Pergunte Qualquer Coisa (Níveis Sem Limites de Conhecimento ou Onde Fica)</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={askInput}
                onChange={(e) => setAskInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleAskUnlimited();
                }}
                placeholder="Tire qualquer dúvida sobre seu sonho, finanças, tecnologia, idiomas ou onde fica algo..."
                className="flex-1 bg-neutral-950 border border-neutral-800 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={() => askVoiceInput.toggleListening()}
                className={`px-3 rounded-2xl border flex items-center justify-center ${
                  askVoiceInput.isListening
                    ? 'bg-red-600 border-red-400 text-white'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:text-white'
                }`}
                title="Perguntar falando"
              >
                {askVoiceInput.isListening ? (
                  <Mic className="w-4 h-4" />
                ) : (
                  <MicOff className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                disabled={askLoading || !askInput.trim()}
                onClick={() => void handleAskUnlimited()}
                className="px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs flex items-center gap-1 disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Responder</span>
              </button>
            </div>
            {askLoading && (
              <p className="text-xs text-neutral-400">Buscando resposta profunda sem limites...</p>
            )}
            {askAnswer && (
              <div className="bg-neutral-950/80 border border-neutral-800 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-emerald-300 font-bold">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Resposta do Tonics
                  </span>
                  <button
                    type="button"
                    onClick={() => speakLine(askAnswer)}
                    className="text-neutral-300 hover:text-white flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Ouvir</span>
                  </button>
                </div>
                <p className="text-xs text-neutral-200 leading-relaxed whitespace-pre-wrap">
                  {askAnswer}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
