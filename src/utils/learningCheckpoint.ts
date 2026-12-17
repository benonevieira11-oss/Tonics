import { Language, LANGUAGE_OPTIONS } from '../data/i18n';
import type { ArcadeGameMode } from '../data/arcadeCatalog';

export type CheckpointScreen =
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

export interface LearningCheckpointEntry {
  id: string;
  screen: CheckpointScreen;
  screenLabel: string;
  detail: string;
  targetLanguage: Language;
  explanationLanguage: Language;
  stageId?: string;
  arcadeMode?: ArcadeGameMode;
  arcadeDifficulty?: 'facil' | 'normal' | 'dificil' | 'hard';
  topicHint?: string;
  nextStepHint: string;
  updatedAt: string;
}

export interface LearningCheckpointState {
  current: LearningCheckpointEntry | null;
  history: LearningCheckpointEntry[];
  notes: string;
}

const CHECKPOINT_STORAGE_KEY = 'tonics_onde_parou_v1';

const SCREEN_LABELS: Record<CheckpointScreen, string> = {
  dashboard: 'Painel Principal',
  voice_call: 'Chamada de Voz ao Vivo',
  quiz: 'Quiz Interativo A-D',
  lessons: 'Lições & Aprendizado',
  chat: 'Chat Inteligente & Web',
  progress: 'Pasta de Evolução',
  arcade: 'Central de Jogos do Tonics',
  process_domain: 'Domínio de Processos Orion',
  kids_study: 'Estudo para Crianças (3+)',
  tony_dreams: 'Tarefas Tony: Sonhos & Objetivos',
  supremo: 'Supremo: Olho, Som & 3D',
};

export function getCheckpointScreenLabel(screen: CheckpointScreen): string {
  return SCREEN_LABELS[screen] || 'Aprendizado';
}

export function loadLearningCheckpoint(): LearningCheckpointState {
  try {
    const raw = localStorage.getItem(CHECKPOINT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        current:
          parsed?.current && typeof parsed.current.screen === 'string'
            ? parsed.current
            : null,
        history: Array.isArray(parsed?.history)
          ? parsed.history.slice(-20)
          : [],
        notes: typeof parsed?.notes === 'string' ? parsed.notes : '',
      };
    }
  } catch {
    // ignore malformed checkpoint storage
  }
  return { current: null, history: [], notes: '' };
}

export function saveLearningCheckpoint(input: {
  screen: CheckpointScreen;
  detail: string;
  targetLanguage: Language;
  explanationLanguage: Language;
  stageId?: string;
  arcadeMode?: ArcadeGameMode;
  arcadeDifficulty?: 'facil' | 'normal' | 'dificil' | 'hard';
  topicHint?: string;
  nextStepHint?: string;
}): LearningCheckpointState {
  const prev = loadLearningCheckpoint();
  const cleanDetail = (input.detail || '').trim().slice(0, 180) || getCheckpointScreenLabel(input.screen);
  const nextEntry: LearningCheckpointEntry = {
    id: `chk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    screen: input.screen,
    screenLabel: getCheckpointScreenLabel(input.screen),
    detail: cleanDetail,
    targetLanguage: input.targetLanguage,
    explanationLanguage: input.explanationLanguage,
    stageId: input.stageId || (input.screen === 'lessons' ? prev.current?.stageId : undefined),
    arcadeMode: input.arcadeMode,
    arcadeDifficulty: input.arcadeDifficulty,
    topicHint: input.topicHint?.slice(0, 140),
    nextStepHint:
      input.nextStepHint?.slice(0, 160) ||
      `Retomar ${getCheckpointScreenLabel(input.screen)} e concluir o próximo desafio`,
    updatedAt: new Date().toISOString(),
  };

  // Deduplicate immediate consecutive identical checkpoints while updating timestamp/detail
  const filteredHistory = prev.history.filter(
    (h) => !(h.screen === nextEntry.screen && h.detail === nextEntry.detail)
  );
  const nextState: LearningCheckpointState = {
    ...prev,
    current: nextEntry,
    history: [...filteredHistory, nextEntry].slice(-20),
  };

  try {
    localStorage.setItem(CHECKPOINT_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // ignore quota error
  }
  return nextState;
}

export function saveLearningCheckpointNotes(notes: string): LearningCheckpointState {
  const prev = loadLearningCheckpoint();
  const nextState: LearningCheckpointState = {
    ...prev,
    notes: notes.slice(0, 300),
  };
  try {
    localStorage.setItem(CHECKPOINT_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // ignore
  }
  return nextState;
}

export function formatCheckpointTime(iso?: string): string {
  if (!iso) return 'Agora';
  try {
    const dt = new Date(iso);
    return dt.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recente';
  }
}

export function buildCheckpointBibleSummary(state: LearningCheckpointState): string {
  if (!state.current) {
    return 'PONTO ONDE O USUÁRIO PAROU: Ainda iniciando a jornada hoje.';
  }
  const langMeta = LANGUAGE_OPTIONS.find((l) => l.code === state.current?.targetLanguage);
  const langLabel = langMeta ? langMeta.nativeName : state.current.targetLanguage;
  const recentTrail = state.history
    .slice(-5)
    .reverse()
    .map((h) => `[${h.screenLabel}] ${h.detail}`)
    .join(' -> ');

  return `PONTO EXATO ONDE O USUÁRIO PAROU (NÃO PERCA ISSO):
- Última tela/módulo: ${state.current.screenLabel} (idioma ${langLabel})
- O que estava fazendo: ${state.current.detail}
- Próximo passo do plano: ${state.current.nextStepHint}
- Atualizado em: ${formatCheckpointTime(state.current.updatedAt)}${state.notes ? `\n- Lembrete anotado pelo usuário: ${state.notes}` : ''}
- Trilha recente: ${recentTrail}`;
}
