import React, { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Plus,
  Trash2,
  History,
  ShieldCheck,
  ListTodo,
  CheckSquare,
  Square,
  BookmarkCheck,
  Play,
} from 'lucide-react';
import {
  TonicsBibleState,
  TONICS_BIBLE_SECTIONS,
  getTodayNoveltyTopic,
  getTodayDateKey,
  DailyRuleMode,
} from '../utils/tonicsBible';
import {
  loadLearningCheckpoint,
  formatCheckpointTime,
} from '../utils/learningCheckpoint';

interface TonicsBibleViewProps {
  bible: TonicsBibleState;
  stats: {
    weeklyMinutes: number;
    streakDays: number;
    quizzesCompleted: number;
    completedLessonsCount: number;
    memoriesCount: number;
    totalCorrect?: number;
    totalIncorrect?: number;
    accuracy?: number;
  };
  onBack: () => void;
  onChangeRuleMode: (mode: DailyRuleMode) => void;
  onToggleOptionalToday: () => void;
  onRotateTodayTopic: () => void;
  onAddCustomRule: (rule: string) => void;
  onRemoveCustomRule: (index: number) => void;
  onToggleTask?: (taskId: string) => void;
  onRegisterCommand?: (commandText: string) => void;
  onClearActivityLog: () => void;
  onResumeCheckpoint?: () => void;
}

