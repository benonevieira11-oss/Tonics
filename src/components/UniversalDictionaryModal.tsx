import React, { useState } from 'react';
import {
  BookA,
  X,
  Search,
  Volume2,
  Mic,
  MicOff,
  BookmarkPlus,
  Check,
  Sparkles,
  Globe,
} from 'lucide-react';
import {
  Language,
  Personality,
  LANGUAGE_OPTIONS,
  WORLD_LANGUAGES_EXTRA,
} from '../data/i18n';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { speakWithGeminiHumanVoice } from '../utils/geminiTts';
import { executarToolMemoria, listar_memorias, MemoryItem } from '../utils/memory';
import { sfx } from '../utils/soundEffects';

interface DictionaryResult {
  word: string;
  languageName: string;
  meaning: string;
  phonetic: string;
  toneAndStress: string;
  spelling: string;
  formalForm: string;
  naturalForm: string;
  slangForm: string;
  synonyms: string[];
  antonyms: string[];
  examples: Array<{
    style: string;
    phrase: string;
    translation: string;
  }>;
}

interface UniversalDictionaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetLanguage: Language;
  explanationLanguage: Language;
  customTargetLanguage?: string;
  personality: Personality;
  voiceName: string;
  gender: 'M' | 'F';
  soundEnabled: boolean;
  onMemoriesUpdated?: (items: MemoryItem[]) => void;
  onRecordDictionaryUse?: (term: string, langLabel: string) => void;
}

const QUICK_TERMS: Array<{ term: string; hint: string }> = [
  { term: 'Break a leg', hint: 'Expressão / Gíria' },
  { term: 'Saudade', hint: 'Palavra profunda' },
  { term: 'Qué onda', hint: 'Gíria rua' },
  { term: '大丈夫', hint: 'Japonês essencial' },
  { term: "C'est ouf", hint: 'Gíria francesa' },
  { term: 'Resilience', hint: 'Vocabulário formal' },
];

