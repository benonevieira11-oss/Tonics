import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  X,
  UserCheck,
  Lock,
  Volume2,
  Mic,
  Hand,
  BookA,
  Wrench,
  Baby,
  Target,
  Gamepad2,
  BookmarkCheck,
  Sparkles,
  LogIn,
  Globe,
} from 'lucide-react';
import { Language, Personality } from '../data/i18n';
import { speakWithGeminiHumanVoice } from '../utils/geminiTts';
import { sfx } from '../utils/soundEffects';

export type LoginModalTab = 'tutorial' | 'login';

interface TutorialStep {
  id: string;
  title: string;
  badge: string;
  summary: string;
  details: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const TONICS_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'idiomas_ilimitados',
    title: 'Fluente em Todos os Idiomas Sem Limites',
    badge: '12 Flagships + Qualquer Idioma',
    summary:
      'O Tonics (Tony) fala e ensina com clareza absoluta todos os idiomas do mundo — do Inglês e Japonês ao Grego, Turco ou qualquer língua que você digitar — sem travar e explicando pronúncia, tom, escrita e soletração.',
    details: [
      'Escolha como o Tony fala: Natural do dia a dia, Gírias de rua (no seu jeito), Formal ou Dicionário Completo.',
      'Ao pedir uma palavra ou frase, ele entrega como falar, tom nativo, escrita, soletração letra por letra e como decorar.',
    ],
    icon: Globe,
  },
  {
    id: 'sensor_toque',
    title: 'Sensor Físico de Toque & Agressão + Fala Instantânea',
    badge: 'Resposta Imediata',
    summary:
      'O Tonics sente qualquer toque na tela ou nele mesmo na hora! Toques leves dão cócegas e aproximam o avatar; sequências fortes ou golpes disparam defesa física imediata e voz instantânea sem atraso.',
    details: [
      'Detecta região tocada (cabeça, olhos, bochecha, boca, braço, corpo ou tela) e a intensidade do toque.',
      'Se sentir agressão (toques bruscos/rápidos), entra em postura de defesa e responde na hora com emoção real.',
    ],
    icon: Hand,
  },
  {
    id: 'dicionario_girias',
    title: 'Dicionário Universal & Modo Gírias',
    badge: 'Todos os Dicionários',
    summary:
      'Consulte qualquer palavra ou expressão do planeta por texto ou microfone. Veja lado a lado o significado real, forma Formal, Natural e Gíria de rua com áudio nativo.',
    details: [
      'Mostra fonética simplificada, sílaba forte, soletração completa, sinônimos e antônimos.',
      'Salve termos importantes direto na Memória Orion com um clique.',
    ],
    icon: BookA,
  },
  {
    id: 'voz_camera_nativa',
    title: 'Ligação de Voz ao Vivo & Leitura pela Câmera',
    badge: 'Voz Exclusiva 64ms',
    summary:
      'Converse como numa ligação real com câmera discreta frente/verso. A voz das telas iniciais nunca se mistura com a voz exclusiva do Chat ao Vivo.',
    details: [
      'Respeito especial automático para pessoas sêniores (60+) e proteção imediata ao detectar criança na câmera.',
      'Sinceridade nativa na pronúncia: identifica fala embolada ou cortada na hora.',
    ],
    icon: Mic,
  },
  {
    id: 'supremo_3d',
    title: 'Supremo: Olho, Som de Defeito, Zoom & Reparo 3D',
    badge: 'Diagnóstico Técnico Real',
    summary:
      'Lê sua puxada de olho e identifica o que está escrevendo pelo movimento. Ouve barulhos de defeitos, dá zoom automático onde está o erro real (sem inventar) e mostra o conserto em 3D.',
    details: [
      'Conversa com você naturalmente como um técnico experiente.',
      'Se interromper dizendo que não funciona enquanto ele explica, ele manda prestar atenção antes de continuar.',
    ],
    icon: Wrench,
  },
  {
    id: 'criancas_sonhos',
    title: 'Estudo Infantil (3+) & Sonhos Tony',
    badge: 'Vida Pessoal & Família',
    summary:
      'De crianças de 3 anos ao Nível Completo com qualquer assunto livre, além de uma tarefa dedicada aos seus sonhos pessoais e metas com análise diária inédita.',
    details: [
      'Estudo Infantil adapta vocabulário, tom e desafios visuais automaticamente para cada idade.',
      'Sonhos Tony acompanha o que falta conquistar dia após dia sem limites.',
    ],
    icon: Target,
  },
  {
    id: 'jogos_orion',
    title: '5 Jogos (10 Vidas), Domínio Orion & Quiz A-D',
    badge: 'Evolução Real',
    summary:
      'Pratique com Construtor de Frases, Corrida Turbo 60s+ (+15s extra), Duelo Verdadeiro/Falso, Escuta Relâmpago, Sobrevivência e separação Certas vs. Erradas.',
    details: [
      'Cada fase ajusta dificuldade automaticamente (Fácil, Normal, Difícil e Hard).',
      'Pasta de Evolução acompanha métricas reais de acertos e o veredito do seu prazo.',
    ],
    icon: Gamepad2,
  },
  {
    id: 'onde_parou_memoria',
    title: 'Onde Você Parou, Memória Orion & Bíblia',
    badge: 'Nunca Se Perca',
    summary:
      'O plano de retomada sobe sempre no topo de Tarefas e Aprendizado mostrando exatamente onde você parou e o que falta fazer.',
    details: [
      'Memória Orion guarda seus dados por categoria com backup/restauração em JSON.',
      'Comandos "Tonics você não lembra mais eu te falo" e "Coisas que você não sabia" deixam tudo acessível.',
    ],
    icon: BookmarkCheck,
  },
];

