import React, { useState } from 'react';
import { Award, Sparkles } from 'lucide-react';

export interface SyllableScore {
  syllable: string;
  tone: number; // 0-100
  pacing: number; // 0-100
  clarity: number; // 0-100
  status: 'excellent' | 'good' | 'improve';
  tip?: string;
}

export interface UtteranceBreakdown {
  phrase: string;
  translation?: string;
  overallScore: number;
  toneAvg: number;
  pacingAvg: number;
  clarityAvg: number;
  syllables: SyllableScore[];
}

interface PronunciationBreakdownChartProps {
  utterances?: UtteranceBreakdown[];
  defaultScore?: number;
}

const DEFAULT_SAMPLE_UTTERANCES: UtteranceBreakdown[] = [
  {
    phrase: "Nice to meet you today",
    translation: "Prazer em conhecê-lo hoje",
    overallScore: 89,
    toneAvg: 90,
    pacingAvg: 88,
    clarityAvg: 89,
    syllables: [
      { syllable: "Nice", tone: 92, pacing: 90, clarity: 95, status: "excellent", tip: "Som de 's' bem nítido." },
      { syllable: "to", tone: 85, pacing: 88, clarity: 82, status: "good", tip: "Redução natural excelente." },
      { syllable: "meet", tone: 94, pacing: 92, clarity: 96, status: "excellent", tip: "Vogal longa perfeita." },
      { syllable: "you", tone: 88, pacing: 85, clarity: 86, status: "good", tip: "Ritmo fluido." },
      { syllable: "to-", tone: 86, pacing: 84, clarity: 85, status: "good", tip: "Boa transição." },
      { syllable: "day", tone: 91, pacing: 91, clarity: 90, status: "excellent", tip: "Entonação final correta." },
    ]
  },
  {
    phrase: "Artificial intelligence is amazing",
    translation: "Inteligência artificial é incrível",
    overallScore: 86,
    toneAvg: 85,
    pacingAvg: 87,
    clarityAvg: 86,
    syllables: [
      { syllable: "Ar-ti", tone: 84, pacing: 86, clarity: 85, status: "good", tip: "Articulação clara." },
      { syllable: "fi-cial", tone: 88, pacing: 89, clarity: 87, status: "excellent", tip: "Bom controle de tom." },
      { syllable: "in-tel", tone: 82, pacing: 83, clarity: 81, status: "improve", tip: "Tente enfatizar mais a sílaba tônica." },
      { syllable: "li-gence", tone: 87, pacing: 88, clarity: 86, status: "good", tip: "Ritmo constante." },
      { syllable: "a-ma-zing", tone: 90, pacing: 91, clarity: 92, status: "excellent", tip: "Pronúncia brilhante." },
    ]
  }
];

export const PronunciationBreakdownChart: React.FC<PronunciationBreakdownChartProps> = ({
  utterances = DEFAULT_SAMPLE_UTTERANCES,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const current = utterances[selectedIdx] || utterances[0];

  return (
    <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-5 space-y-5 text-left shadow-xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h3 className="text-base font-bold font-display text-white">Análise Detalhada de Pronúncia</h3>
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">Desempenho por sílaba: Tom, Ritmo e Clareza</p>
        </div>

        {utterances.length > 1 && (
          <div className="flex items-center gap-1.5 bg-neutral-950 p-1 rounded-2xl border border-neutral-800">
            {utterances.map((ut, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  selectedIdx === idx
                    ? 'bg-emerald-500 text-black font-bold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Frase {idx + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Phrase Header */}
      <div className="bg-neutral-950/80 border border-neutral-800/80 rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Frase Analisada</span>
          <div className="flex items-center gap-1 text-xs font-bold text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            <Award className="w-3.5 h-3.5" />
            <span>Média Geral: {current.overallScore}/100</span>
          </div>
        </div>
        <p className="text-lg font-bold font-display text-white">"{current.phrase}"</p>
        {current.translation && <p className="text-xs text-neutral-400">{current.translation}</p>}

        {/* Global Averages Bar */}
        <div className="grid grid-cols-3 gap-3 pt-3 mt-2 border-t border-neutral-800/60">
          <div className="bg-neutral-900/80 p-2.5 rounded-xl text-center">
            <div className="text-[11px] text-neutral-400 font-medium">Tom (Tone)</div>
            <div className="text-sm font-bold text-sky-400 tabular-nums">{current.toneAvg}%</div>
          </div>
          <div className="bg-neutral-900/80 p-2.5 rounded-xl text-center">
            <div className="text-[11px] text-neutral-400 font-medium">Ritmo (Pacing)</div>
            <div className="text-sm font-bold text-amber-400 tabular-nums">{current.pacingAvg}%</div>
          </div>
          <div className="bg-neutral-900/80 p-2.5 rounded-xl text-center">
            <div className="text-[11px] text-neutral-400 font-medium">Clareza (Clarity)</div>
            <div className="text-sm font-bold text-emerald-400 tabular-nums">{current.clarityAvg}%</div>
          </div>
        </div>
      </div>

      {/* Syllable Breakdown Chart */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-neutral-300 uppercase tracking-wide">Decomposição por Sílaba</span>
          <span className="text-[11px] text-neutral-500">Toque em cada sílaba para ver dicas</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {current.syllables.map((syl, sIdx) => {
            const badgeColor =
              syl.status === 'excellent'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : syl.status === 'good'
                ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/30';

            return (
              <div
                key={sIdx}
                className="bg-neutral-950/60 border border-neutral-800/90 rounded-2xl p-3.5 space-y-2.5 hover:border-neutral-700 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black font-display tracking-wide text-white bg-neutral-900 px-2 py-0.5 rounded-lg border border-neutral-800">
                    {syl.syllable}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                    {syl.status === 'excellent' ? 'Excelente' : syl.status === 'good' ? 'Bom' : 'Atenção'}
                  </span>
                </div>

                {/* Score breakdown bars */}
                <div className="space-y-1.5 text-xs">
                  <div>
                    <div className="flex justify-between text-[11px] text-neutral-400 mb-0.5">
                      <span>Tom</span>
                      <span className="text-sky-300 font-semibold">{syl.tone}%</span>
                    </div>
                    <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-sky-400 h-full rounded-full transition-all duration-500" style={{ width: `${syl.tone}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-neutral-400 mb-0.5">
                      <span>Ritmo</span>
                      <span className="text-amber-300 font-semibold">{syl.pacing}%</span>
                    </div>
                    <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full transition-all duration-500" style={{ width: `${syl.pacing}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-neutral-400 mb-0.5">
                      <span>Clareza</span>
                      <span className="text-emerald-300 font-semibold">{syl.clarity}%</span>
                    </div>
                    <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-400 h-full rounded-full transition-all duration-500" style={{ width: `${syl.clarity}%` }} />
                    </div>
                  </div>
                </div>

                {syl.tip && (
                  <p className="text-[11px] text-neutral-400 italic pt-1 border-t border-neutral-900 flex items-start gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{syl.tip}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
