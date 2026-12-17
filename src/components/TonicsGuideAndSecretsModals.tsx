import React, { useState } from 'react';
import {
  HelpCircle,
  Sparkles,
  X,
  Mic,
  MicOff,
  Send,
  ArrowRight,
  Compass,
  Volume2,
  CheckCircle2,
  Wand2,
} from 'lucide-react';
import { Language, Personality } from '../data/i18n';
import { useVoiceInput } from '../hooks/useVoiceInput';
import {
  TONICS_HIDDEN_ABILITIES,
  TonicsHiddenAbilityItem,
} from '../utils/tonicsBible';
import { speakWithGeminiHumanVoice } from '../utils/geminiTts';
import { sfx } from '../utils/soundEffects';

export type GuideDestination =
  | { type: 'screen'; screen: 'dashboard' | 'voice_call' | 'quiz' | 'lessons' | 'chat' | 'progress' | 'arcade' | 'process_domain' | 'kids_study' | 'tony_dreams' | 'supremo'; arcadeMode?: 'survival' | 'turbo' | 'builder' | 'truefalse' | 'listening'; label: string }
  | { type: 'modal'; modal: 'settings' | 'memory' | 'bible' | 'login' | 'hidden_things' | 'menu' | 'dictionary' | 'tutorial'; label: string };

interface AppGuideSpot {
  id: string;
  keywords: string[];
  title: string;
  whereItIs: string;
  destination: GuideDestination;
}