interface LoginTutorialModalProps {
  isOpen: boolean;
  initialTab?: LoginModalTab;
  onClose: () => void;
  activeConnectedUser: { email: string; name: string } | null;
  googleUser?: { email: string; name: string } | null;
  appleUser?: { email: string; name: string } | null;
  emailUser?: { email: string; name: string } | null;
  loginProvider: 'google' | 'apple' | 'email';
  setLoginProvider: (p: 'google' | 'apple' | 'email') => void;
  loginNameInput: string;
  setLoginNameInput: (v: string) => void;
  loginEmailInput: string;
  setLoginEmailInput: (v: string) => void;
  goalInput: string;
  setGoalInput: (v: string) => void;
  onConfirmLogin: () => void;
  explanationLanguage: Language;
  personality: Personality;
  voiceName: string;
  gender: 'M' | 'F';
  soundEnabled: boolean;
}

export const LoginTutorialModal: React.FC<LoginTutorialModalProps> = ({
  isOpen,
  initialTab = 'tutorial',
  onClose,
  activeConnectedUser,
  googleUser,
  appleUser,
  emailUser,
  loginProvider,
  setLoginProvider,
  loginNameInput,
  setLoginNameInput,
  loginEmailInput,
  setLoginEmailInput,
  goalInput,
  setGoalInput,
  onConfirmLogin,
  explanationLanguage,
  personality,
  voiceName,
  gender,
  soundEnabled,
}) => {
  const [tab, setTab] = useState<LoginModalTab>(initialTab);
  const [stepIdx, setStepIdx] = useState(0);

  if (!isOpen) return null;

  const step = TONICS_TUTORIAL_STEPS[stepIdx] || TONICS_TUTORIAL_STEPS[0];
  const StepIcon = step.icon;

  const speakTutorialStep = () => {
    sfx.magic();
    const script = `${step.title}. ${step.summary} ${step.details.join(' ')}`;
    void speakWithGeminiHumanVoice({
      text: script,
      voiceName,
      language: explanationLanguage,
      personality,
      gender,
      playbackRate: 1.06,
      soundEnabled,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="bg-[#0E1117] border border-neutral-800 rounded-3xl p-5 sm:p-6 max-w-xl w-full space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800/80 pb-3.5 gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white flex items-center gap-1 text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>
          <div className="text-center min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold font-display text-white truncate">
              {tab === 'tutorial' ? 'Como o Tonics Funciona' : 'Entrar na Conta Tonics'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-neutral-900 text-neutral-400 hover:text-white"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs: Tutorial First <-> Login */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-neutral-950 border border-neutral-800">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setTab('tutorial');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'tutorial'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>1. Tutorial Completo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setTab('login');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'login'
                ? 'bg-white text-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>2. Fazer Login</span>
          </button>
        </div>

        {tab === 'tutorial' ? (
          <div className="space-y-4">
            {/* Step Progress Dots & Counter */}
            <div className="flex items-center justify-between gap-2 text-xs text-neutral-400">
              <span className="font-bold text-emerald-300 tabular-nums">
                Função {stepIdx + 1} de {TONICS_TUTORIAL_STEPS.length}
              </span>
              <div className="flex items-center gap-1.5">
                {TONICS_TUTORIAL_STEPS.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setStepIdx(idx);
                    }}
                    className={`h-2 rounded-full transition-all ${
                      idx === stepIdx
                        ? 'w-6 bg-emerald-400'
                        : idx < stepIdx
                          ? 'w-2.5 bg-emerald-500/50'
                          : 'w-2.5 bg-neutral-700 hover:bg-neutral-500'
                    }`}
                    aria-label={s.title}
                  />
                ))}
              </div>
            </div>

            {/* Active Tutorial Feature Showcase */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-emerald-950/30 border border-neutral-800 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-400/15 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                    <StepIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      {step.badge}
                    </div>
                    <h4 className="text-base sm:text-lg font-black font-display text-white leading-snug">
                      {step.title}
                    </h4>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={speakTutorialStep}
                  className="px-2.5 py-1.5 rounded-xl bg-neutral-950 border border-neutral-700 text-emerald-300 hover:text-white text-xs font-bold flex items-center gap-1 shrink-0"
                  title="Ouvir explicação"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Ouvir</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">
                {step.summary}
              </p>

              <div className="space-y-2 pt-1">
                {step.details.map((d, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800/80 text-xs text-neutral-300 leading-relaxed"
                  >
                    {d}
                  </div>
                ))}
              </div>
            </div>

            {/* Quick All-Functions Selector Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {TONICS_TUTORIAL_STEPS.map((s, idx) => {
                const IconComp = s.icon;
                const active = idx === stepIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setStepIdx(idx);
                    }}
                    className={`p-2 rounded-xl border text-left transition flex items-center gap-2 ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-400/60 text-white'
                        : 'bg-neutral-950 border-neutral-800/90 text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                    <span className="text-[10px] font-bold truncate">
                      {s.title.split(':')[0].split(' ')[0]} {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Footer Controls */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="px-3.5 py-2.5 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-300 disabled:opacity-40 flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Anterior</span>
              </button>

              {stepIdx < TONICS_TUTORIAL_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => Math.min(TONICS_TUTORIAL_STEPS.length - 1, i + 1))}
                  className="px-4 py-2.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white flex items-center gap-1"
                >
                  <span>Próximo tópico</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  sfx.magic();
                  setTab('login');
                }}
                className="px-4 py-2.5 rounded-full bg-white text-black font-extrabold text-xs hover:bg-neutral-200 transition flex items-center gap-1.5"
              >
                <span>Ir para Login</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Profile Summary Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-neutral-900 via-neutral-900 to-emerald-950/30 border border-neutral-800 flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-400/20 border border-emerald-400/40 text-emerald-300 font-black text-lg flex items-center justify-center shrink-0">
                {activeConnectedUser ? (
                  activeConnectedUser.name.slice(0, 1).toUpperCase()
                ) : (
                  <UserCheck className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold text-white truncate">
                  {activeConnectedUser ? activeConnectedUser.name : 'Conectar ao Tonics'}
                </div>
                <div className="text-xs text-neutral-400 truncate">
                  {activeConnectedUser
                    ? activeConnectedUser.email
                    : 'Salve seu objetivo, memória e nível com segurança'}
                </div>
              </div>
            </div>

            {/* Provider Selector */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Escolha o método de acesso
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'google' as const, label: 'Google', badge: 'G', connected: Boolean(googleUser) },
                  { id: 'apple' as const, label: 'Apple ID', badge: '', connected: Boolean(appleUser) },
                  { id: 'email' as const, label: 'E-mail', badge: '@', connected: Boolean(emailUser) },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setLoginProvider(p.id);
                      const existing =
                        p.id === 'google' ? googleUser : p.id === 'apple' ? appleUser : emailUser;
                      if (existing) {
                        setLoginNameInput(existing.name);
                        setLoginEmailInput(existing.email);
                      }
                    }}
                    className={`p-3 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                      loginProvider === p.id
                        ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-lg shadow-emerald-950/30'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-full bg-white text-black font-black text-xs flex items-center justify-center">
                      {p.badge}
                    </span>
                    <span className="text-xs font-bold">{p.label}</span>
                    {p.connected && (
                      <span className="text-[9px] font-bold text-emerald-300">Ativa</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Inputs */}
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs text-neutral-400 mb-1 font-semibold">
                  Seu nome
                </label>
                <input
                  type="text"
                  value={loginNameInput}
                  onChange={(e) => setLoginNameInput(e.target.value)}
                  placeholder="Como quer ser chamado(a)?"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1 font-semibold">
                  E-mail ({loginProvider === 'google' ? 'Google' : loginProvider === 'apple' ? 'Apple ID' : 'Pessoal'})
                </label>
                <input
                  type="email"
                  value={loginEmailInput}
                  onChange={(e) => setLoginEmailInput(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-400"
                />
              </div>
              <div>
                <label className="block text-xs text-emerald-300 mb-1 font-semibold">
                  O que você quer que o Tonics faça por você?
                </label>
                <textarea
                  rows={2}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  placeholder="Ex: Treinar conversação todo dia, aprender gírias ou conversar sobre qualquer assunto..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-400 resize-none"
                />
              </div>
            </div>

            <div className="bg-emerald-950/30 border border-emerald-500/25 rounded-2xl p-3 flex items-center gap-2.5 text-[11px] text-emerald-200/90">
              <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Dados e chave protegidos exclusivamente no servidor proxy privado.</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => setTab('tutorial')}
                className="sm:w-auto px-4 py-3 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-300 hover:text-white transition flex items-center justify-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Ver Tutorial</span>
              </button>
              <button
                type="button"
                onClick={onConfirmLogin}
                className="flex-1 py-3.5 rounded-full bg-white text-black font-bold text-sm hover:bg-neutral-200 transition shadow-lg"
              >
                Confirmar e Entrar Agora
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
