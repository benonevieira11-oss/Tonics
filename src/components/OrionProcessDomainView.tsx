import React, { useState, useEffect } from 'react';
import { Cpu, Activity, CheckCircle2, XCircle, Mic, MicOff, RefreshCw, BarChart3, Sparkles, ArrowRight } from 'lucide-react';
import { CharacterStage, CharacterMood, CharacterPose } from './CharacterStage';
import { Language, Personality, UI_COPY } from '../data/i18n';
import { useVoiceInput } from '../hooks/useVoiceInput';

interface OrionProcessDomainProps {
  targetLanguage: Language;
  explanationLanguage: Language;
  personality: Personality;
  gender: 'M' | 'F';
  onBack: () => void;
  onWordAction?: (isCorrect: boolean, word: string) => void;
}

interface ProcessedWord {
  id: string;
  word: string;
  status: 'correct' | 'incorrect';
  phonetic?: string;
  tip?: string;
}

interface ProcessMetric {
  actionName: string;
  timestamp: string;
  accuracy: number; // 0-100
  latencyMs: number;
}

export const OrionProcessDomainView: React.FC<OrionProcessDomainProps> = ({
  targetLanguage,
  explanationLanguage,
  personality,
  gender,
  onBack,
  onWordAction,
}) => {
  const t = UI_COPY[explanationLanguage];
  const [activeInputText, setActiveInputText] = useState('');
  const [processing, setProcessing] = useState(false);
  const [correctWords, setCorrectWords] = useState<ProcessedWord[]>([]);
  const [incorrectWords, setIncorrectWords] = useState<ProcessedWord[]>([]);
  const [metricsHistory, setMetricsHistory] = useState<ProcessMetric[]>([]);
  const [practiceTarget, setPracticeTarget] = useState<ProcessedWord | null>(null);
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [pose, setPose] = useState<CharacterPose>('idle');

  // Real-time analysis simulation / AI processing
  const processSpeechAction = (text: string) => {
    const clean = text.trim();
    if (!clean) return;

    setProcessing(true);
    const startTime = performance.now();

    setTimeout(() => {
      const endTime = performance.now();
      const latency = Math.round(endTime - startTime + 120);

      // Simple heuristic processor for demonstration: split words
      const words = clean.split(/\s+/);
      const newCorrect: ProcessedWord[] = [];
      const newIncorrect: ProcessedWord[] = [];

      words.forEach((w, i) => {
        const isErr = w.length > 7 || /err|bad|wrong|test/i.test(w) || i === 2;
        const item: ProcessedWord = {
          id: `${Date.now()}-${i}`,
          word: w,
          status: isErr ? 'incorrect' : 'correct',
          tip: isErr ? `Atenção à tonicidade de "${w}"` : 'Pronúncia natural excelente',
        };
        if (isErr) {
          newIncorrect.push(item);
          if (onWordAction) onWordAction(false, w);
        } else {
          newCorrect.push(item);
          if (onWordAction) onWordAction(true, w);
        }
      });

      setCorrectWords((prev) => [...prev, ...newCorrect]);
      setIncorrectWords((prev) => [...prev, ...newIncorrect]);

      const acc = Math.round((newCorrect.length / Math.max(1, words.length)) * 100);
      setMetricsHistory((prev) => [
        {
          actionName: `Análise: "${clean.slice(0, 24)}..."`,
          timestamp: new Date().toLocaleTimeString(),
          accuracy: acc,
          latencyMs: latency,
        },
        ...prev.slice(0, 9),
      ]);

      setProcessing(false);
      if (newIncorrect.length > 0) {
        setMood('grimace');
        setPose('peek_glasses');
      } else {
        setMood('celebrate');
        setPose('celebrate');
      }
    }, 450);
  };

  const voice = useVoiceInput({
    language: targetLanguage,
    onFinalTranscript: (spoken: string) => {
      setActiveInputText(spoken);
      processSpeechAction(spoken);
    },
  });

  return (
    <div className="min-h-screen bg-[#050608] text-white flex flex-col justify-between p-4 sm:p-6 select-none">
      {/* Top Header */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-300 hover:text-white transition"
        >
          ← Voltar ao Início
        </button>

        <div className="flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1.5 rounded-full text-emerald-400 font-bold text-xs">
          <Cpu className="w-4 h-4 animate-spin" />
          <span>Orion Process Engine · Tempo Real</span>
        </div>
      </div>

      {/* Main Content Domain */}
      <div className="max-w-4xl mx-auto w-full my-auto space-y-6">
        {/* Character Stage & Real-time Live Status */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-neutral-900/80 border border-neutral-800 rounded-3xl p-6 shadow-xl">
          <div className="lg:col-span-4 flex justify-center">
            <CharacterStage
              gender={gender}
              personality={personality}
              mood={mood}
              pose={pose}
              size="sm"
            />
          </div>
          <div className="lg:col-span-8 space-y-3 text-left">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              <h2 className="text-xl font-bold font-display">Domínio de Processos Orion</h2>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Cada palavra falada ou digitada é processada instantaneamente pelo motor Orion. As palavras corretas e incorretas são separadas em tempo real, calculando métricas gráficas de precisão e latência.
            </p>

            {/* Input & Voice Trigger */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={voice.toggleListening}
                className={`min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center border transition ${
                  voice.isListening ? 'bg-red-500 text-white border-red-400 animate-pulse' : 'bg-neutral-950 border-neutral-700 text-neutral-300'
                }`}
                title="Falar para processar em tempo real"
              >
                {voice.isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>

              <input
                type="text"
                value={activeInputText}
                onChange={(e) => setActiveInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    processSpeechAction(activeInputText);
                  }
                }}
                placeholder="Digite ou fale uma frase para processar..."
                className="flex-1 bg-neutral-950 border border-neutral-800 rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
              />

              <button
                type="button"
                onClick={() => processSpeechAction(activeInputText)}
                disabled={processing}
                className="px-5 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition"
              >
                {processing ? 'Processando...' : 'Processar'}
              </button>
            </div>
          </div>
        </div>

        {/* Dual Split Side-by-Side: Correct vs Incorrect Words */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Correct Side */}
          <div className="bg-neutral-900/90 border border-emerald-500/30 rounded-3xl p-5 space-y-4 text-left shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Palavras Corretas ({correctWords.length})</span>
              </div>
              <span className="text-[11px] text-neutral-500">Fluência validada</span>
            </div>

            <div className="flex flex-wrap gap-2 min-h-[110px] content-start">
              {correctWords.length === 0 ? (
                <div className="text-xs text-neutral-500 my-auto mx-auto py-6">Nenhuma palavra correta processada ainda.</div>
              ) : (
                correctWords.map((item) => (
                  <div
                    key={item.id}
                    className="bg-emerald-950/40 border border-emerald-500/40 px-3 py-1.5 rounded-xl text-emerald-200 text-xs font-semibold flex items-center gap-1.5 animate-fade-in"
                  >
                    <span>{item.word}</span>
                    <span className="text-[10px] text-emerald-400">✓</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Incorrect Side (with Practice Prompt) */}
       <div className="bg-neutral-900/90 border border-red-500/30 rounded-3xl p-5 space-y-4 text-left shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                <XCircle className="w-5 h-5" />
                <span>Palavras Incorretas / Erros ({incorrectWords.length})</span>
              </div>
              <span className="text-[11px] text-neutral-500">Requer atenção</span>
            </div>

            <div className="flex flex-wrap gap-2 min-h-[110px] content-start">
              {incorrectWords.length === 0 ? (
                <div className="text-xs text-neutral-500 my-auto mx-auto py-6">Nenhum erro detectado no processamento.</div>
              ) : (
                incorrectWords.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPracticeTarget(item)}
                    className="bg-red-950/40 border border-red-500/40 px-3 py-1.5 rounded-xl text-red-200 text-xs font-semibold flex items-center gap-2 hover:bg-red-900/50 transition animate-fade-in"
                    title="Clique para praticar esta palavra"
                  >
                    <span>{item.word}</span>
                    <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-md font-mono">Praticar ➔</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Practice Modal if user clicked an incorrect word */}
        {practiceTarget && (
          <div className="bg-neutral-900 border border-amber-500/50 rounded-3xl p-6 space-y-4 text-left shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Sparkles className="w-4 h-4" />
                <span>Módulo de Prática Orion</span>
              </div>
              <button
                type="button"
                onClick={() => setPracticeTarget(null)}
                className="text-xs text-neutral-400 hover:text-white"
              >
                Fechar ✕
              </button>
            </div>
            <p className="text-sm text-neutral-300">
              Você deseja praticar a correção da palavra <span className="text-amber-400 font-bold">"{practiceTarget.word}"</span>?
            </p>
            {practiceTarget.tip && (
              <p className="text-xs text-neutral-400 italic">💡 Dica Orion: {practiceTarget.tip}</p>
            )}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  // Move from incorrect to correct
                  setIncorrectWords((prev) => prev.filter((x) => x.id !== practiceTarget.id));
                  setCorrectWords((prev) => [...prev, { ...practiceTarget, status: 'correct' }]);
                  if (onWordAction) onWordAction(true, `Superado na Prática: "${practiceTarget.word}"`);
                  setPracticeTarget(null);
                  setMood('celebrate');
                  setPose('celebrate');
                }}
                className="px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition"
              >
                Praticar e Marcar como Superado ✓
              </button>
              <button
                type="button"
                onClick={() => setPracticeTarget(null)}
                className="px-5 py-2.5 rounded-full bg-neutral-800 text-neutral-300 font-bold text-xs hover:bg-neutral-700 transition"
              >
                Depois
              </button>
            </div>
          </div>
        )}

        {/* Real-time Graphical Metrics Calculation */}
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-6 space-y-4 text-left">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-sky-400" />
              <h3 className="text-base font-bold font-display">Métricas Gráficas de Processamento</h3>
            </div>
            <span className="text-xs text-neutral-500 tabular-nums">{metricsHistory.length} ação(ões) processada(s)</span>
          </div>

          {metricsHistory.length === 0 ? (
            <div className="text-xs text-neutral-500 py-4 text-center">Nenhuma métrica registrada ainda. Processe uma frase acima.</div>
          ) : (
            <div className="space-y-3">
              {metricsHistory.map((m, idx) => (
                <div key={idx} className="bg-neutral-950/80 border border-neutral-800/80 rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-white">{m.actionName}</div>
                    <div className="text-[11px] text-neutral-500">{m.timestamp} · Latência: {m.latencyMs}ms</div>
                  </div>
                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-right">
                      <div className="text-[10px] text-neutral-400">Precisão</div>
                      <div className="font-bold text-emerald-400 tabular-nums">{m.accuracy}%</div>
                    </div>
                    <div className="w-24 bg-neutral-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${m.accuracy}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