const APP_GUIDE_MAP: AppGuideSpot[] = [
  {
    id: 'voice_call',
    keywords: ['voz', 'ligação', 'chamada', 'ao vivo', 'falar', 'inglês', 'conversar', 'telefone'],
    title: 'Chamada de Voz ao Vivo',
    whereItIs: 'Fica no cartão principal da esquerda no Painel ou no topo em "Voz ao Vivo" e também dentro do Menu.',
    destination: { type: 'screen', screen: 'voice_call', label: 'Abrir Voz ao Vivo' },
  },
  {
    id: 'arcade_builder',
    keywords: ['montar frase', 'construtor', 'ordem', 'palavras', 'voltar palavra', 'trocar frase'],
    title: 'Jogo: Construtor de Frases',
    whereItIs: 'Fica em Central de Jogos do Tonics -> Construtor de Frases. Lá você tem 10 vidas, 3 chances, botão Voltar Palavra, Limpar e Trocar Frase!',
    destination: { type: 'screen', screen: 'arcade', arcadeMode: 'builder', label: 'Ir para Construtor de Frases' },
  },
  {
    id: 'arcade_turbo',
    keywords: ['60 segundos', 'turbo', 'tempo', 'segundos', 'corrida', 'aumentar tempo'],
    title: 'Jogo: Corrida Turbo 60s+',
    whereItIs: 'Fica em Central de Jogos -> Corrida Turbo 60s+. Tem botão +15s para aumentar seu tempo e botão Outra Frase se tiver dúvida!',
    destination: { type: 'screen', screen: 'arcade', arcadeMode: 'turbo', label: 'Ir para Corrida Turbo' },
  },
  {
    id: 'arcade_truefalse',
    keywords: ['verdadeiro', 'falso', 'duelo', 'pegadinha'],
    title: 'Jogo: Duelo Verdadeiro ou Falso',
    whereItIs: 'Fica em Central de Jogos ou no Menu -> Jogos do Tonics -> Duelo Verdadeiro ou Falso (com níveis Fácil, Normal, Difícil e Hard).',
    destination: { type: 'screen', screen: 'arcade', arcadeMode: 'truefalse', label: 'Abrir Duelo Verdadeiro/Falso' },
  },
  {
    id: 'arcade_listening',
    keywords: ['escuta', 'ouvir áudio', 'pronúncia relâmpago', 'lento'],
    title: 'Jogo: Escuta & Pronúncia Relâmpago',
    whereItIs: 'Fica em Central de Jogos -> Escuta & Pronúncia Relâmpago, com áudio humano em velocidade normal ou lenta.',
    destination: { type: 'screen', screen: 'arcade', arcadeMode: 'listening', label: 'Abrir Escuta Relâmpago' },
  },
  {
    id: 'arcade_all',
    keywords: ['jogo', 'jogos', 'arcade', 'sobrevivência', 'vidas', 'fácil', 'normal', 'difícil', 'hard'],
    title: 'Central de Jogos (5 Modos · 10 Vidas)',
    whereItIs: 'Fica no cartão vermelho "Central de Jogos do Tonics" no Painel ou no Menu lateral, com os níveis Fácil, Normal, Difícil e Hard.',
    destination: { type: 'screen', screen: 'arcade', label: 'Abrir Central de Jogos' },
  },
  {
    id: 'progress',
    keywords: ['evolução', 'pasta', 'nível', 'progresso', 'falta', 'fiz', 'resultado', 'meta', 'semana', 'meses', 'ano'],
    title: 'Pasta de Evolução',
    whereItIs: 'Fica no cartão "Pasta de Evolução" do Painel ou no Menu lateral. Mostra tudo o que você já fez, o que falta melhorar e o veredito do seu prazo!',
    destination: { type: 'screen', screen: 'progress', label: 'Abrir Pasta de Evolução' },
  },
  {
    id: 'quiz',
    keywords: ['quiz', 'perguntas', 'alternativas', 'a b c d'],
    title: 'Quiz Interativo A-D',
    whereItIs: 'Fica no cartão verde "Quiz" do Painel ou no menu superior.',
    destination: { type: 'screen', screen: 'quiz', label: 'Abrir Quiz' },
  },
  {
    id: 'lessons',
    keywords: ['lição', 'lições', 'aulas', 'fases'],
    title: 'Lições Guiadas',
    whereItIs: 'Fica no cartão azul "Lições" do Painel ou no menu superior.',
    destination: { type: 'screen', screen: 'lessons', label: 'Abrir Lições' },
  },
  {
    id: 'chat',
    keywords: ['chat', 'escrever', 'texto', 'perguntar', 'web', 'pesquisar'],
    title: 'Chat Inteligente & Pesquisa Web',
    whereItIs: 'Fica no cartão âmbar "Chat" do Painel ou no menu superior.',
    destination: { type: 'screen', screen: 'chat', label: 'Abrir Chat' },
  },
  {
    id: 'process_domain',
    keywords: ['orion', 'processo', 'separar', 'certas e erradas', 'domínio'],
    title: 'Domínio de Processos Orion',
    whereItIs: 'Fica no cartão "Domínio de Processos Orion" no Painel ou "Orion Lab" no Menu.',
    destination: { type: 'screen', screen: 'process_domain', label: 'Abrir Domínio Orion' },
  },
  {
    id: 'settings',
    keywords: ['configuração', 'configurações', 'idioma', 'trocar voz', 'câmera', 'microfone', 'login', 'google', 'apple', 'conta', 'privacidade', 'velocidade', 'som'],
    title: 'Configurações (Idioma, Voz, Câmera e Conta)',
    whereItIs: 'Fica no botão de Engrenagem no canto superior direito da tela.',
    destination: { type: 'modal', modal: 'settings', label: 'Abrir Configurações' },
  },
  {
    id: 'memory',
    keywords: ['memória', 'backup', 'exportar', 'importar', 'lembrar'],
    title: 'Memória Persistente Orion',
    whereItIs: 'Fica no ícone discreto de Cérebro no canto superior direito ou dentro do Menu em "Memória Orion".',
    destination: { type: 'modal', modal: 'memory', label: 'Abrir Memória Orion' },
  },
  {
    id: 'bible',
    keywords: ['bíblia', 'biblia', 'regras', 'comandos', 'histórico', 'tarefas'],
    title: 'Bíblia do Tonics & Tarefas',
    whereItIs: 'Fica dentro do Menu lateral em "Bíblia do Tonics" e na lista "Tarefas de Prática por Nível".',
    destination: { type: 'modal', modal: 'bible', label: 'Abrir Bíblia do Tonics' },
  },
  {
    id: 'hidden_things',
    keywords: ['não sabia', 'nao sabia', 'segredo', 'surpresa', 'funções'],
    title: 'Tonics coisas que você não sabia',
    whereItIs: 'Fica no Menu lateral e no Painel principal para descobrir funções avançadas do Tonics.',
    destination: { type: 'modal', modal: 'hidden_things', label: 'Abrir Coisas que Você Não Sabia' },
  },
  {
    id: 'kids_study',
    keywords: ['criança', 'criancas', 'crianças', 'infantil', '3 anos', 'filho', 'filha', 'alfabeto', 'estudo de criança'],
    title: 'Estudo para Crianças (3 anos ao Nível Completo)',
    whereItIs: 'Fica no cartão "Estudo para Crianças" do Painel, no Menu lateral e nas Tarefas de Prática.',
    destination: { type: 'screen', screen: 'kids_study', label: 'Abrir Estudo para Crianças' },
  },
  {
    id: 'tony_dreams',
    keywords: ['sonho', 'sonhos', 'objetivo', 'objetivos', 'conquista', 'conquistar', 'meta', 'metas', 'análise diária', 'plano de vida', 'tarefas tony'],
    title: 'Tarefas Tony: Sonhos, Objetivos & Conquistas',
    whereItIs: 'Fica no cartão "Tarefas Tony: Sonhos & Conquistas" do Painel Principal e no Menu lateral. Mostra o que falta conquistar e uma análise diferente todo dia!',
    destination: { type: 'screen', screen: 'tony_dreams', label: 'Abrir Sonhos & Conquistas' },
  },
  {
    id: 'supremo',
    keywords: ['supremo', '3d', 'olho', 'puxada de olho', 'quebrado', 'barulho', 'consertar', 'conserto', 'técnico', 'zoom', 'defeito', 'escrevendo'],
    title: 'Supremo: Visão de Olho, Som, Zoom & Reparo 3D',
    whereItIs: 'Fica no cartão "Supremo: Olho, Som & 3D" do Painel Principal, no Menu e em Coisas que Você Não Sabia!',
    destination: { type: 'screen', screen: 'supremo', label: 'Abrir Supremo 3D' },
  },
  {
    id: 'onde_parou',
    keywords: ['parei', 'parou', 'onde parei', 'retomar', 'continuar', 'checkpoint', 'guardado', 'ponto', 'plano'],
    title: 'Onde Você Parou & Plano de Retomada',
    whereItIs: 'Fica no topo de Tarefas (Menu) e no topo de Aprendizado/Lições! O plano sobe em cima mostrando onde você parou, o que falta fazer e um botão para retomar direto.',
    destination: { type: 'screen', screen: 'lessons', label: 'Ir para Aprendizado & Plano' },
  },
  {
    id: '12_idiomas',
    keywords: ['idiomas', 'italiano', 'alemão', 'chinês', 'mandarim', 'coreano', 'árabe', 'russo', 'hindi', 'espanhol', 'francês', 'japonês', 'língua', 'qualquer idioma', 'gíria', 'giria', 'formal'],
    title: 'Todos os Idiomas do Mundo & Estilo (Gíria / Natural / Formal)',
    whereItIs: 'Fica nas Configurações (Engrenagem) para escolher qualquer idioma do planeta e o jeito que o Tony fala com você (inclusive Gírias)!',
    destination: { type: 'modal', modal: 'settings', label: 'Escolher Idioma e Estilo' },
  },
  {
    id: 'dicionario',
    keywords: ['dicionário', 'dicionario', 'significado', 'tradução', 'gíria', 'sinônimo', 'soletrar', 'palavra'],
    title: 'Dicionário Universal em Todos os Idiomas',
    whereItIs: 'Fica no Painel Principal, no Menu e no Chat! Mostra tradução, fonética, soletração, formal, natural e gírias.',
    destination: { type: 'modal', modal: 'dictionary', label: 'Abrir Dicionário Universal' },
  },
  {
    id: 'tutorial',
    keywords: ['tutorial', 'como funciona', 'guia inicial', 'explicação', 'aprender usar', 'login'],
    title: 'Tutorial Completo do Tonics & Login',
    whereItIs: 'Abre automaticamente ao fazer Login ou pelo botão "Tutorial" no Menu e Painel!',
    destination: { type: 'modal', modal: 'tutorial', label: 'Abrir Tutorial Completo' },
  },
];