export const TonicsBibleView: React.FC<TonicsBibleViewProps> = ({
  bible,
  stats,
  onBack,
  onChangeRuleMode,
  onToggleOptionalToday,
  onRotateTodayTopic,
  onAddCustomRule,
  onRemoveCustomRule,
  onToggleTask,
  onRegisterCommand,
  onClearActivityLog,
  onResumeCheckpoint,
}) => {
  const [newRule, setNewRule] = useState('');
  const [newCmd, setNewCmd] = useState('');
  const checkpoint = loadLearningCheckpoint();
  const today = getTodayDateKey();
  const todayTopic = getTodayNoveltyTopic(bible);
  const isRuleActive =
    bible.dailyRuleMode === 'obrigatoria' || bible.optionalRuleEnabledToday;

  const handleAddRule = () => {
    const clean = newRule.trim();
    if (!clean) return;
    onAddCustomRule(clean);
    setNewRule('');
  };

  return (
    <div className="space-y-5">
      {/* Header inside Settings */}
      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-300 hover:text-white transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Voltar</span>
        </button>
        <div className="flex items-center gap-1.5 text-sm font-extrabold font-display text-emerald-300">
          <BookOpen className="w-4 h-4" />
          <span>Bíblia do Tonics</span>
        </div>
        <span className="text-[11px] text-neutral-500 tabular-nums">{today}</span>
      </div>

      {/* Daily Novelty Rule Card (Obrigatória ou Opcional) */}
      <div className="rounded-2xl bg-neutral-950 border border-emerald-500/35 p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Regra Diária: Sempre algo novo todo dia</span>
            </div>
            <p className="text-[11px] text-neutral-400">
              Garante que o Tonics sempre comece cada dia com algo inédito e nunca esqueça o que faz ou já fez.
            </p>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
              isRuleActive
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
                : 'bg-neutral-800 text-neutral-400 border border-neutral-700'
            }`}
          >
            {bible.dailyRuleMode === 'obrigatoria'
              ? 'Obrigatória'
              : bible.optionalRuleEnabledToday
                ? 'Opcional (Ativa)'
                : 'Opcional (Pausada)'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangeRuleMode('obrigatoria')}
            className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
              bible.dailyRuleMode === 'obrigatoria'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-neutral-900 border-neutral-800 text-neutral-400'
            }`}
          >
            Obrigatória (Sempre)
          </button>
          <button
            type="button"
            onClick={() => onChangeRuleMode('opcional')}
            className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
              bible.dailyRuleMode === 'opcional'
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-neutral-900 border-neutral-800 text-neutral-400'
            }`}
          >
            Opcional (Controlável)
          </button>
        </div>

        {bible.dailyRuleMode === 'opcional' && (
          <button
            type="button"
            onClick={onToggleOptionalToday}
            className="w-full py-2 px-3 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-xs font-semibold text-neutral-200 transition"
          >
            {bible.optionalRuleEnabledToday
              ? 'Pausar novidade automática hoje'
              : 'Ativar novidade automática hoje'}
          </button>
        )}

        <div className="rounded-xl bg-neutral-900/90 border border-neutral-800 p-3 flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold">
              Novidade inédita de hoje
            </div>
            <p className="text-xs text-white font-medium leading-snug">
              {todayTopic}
            </p>
          </div>
          <button
            type="button"
            onClick={onRotateTodayTopic}
            className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-emerald-300 shrink-0 transition"
            title="Sortear outro tema inédito para hoje"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Onde Você Parou (Checkpoint & Trilha Persistente) */}
      <div className="rounded-2xl bg-neutral-950 border border-sky-500/35 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
            <BookmarkCheck className="w-4 h-4" />
            <span>Onde Você Parou & Trilha Salva</span>
          </div>
          {checkpoint.current && (
            <span className="text-[10px] text-neutral-400 tabular-nums">
              {formatCheckpointTime(checkpoint.current.updatedAt)}
            </span>
          )}
        </div>
        {checkpoint.current ? (
          <div className="space-y-2">
            <div className="rounded-xl bg-neutral-900 border border-neutral-800 p-3 space-y-1">
              <div className="text-xs font-bold text-white">
                {checkpoint.current.screenLabel}
              </div>
              <div className="text-[11px] text-sky-200">
                {checkpoint.current.detail}
              </div>
              <div className="text-[10px] text-neutral-400">
                Próximo passo: {checkpoint.current.nextStepHint}
              </div>
              {checkpoint.notes && (
                <div className="text-[10px] text-amber-300 pt-1 border-t border-neutral-800">
                  Anotação salva: {checkpoint.notes}
                </div>
              )}
            </div>
            {checkpoint.history.length > 1 && (
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                  Últimos passos guardados
                </div>
                {checkpoint.history
                  .slice(-4)
                  .reverse()
                  .map((h) => (
                    <div
                      key={h.id}
                      className="text-[10px] text-neutral-300 bg-neutral-900/60 border border-neutral-800/70 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2"
                    >
                      <span className="truncate">
                        <strong className="text-sky-300">{h.screenLabel}:</strong> {h.detail}
                      </span>
                      <span className="text-neutral-500 shrink-0 tabular-nums">
                        {formatCheckpointTime(h.updatedAt)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
            {onResumeCheckpoint && (
              <button
                type="button"
                onClick={onResumeCheckpoint}
                className="w-full py-2 px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Continuar de Onde Parei Agora</span>
              </button>
            )}
          </div>
        ) : (
          <p className="text-[11px] text-neutral-400">
            Assim que você iniciar uma lição, quiz, jogo ou conversa, o Tony guarda automaticamente onde você parou para retomar depois.
          </p>
        )}
      </div>

      {/* What Tonics IS, DOES, and DELIVERS (Permanent Spec) */}
      <div className="space-y-3">
        {TONICS_BIBLE_SECTIONS.map((sec) => (
          <div
            key={sec.id}
            className="rounded-2xl bg-neutral-950 border border-neutral-800 p-4 space-y-2"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-100">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{sec.title}</span>
            </div>
            <ul className="space-y-1.5">
              {sec.items.map((item, idx) => (
                <li
                  key={idx}
                  className="text-[11px] text-neutral-300 leading-relaxed flex items-start gap-2"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-400/80 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* What Tonics has ALREADY DONE (Persistent Activity Log) */}
      <div className="rounded-2xl bg-neutral-950 border border-neutral-800 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-100">
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span>Tudo o que o Tonics já fez com você</span>
          </div>
          {bible.activityLog.length > 0 && (
            <button
              type="button"
              onClick={onClearActivityLog}
              className="text-[11px] text-neutral-500 hover:text-red-400 transition"
            >
              Limpar diário
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
          <div className="rounded-xl bg-neutral-900 p-2">
            <div className="text-sm font-black text-emerald-400 tabular-nums">
              {stats.totalCorrect ?? 0}
            </div>
            <div className="text-[10px] text-neutral-400">Acertos</div>
          </div>
          <div className="rounded-xl bg-neutral-900 p-2">
            <div className="text-sm font-black text-red-400 tabular-nums">
              {stats.totalIncorrect ?? 0}
            </div>
            <div className="text-[10px] text-neutral-400">Erros</div>
          </div>
          <div className="rounded-xl bg-neutral-900 p-2">
            <div className="text-sm font-black text-sky-400 tabular-nums">
              {stats.accuracy ?? 100}%
            </div>
            <div className="text-[10px] text-neutral-400">Precisão</div>
          </div>
          <div className="rounded-xl bg-neutral-900 p-2">
            <div className="text-sm font-black text-amber-400 tabular-nums">
              {stats.quizzesCompleted}
            </div>
            <div className="text-[10px] text-neutral-400">Quizzes</div>
          </div>
          <div className="rounded-xl bg-neutral-900 p-2">
            <div className="text-sm font-black text-purple-400 tabular-nums">
              {stats.completedLessonsCount}
            </div>
            <div className="text-[10px] text-neutral-400">Lições</div>
          </div>
          <div className="rounded-xl bg-neutral-900 p-2">
            <div className="text-sm font-black text-white tabular-nums">
              {stats.memoriesCount}
            </div>
            <div className="text-[10px] text-neutral-400">Memórias</div>
          </div>
        </div>

        <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
          {bible.activityLog.length === 0 ? (
            <p className="text-[11px] text-neutral-500">
              Cada ligação, quiz, chat ou lição que você fizer fica gravado aqui para o Tonics nunca esquecer.
            </p>
          ) : (
            [...bible.activityLog]
              .reverse()
              .slice(0, 25)
              .map((entry) => (
                <div
                  key={entry.id}
                  className="text-[11px] bg-neutral-900/90 border border-neutral-800/80 rounded-xl px-2.5 py-2 flex items-start justify-between gap-2"
                >
                  <span className="text-neutral-200 leading-snug">
                    {entry.summary}
                  </span>
                  <span className="text-[10px] text-neutral-500 shrink-0 tabular-nums">
                    {entry.date}
                  </span>
                </div>
              ))
          )}
        </div>
      </div>

      {/* Biblioteca de Tarefas por Ação & Comandos Automáticos */}
      <div className="rounded-2xl bg-neutral-950 border border-emerald-500/30 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
            <ListTodo className="w-4 h-4" />
            <span>Tarefas & Comandos na Bíblia (Cada ação é uma tarefa)</span>
          </div>
          <span className="text-[10px] text-neutral-400 tabular-nums">
            {bible.tasks.filter((t) => t.completed).length}/{bible.tasks.length} feitas
          </span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newCmd}
            onChange={(e) => setNewCmd(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newCmd.trim()) {
                onRegisterCommand?.(newCmd.trim());
                setNewCmd('');
              }
            }}
            placeholder="Novo comando ou tarefa para o Tonics nunca esquecer..."
            className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
          />
          <button
            type="button"
            onClick={() => {
              if (!newCmd.trim()) return;
              onRegisterCommand?.(newCmd.trim());
              setNewCmd('');
            }}
            className="px-3 py-2 rounded-xl bg-emerald-400 text-black font-bold text-xs flex items-center gap-1 hover:bg-emerald-300 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Salvar</span>
          </button>
        </div>

        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {bible.tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => onToggleTask?.(task.id)}
              className="w-full text-left flex items-center justify-between gap-2 bg-neutral-900/90 border border-neutral-800/80 hover:border-neutral-700 rounded-xl px-3 py-2 text-[11px] transition"
            >
              <div className="flex items-center gap-2 min-w-0">
                {task.completed ? (
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                )}
                <span
                  className={`truncate ${
                    task.completed ? 'text-emerald-200 font-semibold' : 'text-neutral-200'
                  }`}
                >
                  {task.title}
                </span>
              </div>
              <span className="text-[10px] text-neutral-400 tabular-nums shrink-0">
                {task.completedCount}x
              </span>
            </button>
          ))}
        </div>

        {bible.registeredCommands.length > 0 && (
          <div className="pt-2 border-t border-neutral-800/80 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Comandos registrados automaticamente na Bíblia
            </div>
            <div className="flex flex-wrap gap-1.5">
              {bible.registeredCommands.map((cmd, idx) => (
                <span
                  key={idx}
                  className="text-[10px] px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300"
                >
                  {cmd}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Extra Custom Rules inside the Bible */}
      <div className="rounded-2xl bg-neutral-950 border border-neutral-800 p-4 space-y-2.5">
        <div className="text-xs font-bold text-neutral-100">
          Regras permanentes extras na Bíblia
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newRule}
            onChange={(e) => setNewRule(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddRule()}
            placeholder="Ex: Sempre me desafiar com frases de trabalho..."
            className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
          />
          <button
            type="button"
            onClick={handleAddRule}
            className="px-3 py-2 rounded-xl bg-white text-black font-bold text-xs flex items-center gap-1 hover:bg-neutral-200 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
        {bible.customRules.length > 0 && (
          <div className="space-y-1.5">
            {bible.customRules.map((rule, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-[11px] text-neutral-200"
              >
                <span>{rule}</span>
                <button
                  type="button"
                  onClick={() => onRemoveCustomRule(idx)}
                  className="text-neutral-500 hover:text-red-400 shrink-0"
                  title="Remover regra"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