export const UniversalDictionaryModal: React.FC<UniversalDictionaryModalProps> = ({
  isOpen,
  onClose,
  targetLanguage,
  explanationLanguage,
  customTargetLanguage = '',
  personality,
  voiceName,
  gender,
  soundEnabled,
  onMemoriesUpdated,
  onRecordDictionaryUse,
}) => {
  const [term, setTerm] = useState('');
  const [selectedLangCode, setSelectedLangCode] = useState<string>(targetLanguage);
  const [customLangName, setCustomLangName] = useState<string>(customTargetLanguage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DictionaryResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const voiceInput = useVoiceInput({
    language: explanationLanguage,
    onFinalTranscript: (spoken) => {
      const clean = spoken.trim();
      if (clean) {
        setTerm(clean);
        void lookupWord(clean);
      }
    },
  });

  if (!isOpen) return null;

  const activeLangLabel =
    customLangName.trim() ||
    LANGUAGE_OPTIONS.find((l) => l.code === selectedLangCode)?.nativeName ||
    selectedLangCode;

  const speakPhrase = (text: string, langForVoice: Language = targetLanguage) => {
    if (!text.trim()) return;
    sfx.magic();
    void speakWithGeminiHumanVoice({
      text,
      voiceName,
      language: langForVoice,
      personality,
      gender,
      playbackRate: 1.02,
      soundEnabled,
    });
  };

  const lookupWord = async (rawTerm?: string) => {
    const query = (rawTerm ?? term).trim();
    if (!query || loading) return;
    sfx.magic();
    setLoading(true);
    setError(null);
    setSavedNotice(false);

    try {
      const resp = await fetch('/api/dictionary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          term: query,
          targetLanguage: selectedLangCode,
          customTargetLanguage: customLangName.trim(),
          explanationLanguage,
          personality,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Não foi possível consultar o dicionário agora.');
      }
      setResult(data);
      onRecordDictionaryUse?.(query, activeLangLabel);

      if (soundEnabled && data?.word) {
        const spokenSummary = `${data.word}. ${data.meaning}. Na gíria: ${data.slangForm || ''}`;
        void speakWithGeminiHumanVoice({
          text: spokenSummary,
          voiceName,
          language: explanationLanguage,
          personality,
          gender,
          playbackRate: 1.05,
          soundEnabled,
        });
      }
    } catch (err: any) {
      setError(err?.message || 'Erro ao consultar dicionário.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToMemory = () => {
    if (!result) return;
    sfx.success();
    executarToolMemoria('salvar_memoria', {
      texto: `Dicionário (${result.languageName}): "${result.word}" = ${result.meaning} | Gíria: ${result.slangForm} | Fonética: ${result.phonetic}`,
      categoria: 'projetos',
    });
    onMemoriesUpdated?.(listar_memorias());
    setSavedNotice(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="bg-[#0D1016] border border-neutral-800 rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/15 border border-sky-500/35 text-sky-300 flex items-center justify-center shrink-0">
              <BookA className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold font-display text-white truncate">
                Dicionário Universal do Tonics
              </h2>
              <p className="text-xs text-neutral-400 truncate">
                Todos os idiomas do mundo · Pronúncia, tom, soletração, formal e gírias
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition shrink-0"
            aria-label="Fechar Dicionário"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Language Bar */}
        <div className="p-4 sm:p-5 border-b border-neutral-800/80 bg-neutral-950/60 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-neutral-400 mb-1">
                Idioma principal do dicionário
              </label>
              <select
                value={selectedLangCode}
                onChange={(e) => {
                  setSelectedLangCode(e.target.value);
                  setCustomLangName('');
                }}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-400"
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.nativeName}
                  </option>
                ))}
                {WORLD_LANGUAGES_EXTRA.map((w) => (
                  <option key={w.name} value={w.name}>
                    🌍 {w.name} ({w.region})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-neutral-400 mb-1 flex items-center gap-1">
                <Globe className="w-3 h-3 text-sky-400" />
                <span>Ou digite QUALQUER idioma do planeta (sem limites)</span>
              </label>
              <input
                type="text"
                value={customLangName}
                onChange={(e) => setCustomLangName(e.target.value)}
                placeholder="Ex: Finlandês, Iorubá, Catalão, Latim..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={voiceInput.toggleListening}
              disabled={loading || voiceInput.isTranscribing}
              className={`min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center shrink-0 transition ${
                voiceInput.isListening
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white'
              }`}
              title="Falar palavra ou gíria"
            >
              {voiceInput.isListening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>
            <input
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void lookupWord()}
              placeholder={`Digite palavra, expressão ou gíria em ${activeLangLabel}...`}
              className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
            />
            <button
              type="button"
              onClick={() => void lookupWord()}
              disabled={loading || !term.trim()}
              className="px-4 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-50 text-black font-extrabold text-xs sm:text-sm flex items-center gap-1.5 transition shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Buscando...' : 'Consultar'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_TERMS.map((item) => (
              <button
                key={item.term}
                type="button"
                onClick={() => {
                  setTerm(item.term);
                  void lookupWord(item.term);
                }}
                className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-sky-400/60 text-[11px] text-neutral-300 hover:text-white transition"
              >
                {item.term}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-950/40 border border-red-500/40 text-xs text-red-200">
              {error}
            </div>
          )}

          {!result && !loading && (
            <div className="py-10 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-sky-400 mx-auto" />
              <div className="text-sm font-bold text-white">
                Todos os dicionários e gírias do mundo em um só lugar
              </div>
              <p className="text-xs text-neutral-400 max-w-md mx-auto">
                Pesquise qualquer termo em inglês, espanhol, francês, japonês, russo, árabe, grego, turco ou qualquer outro idioma. O Tonics mostra som, tom, soletração letra por letra, forma formal e gíria real.
              </p>
            </div>
          )}

          {loading && (
            <div className="py-12 text-center text-sm text-sky-300">
              Consultando dicionário universal e gírias nativas...
            </div>
          )}

          {result && !loading && (
            <div className="space-y-4">
              {/* Hero Word Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
                      {result.languageName}
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-black font-display text-white mt-0.5">
                      {result.word}
                    </h3>
                    <div className="text-xs sm:text-sm text-emerald-300 font-mono mt-1">
                      {result.phonetic}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakPhrase(result.word, (LANGUAGE_OPTIONS.some((l) => l.code === selectedLangCode) ? selectedLangCode : targetLanguage) as Language)}
                      className="px-3 py-2 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sky-200 hover:bg-sky-500/30 text-xs font-bold flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Ouvir</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveToMemory}
                      className="px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-700 text-neutral-200 hover:border-emerald-400 text-xs font-bold flex items-center gap-1.5"
                    >
                      {savedNotice ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span className="text-emerald-300">Salvo!</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-4 h-4 text-emerald-400" />
                          <span>Salvar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-neutral-200 leading-relaxed">
                  {result.meaning}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Soletração Letra por Letra
                    </div>
                    <div className="text-xs sm:text-sm font-mono text-white mt-1">
                      {result.spelling}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Tom & Entonação Nativa
                    </div>
                    <div className="text-xs text-neutral-200 mt-1">
                      {result.toneAndStress}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Registers: Formal, Natural, Gíria */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-neutral-900/75 border border-neutral-800 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                      Jeito Formal
                    </span>
                    <button
                      type="button"
                      onClick={() => speakPhrase(result.formalForm)}
                      className="text-sky-300 hover:text-white"
                      title="Ouvir formal"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-xs sm:text-sm text-white font-semibold">
                    {result.formalForm}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-neutral-900/75 border border-neutral-800 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      Jeito Natural
                    </span>
                    <button
                      type="button"
                      onClick={() => speakPhrase(result.naturalForm)}
                      className="text-emerald-300 hover:text-white"
                      title="Ouvir natural"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-xs sm:text-sm text-white font-semibold">
                    {result.naturalForm}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/40 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Na Gíria / Rua
                    </span>
                    <button
                      type="button"
                      onClick={() => speakPhrase(result.slangForm)}
                      className="text-amber-300 hover:text-white"
                      title="Ouvir gíria"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-xs sm:text-sm text-amber-100 font-semibold">
                    {result.slangForm}
                  </div>
                </div>
              </div>

              {/* Synonyms / Antonyms */}
              {(result.synonyms?.length > 0 || result.antonyms?.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                      Sinônimos
                    </div>
                    <div className="text-xs text-neutral-200">
                      {result.synonyms?.length ? result.synonyms.join(' · ') : '—'}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                      Antônimos / Oposto
                    </div>
                    <div className="text-xs text-neutral-200">
                      {result.antonyms?.length ? result.antonyms.join(' · ') : '—'}
                    </div>
                  </div>
                </div>
              )}

              {/* Examples */}
              {Array.isArray(result.examples) && result.examples.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Exemplos Reais em Uso
                  </div>
                  {result.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-2xl bg-neutral-900/70 border border-neutral-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-sky-300">
                          {ex.style}
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-white mt-0.5">
                          {ex.phrase}
                        </div>
                        <div className="text-xs text-neutral-400 mt-0.5">
                          {ex.translation}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakPhrase(ex.phrase)}
                        className="p-2 rounded-xl bg-neutral-950 border border-neutral-800 text-sky-300 hover:text-white shrink-0"
                        title="Ouvir frase"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