interface TonicsGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentScreen: string;
  targetLanguage: Language;
  explanationLanguage: Language;
  personality: Personality;
  voiceName: string;
  gender: 'M' | 'F';
  soundEnabled: boolean;
  onNavigate: (dest: GuideDestination) => void;
  onRecordGuideUse: (query: string) => void;
}

export const TonicsGuideModal: React.FC<TonicsGuideModalProps> = ({
  isOpen,
  onClose,
  currentScreen,
  targetLanguage,
  explanationLanguage,
  personality,
  voiceName,
  gender,
  soundEnabled,
  onNavigate,
  onRecordGuideUse,
}) => {
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState<string>(
    'Esqueceu onde fica alguma coisa no app? Me fala ou escreve o que você procura que eu te lembro na hora e já te levo direto para lá!'
  );
  const [matchedSpots, setMatchedSpots] = useState<AppGuideSpot[]>(APP_GUIDE_MAP.slice(0, 4));
  const [loadingAi, setLoadingAi] = useState(false);

  const speakGuide = (text: string) => {
    void speakWithGeminiHumanVoice({
      text,
      voiceName,
      language: explanationLanguage,
      personality,
      gender,
      playbackRate: 1.05,
      soundEnabled,
    });
  };

  const handleSearch = async (rawQuery: string) => {
    const clean = rawQuery.trim();
    if (!clean) return;
    sfx.magic();
    onRecordGuideUse(clean);

    const norm = clean.toLowerCase();
    const hits = APP_GUIDE_MAP.filter((spot) =>
      spot.keywords.some((kw) => norm.includes(kw)) ||
      spot.title.toLowerCase().includes(norm)
    );

    if (hits.length > 0) {
      setMatchedSpots(hits.slice(0, 4));
      const spokenText =
        hits.length === 1
          ? `Eu te falo! ${hits[0].title}: ${hits[0].whereItIs} Toque no botão abaixo para ir direto agora.`
          : `Achei ${hits.length} lugares para você! O principal é ${hits[0].title}: ${hits[0].whereItIs}`;
      setAnswer(spokenText);
      speakGuide(spokenText);
      return;
    }

    // Fallback to live AI with full app awareness
    setLoadingAi(true);
    try {
      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `[DÚVIDA DO USUÁRIO SOBRE ONDE FICA NO APP — Comando "Tonics você não lembra mais eu te falo"]: O usuário está na tela "${currentScreen}" e perguntou: "${clean}". Explique em 2 frases simples exatamente onde fica no app e como usar.`,
          history: [],
          targetLanguage,
          explanationLanguage,
          personality,
          currentScreen,
        }),
      });
      const data = await resp.json();
      const reply =
        data?.reply ||
        'Você encontra todos os módulos no Menu no canto superior direito ou nos cartões do Painel Principal!';
      setAnswer(reply);
      setMatchedSpots(APP_GUIDE_MAP.slice(0, 4));
      speakGuide(reply);
    } catch {
      const fallback =
        'Você pode acessar qualquer tela pelo botão Menu no canto superior direito ou escolher nos botões rápidos abaixo!';
      setAnswer(fallback);
      setMatchedSpots(APP_GUIDE_MAP.slice(0, 4));
      speakGuide(fallback);
    } finally {
      setLoadingAi(false);
    }
  };

  const voice = useVoiceInput({
    language: explanationLanguage,
    onFinalTranscript: (spoken) => {
      setQuery(spoken);
      void handleSearch(spoken);
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="tonics-modal-pop bg-[#101319] border border-sky-500/40 rounded-3xl p-5 sm:p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-sky-500/20 text-sky-300 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold font-display text-white">
                Tonics você não lembra mais eu te falo
              </h3>
              <p className="text-[11px] text-sky-300/80">
                Acesso total à tela · Só aparece quando você tiver dúvida
              </p>
            </div>
          </div>
          <button
            type="button"
            data-sfx="nav"
            onClick={() => {
              sfx.nav();
              onClose();
            }}
            className="p-2 rounded-full bg-neutral-900 text-neutral-300 hover:text-white"
            aria-label="Fechar guia"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Ask by text or voice */}
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleSearch(query);
            }}
            placeholder="Ex: Onde fica o jogo de montar frase? / Onde tá minha evolução?"
            className="flex-1 bg-neutral-950 border border-neutral-800 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400"
          />
          <button
            type="button"
            data-sfx="voice"
            onClick={() => {
              sfx.voice();
              voice.toggleListening();
            }}
            className={`px-3 rounded-2xl border flex items-center justify-center ${
              voice.isListening
                ? 'bg-red-600 border-red-400 text-white animate-pulse'
                : 'bg-neutral-900 border-neutral-700 text-sky-300 hover:border-sky-400'
            }`}
            title="Perguntar falando"
          >
            {voice.isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
          <button
            type="button"
            data-sfx="send"
            disabled={loadingAi}
            onClick={() => void handleSearch(query)}
            className="px-3.5 rounded-2xl bg-sky-400 hover:bg-sky-300 text-black font-bold text-xs flex items-center gap-1 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Achar</span>
          </button>
        </div>

        {/* Quick doubt chips */}
        <div className="flex flex-wrap gap-1.5">
          {[
            'Onde estão os jogos?',
            'Supremo 3D & Conserto',
            'Sonhos e objetivos',
            'Minha pasta de evolução',
            'Mudar voz / câmera',
          ].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setQuery(chip);
                void handleSearch(chip);
              }}
              className="px-2.5 py-1 rounded-full bg-neutral-900 border border-neutral-800 hover:border-sky-400 text-[11px] text-neutral-300 hover:text-white"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Answer card */}
        <div className="bg-sky-950/30 border border-sky-500/30 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-sky-300 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Tonics responde:</span>
            </span>
            <button
              type="button"
              onClick={() => speakGuide(answer)}
              className="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-200 text-[11px] font-bold flex items-center gap-1"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Ouvir</span>
            </button>
          </div>
          <p className="text-xs sm:text-sm text-neutral-100 leading-relaxed">
            {loadingAi ? 'Procurando na tela para você...' : answer}
          </p>
        </div>

        {/* Direct one-tap jumps */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Levar Você Direto Para Lá
          </div>
          <div className="space-y-1.5">
            {matchedSpots.map((spot) => (
              <button
                key={spot.id}
                type="button"
                data-sfx="magic"
                onClick={() => {
                  sfx.magic();
                  onClose();
                  onNavigate(spot.destination);
                }}
                className="tonics-card-float w-full p-3 rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-sky-400 text-left flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{spot.title}</div>
                  <div className="text-[11px] text-neutral-400 line-clamp-1">{spot.whereItIs}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 text-[11px] font-bold flex items-center gap-1 shrink-0">
                  <span>{spot.destination.label}</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface HiddenThingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedIds: string[];
  onTriggerAbility: (item: TonicsHiddenAbilityItem) => void;
}

export const HiddenThingsModal: React.FC<HiddenThingsModalProps> = ({
  isOpen,
  onClose,
  completedIds,
  onTriggerAbility,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="tonics-modal-pop bg-[#101218] border border-purple-500/40 rounded-3xl p-5 sm:p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold font-display text-white">
                Tonics coisas que você não sabia
              </h3>
              <p className="text-xs text-purple-300/80">
                Descubra tudo o que o Tonics faz além do básico e pratique com um toque!
              </p>
            </div>
          </div>
          <button
            type="button"
            data-sfx="nav"
            onClick={() => {
              sfx.nav();
              onClose();
            }}
            className="p-2 rounded-full bg-neutral-900 text-neutral-300 hover:text-white"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TONICS_HIDDEN_ABILITIES.map((item) => {
            const done = completedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="tonics-card-float p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 hover:border-purple-400/70 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                      Tarefa Secreta
                    </span>
                    {done && (
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Testado
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-extrabold text-white leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  data-sfx="magic"
                  onClick={() => {
                    sfx.magic();
                    onClose();
                    onTriggerAbility(item);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/50 text-purple-200 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Praticar Agora</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
