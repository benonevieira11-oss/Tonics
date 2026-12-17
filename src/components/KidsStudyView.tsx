import React, { useState, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  Baby,
  Sparkles,
  Volume2,
  Mic,
  MicOff,
  CheckCircle2,
  XCircle,
  Send,
  RefreshCw,
  Award,
  BookOpen,
  Star,
} from 'lucide-react';
import { CharacterStage, CharacterMood, CharacterPose } from './CharacterStage';
import { Language, Personality } from '../data/i18n';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { speakWithGeminiHumanVoice } from '../utils/geminiTts';
import { sfx } from '../utils/soundEffects';

export type KidsAgeStage = '3-4' | '5-6' | '7-9' | '10-12' | 'completo';

interface KidsLessonCard {
  title: string;
  lessonText: string;
  magicWord: string;
  pronunciationTip: string;
  activityQuestion: string;
  options: string[];
  correctAnswer: string;
  encouragement: string;
}

interface KidsStudyViewProps {
  targetLanguage: Language;
  explanationLanguage: Language;
  personality: Personality;
  gender: 'M' | 'F';
  voiceName: string;
  soundEnabled: boolean;
  onBack: () => void;
  onActivityDone: (detail: string, isCorrect: boolean) => void;
  onOpenVoiceCall: () => void;
}

const AGE_STAGES: Array<{
  id: KidsAgeStage;
  emoji: string;
  label: string;
  desc: string;
}> = [
  { id: '3-4', emoji: '👶', label: '3 a 4 anos', desc: 'Cores, sons, bichinhos e contar até 10' },
  { id: '5-6', emoji: '🧸', label: '5 a 6 anos', desc: 'Alfabeto, sílabas, formas e primeiras palavras' },
  { id: '7-9', emoji: '🚀', label: '7 a 9 anos', desc: 'Leitura, contas, natureza e idiomas' },
  { id: '10-12', emoji: '🧠', label: '10 a 12 anos', desc: 'Lógica, ciências, histórias e fluência' },
  { id: 'completo', emoji: '🌟', label: 'Nível Completo', desc: 'Conhecimento sem limites e desafios avançados!' },
];

const KIDS_TOPICS: Array<{ id: string; emoji: string; label: string }> = [
  { id: 'Alfabeto e Leitura', emoji: '🔤', label: 'Alfabeto & Leitura' },
  { id: 'Números e Matemática', emoji: '🔢', label: 'Números & Matemática' },
  { id: 'Cores, Formas e Arte', emoji: '🎨', label: 'Cores & Formas' },
  { id: 'Animais e Natureza', emoji: '🦁', label: 'Animais & Natureza' },
  { id: 'Idiomas para Crianças', emoji: '🌍', label: 'Idiomas Divertidos' },
  { id: 'Espaço, Dinossauros e Ciências', emoji: '🚀', label: 'Espaço & Ciências' },
  { id: 'Histórias e Criatividade', emoji: '📖', label: 'Histórias & Imaginação' },
  { id: 'Música e Sons', emoji: '🎵', label: 'Música & Sons' },
  { id: 'Lógica, Memória e Emoções', emoji: '🧩', label: 'Memória & Lógica' },
  { id: 'Tudo sem limites', emoji: '✨', label: 'Qualquer Assunto' },
];

const KIDS_TAP_WORDS = [
  '🌈 Arco-íris!',
  '🦁 Leão corajoso!',
  '🚀 Foguete espacial!',
  '🎨 Pincel mágico!',
  '⭐ Estrela brilhante!',
  '🦋 Borboleta azul!',
  '🎵 Música alegre!',
  '🐬 Golfinho esperto!',
  '📚 Super leitor!',
  '🦖 Dinossauro amigo!',
  '🌻 Girassol feliz!',
  '🧩 Gênio mirim!',
  '🎈 Balão voador!',
  '🍎 Maçã vermelha!',
  '🐶 Cachorrinho fofo!',
  '🌙 Lua prateada!',
  '⚡ Super energia!',
  '🎓 Futuro campeão!',
  '🍓 Morango doce!',
  '🪐 Planeta Saturno!',
  '🎉 Parabéns!',
  '💡 Ideia genial!',
  '🐢 Tartaruga sábia!',
  '🎸 Som incrível!',
];

const FALLBACK_LESSONS: Record<KidsAgeStage, KidsLessonCard> = {
  '3-4': {
    title: 'A Cor da Alegria e o Leãozinho!',
    lessonText:
      'O sol e a juba do leão brilhante têm a cor AMARELA! Quando falamos em inglês, amarelo é Yellow! Vamos contar 1, 2, 3 leõezinhos felizes!',
    magicWord: 'Yellow = Amarelo 🦁☀️',
    pronunciationTip: 'Fale bem alegre: "IÉ-lou"!',
    activityQuestion: 'Qual é a cor do Sol brilhante em inglês?',
    options: ['Yellow (Amarelo)', 'Blue (Azul)', 'Green (Verde)'],
    correctAnswer: 'Yellow (Amarelo)',
    encouragement: 'Uauuu! Você acertou igual uma estrelinha brilhante!',
  },
  '5-6': {
    title: 'Sílabas Mágicas & Animais Amigos!',
    lessonText:
      'A letra B junto com a letra O forma BO, e com LA forma BOLA! E um cachorrinho fofo em inglês se chama Dog!',
    magicWord: 'BO + LA = BOLA · Dog = Cachorro 🐶⚽',
    pronunciationTip: 'Repita juntinho: "Bó-la" e "Dóg"!',
    activityQuestion: 'Qual palavra juntando as sílabas CA + SA forma?',
    options: ['CASA', 'BOLA', 'PATO'],
    correctAnswer: 'CASA',
    encouragement: 'Mandou super bem! Você já está lendo como um foguete!',
  },
  '7-9': {
    title: 'Aventura no Sistema Solar & Contas!',
    lessonText:
      'Nosso planeta Terra gira ao redor do Sol! Se um foguete dá 4 voltas na Lua de manhã e 5 voltas à tarde, somando tudo dá 9 voltas espaciais!',
    magicWord: '4 + 5 = 9 · Earth = Terra 🚀🌍',
    pronunciationTip: 'Em inglês, Planeta Terra se pronuncia "Ârth"!',
    activityQuestion: 'Se você tem 4 estrelas e ganha mais 5 estrelas, quantas ficam?',
    options: ['9 estrelas', '7 estrelas', '11 estrelas'],
    correctAnswer: '9 estrelas',
    encouragement: 'Genial! Matemática e ciências na ponta da língua!',
  },
  '10-12': {
    title: 'Por que o Céu é Azul e Fluência Real!',
    lessonText:
      'A luz do Sol mistura todas as cores do arco-íris, mas a luz azul se espalha mais pelo ar da atmosfera! Em inglês, dizemos: "The sky is blue because light scatters".',
    magicWord: 'Scatters = Se espalha · Atmosphere = Atmosfera 🔬🌤️',
    pronunciationTip: 'Pronuncie com calma: "The sky is blue"!',
    activityQuestion: 'Qual cor da luz solar mais se espalha no céu durante o dia?',
    options: ['Luz Azul', 'Luz Preta', 'Luz Marrom'],
    correctAnswer: 'Luz Azul',
    encouragement: 'Incrível! Você já pensa como um cientista bilíngue!',
  },
  completo: {
    title: 'Desafio Completo: Criatividade & Conhecimento Universal!',
    lessonText:
      'No Nível Completo, misturamos raciocínio lógico, expressão oral e idiomas: saber explicar uma ideia complexa com palavras simples é sinal de domínio real!',
    magicWord: 'Curiosity unlocks the universe = A curiosidade abre o universo 🌟🧠',
    pronunciationTip: 'Fale com firmeza: "Kiú-ri-ó-si-ti"!',
    activityQuestion: 'O que significa dizer que o conhecimento não tem limites?',
    options: [
      'Que podemos aprender e conectar qualquer assunto do mundo',
      'Que só existe uma matéria certa para estudar',
      'Que não devemos fazer perguntas novas',
    ],
    correctAnswer: 'Que podemos aprender e conectar qualquer assunto do mundo',
    encouragement: 'Nível Completo dominado! Pode pedir QUALQUER tema que o Tonics entrega!',
  },
};

export const KidsStudyView: React.FC<KidsStudyViewProps> = ({
  targetLanguage,
  explanationLanguage,
  personality,
  gender,
  voiceName,
  soundEnabled,
  onBack,
  onActivityDone,
  onOpenVoiceCall,
}) => {
  const [ageStage, setAgeStage] = useState<KidsAgeStage>('5-6');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([
    'Alfabeto e Leitura',
    'Animais e Natureza',
  ]);
  const [customTopic, setCustomTopic] = useState('');
  const [lesson, setLesson] = useState<KidsLessonCard>(FALLBACK_LESSONS['5-6']);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [starsCount, setStarsCount] = useState(0);
  const [mood, setMood] = useState<CharacterMood>('happy');
  const [pose, setPose] = useState<CharacterPose>('wave_arm');
  const [tapCue, setTapCue] = useState<string | null>(null);
  const [tapBubble, setTapBubble] = useState<string | null>(null);

  const recentTitlesRef = useRef<string[]>([]);
  const usedTapWordsRef = useRef<Set<string>>(new Set());

  const speakKids = useCallback(
    (text: string) => {
      void speakWithGeminiHumanVoice({
        text,
        voiceName,
        language: explanationLanguage,
        personality,
        gender,
        playbackRate: ageStage === '3-4' ? 0.96 : 1.03,
        soundEnabled,
      });
    },
    [voiceName, explanationLanguage, personality, gender, ageStage, soundEnabled]
  );

  const handleTapKidsAvatar = () => {
    sfx.magic();
    const available = KIDS_TAP_WORDS.filter((w) => !usedTapWordsRef.current.has(w));
    const pool = available.length > 0 ? available : KIDS_TAP_WORDS;
    if (available.length === 0) {
      usedTapWordsRef.current.clear();
    }
    const word = pool[Math.floor(Math.random() * pool.length)];
    usedTapWordsRef.current.add(word);

    const poses: CharacterPose[] = [
      'wave_arm',
      'celebrate',
      'grimace',
      'peek_glasses',
      'point_arm',
      'surprised',
    ];
    const nextPose = poses[usedTapWordsRef.current.size % poses.length];
    setPose(nextPose);
    setMood(nextPose === 'grimace' ? 'grimace' : nextPose === 'celebrate' ? 'celebrate' : 'happy');
    setTapCue(word);
    setTapBubble(word);
    speakKids(word.replace(/[^\p{L}\p{N}\s!?.,]/gu, ''));

    window.setTimeout(() => {
      setPose('idle');
      setMood('happy');
    }, 1800);
  };

  const toggleTopic = (topicId: string) => {
    sfx.select();
    setSelectedTopics((prev) =>
      prev.includes(topicId)
        ? prev.length > 1
          ? prev.filter((t) => t !== topicId)
          : prev
        : [...prev, topicId]
    );
  };

  const generateKidsLesson = async (
    overrideAge: KidsAgeStage = ageStage,
    overrideTopics: string[] = selectedTopics,
    overrideCustom: string = customTopic
  ) => {
    sfx.magic();
    setLoadingLesson(true);
    setSelectedAnswer(null);
    setMood('happy');
    setPose('point_arm');

    try {
      const resp = await fetch('/api/kids-study', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ageGroup: overrideAge,
          topics: overrideTopics,
          customTopic: overrideCustom.trim(),
          targetLanguage,
          explanationLanguage,
          personality,
          recentPrompts: recentTitlesRef.current.slice(-15),
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.title && data?.lessonText && Array.isArray(data?.options) && data.options.length >= 2) {
          const card: KidsLessonCard = {
            title: String(data.title),
            lessonText: String(data.lessonText),
            magicWord: String(data.magicWord || ''),
            pronunciationTip: String(data.pronunciationTip || ''),
            activityQuestion: String(data.activityQuestion || 'Qual é a resposta certa?'),
            options: data.options.map((o: any) => String(o)),
            correctAnswer: String(data.correctAnswer || data.options[0]),
            encouragement: String(data.encouragement || 'Muito bem! Você brilhou!'),
          };
          recentTitlesRef.current = [...recentTitlesRef.current.slice(-15), card.title];
          setLesson(card);
          setLoadingLesson(false);
          setPose('wave_arm');
          speakKids(`${card.title}. ${card.lessonText} ${card.activityQuestion}`);
          return;
        }
      }
    } catch {
      // fallback cleanly below
    }

    const fallback = FALLBACK_LESSONS[overrideAge] || FALLBACK_LESSONS['5-6'];
    setLesson(fallback);
    setLoadingLesson(false);
    setPose('wave_arm');
    speakKids(`${fallback.title}. ${fallback.lessonText}`);
  };

  const handleAnswer = (opt: string) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(opt);
    const right = opt.trim().toLowerCase() === lesson.correctAnswer.trim().toLowerCase();
    onActivityDone(
      `Estudo Infantil (${ageStage}) · ${lesson.title}: "${opt}"`,
      right
    );

    if (right) {
      sfx.success();
      setStarsCount((s) => s + 1);
      setMood('celebrate');
      setPose('celebrate');
      speakKids(lesson.encouragement);
    } else {
      sfx.error();
      setMood('empathy');
      setPose('facepalm');
      speakKids(`Quase lá! A resposta certa era ${lesson.correctAnswer}. Vamos tentar outra tarefa legal!`);
    }
  };

  const voice = useVoiceInput({
    language: explanationLanguage,
    onFinalTranscript: (spoken) => {
      setCustomTopic(spoken);
      void generateKidsLesson(ageStage, selectedTopics, spoken);
    },
  });

  return (
    <div className="tonics-screen-enter max-w-4xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button
          type="button"
          data-sfx="nav"
          onClick={() => {
            sfx.nav();
            onBack();
          }}
          className="px-4 py-2 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-300 hover:text-white flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/50 text-amber-300 text-xs font-extrabold flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-current" />
            <span>{starsCount} Estrelas</span>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-pink-500/15 border border-pink-400/50 text-pink-300 text-xs font-bold flex items-center gap-1.5">
            <Baby className="w-4 h-4" />
            <span>3 anos → Nível Completo</span>
          </div>
        </div>
      </div>

      {/* Hero + Interactive Avatar (Every tap gives a different word!) */}
      <div className="bg-gradient-to-br from-pink-950/35 via-neutral-900/90 to-sky-950/35 border border-pink-500/35 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
        <div className="shrink-0">
          <CharacterStage
            gender={gender}
            personality={personality}
            mood={mood}
            pose={pose}
            reactionCue={tapCue}
            speechBubble={tapBubble}
            size="sm"
            onTap={handleTapKidsAvatar}
          />
          <div className="text-[10px] text-center text-pink-200/80 mt-1">
            Toque no avatar: cada toque é uma palavra diferente!
          </div>
        </div>

        <div className="space-y-2 text-center sm:text-left">
          <span className="text-[11px] font-bold uppercase tracking-widest text-pink-300">
            Estudo Para Crianças · Sem Limites de Conhecimento
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-display text-white">
            Escolha a Idade e o que Aprender
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            Dos 3 anos até o Nível Completo! Escolha os assuntos abaixo ou fale/digite qualquer tema do universo que o Tonics cria a tarefa mágica na hora.
          </p>
        </div>
      </div>

      {/* Step 1: Age Stage Selector */}
      <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-5 space-y-3">
        <div className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">
          1. Escolha a Fase / Idade (3 anos ao Nível Completo)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {AGE_STAGES.map((stage) => {
            const active = ageStage === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  sfx.select();
                  setAgeStage(stage.id);
                }}
                className={`tonics-card-float p-3 rounded-2xl border text-left transition ${
                  active
                    ? 'bg-pink-500/20 border-pink-400 text-white shadow-lg'
                    : 'bg-neutral-950/70 border-neutral-800 text-neutral-400 hover:border-neutral-600 hover:text-white'
                }`}
              >
                <div className="text-lg">{stage.emoji}</div>
                <div className="text-xs font-extrabold mt-1">{stage.label}</div>
                <div className="text-[10px] opacity-80 leading-tight mt-0.5">{stage.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Topics & Unlimited Custom Prompt */}
      <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-5 space-y-4">
        <div className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">
          2. Escolha o que a Criança Quer Aprender (ou digite qualquer coisa!)
        </div>

        <div className="flex flex-wrap gap-2">
          {KIDS_TOPICS.map((topic) => {
            const active = selectedTopics.includes(topic.id);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => toggleTopic(topic.id)}
                className={`px-3 py-2 rounded-2xl border text-xs font-bold flex items-center gap-1.5 transition ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-600'
                }`}
              >
                <span>{topic.emoji}</span>
                <span>{topic.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex flex-1 gap-2">
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void generateKidsLesson();
              }}
              placeholder="Ou peça qualquer tema livre: dinossauros, tabuada, inglês, espaço, robôs..."
              className="flex-1 bg-neutral-950 border border-neutral-800 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none focus:border-pink-400"
            />
            <button
              type="button"
              data-sfx="voice"
              onClick={() => {
                sfx.voice();
                voice.toggleListening();
              }}
              className={`px-3.5 rounded-2xl border flex items-center justify-center ${
                voice.isListening
                  ? 'bg-red-600 border-red-400 text-white animate-pulse'
                  : 'bg-neutral-950 border-neutral-700 text-pink-300 hover:border-pink-400'
              }`}
              title="Falar o assunto pelo microfone"
            >
              {voice.isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>
          </div>
          <button
            type="button"
            data-sfx="magic"
            disabled={loadingLesson}
            onClick={() => void generateKidsLesson()}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-amber-400 hover:opacity-95 text-black font-black text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 shadow-lg"
          >
            {loadingLesson ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{loadingLesson ? 'Criando...' : 'Gerar Tarefa Mágica'}</span>
          </button>
        </div>
      </div>

      {/* Step 3: Active Kids Lesson & Interactive Activity */}
      <div className="tonics-card-float bg-neutral-900/90 border border-emerald-500/35 rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Tarefa Infantil · Fase {AGE_STAGES.find((s) => s.id === ageStage)?.label}</span>
            </span>
            <h3 className="text-xl sm:text-2xl font-black font-display text-white">
              {lesson.title}
            </h3>
          </div>

          <button
            type="button"
            data-sfx="voice"
            onClick={() =>
              speakKids(`${lesson.title}. ${lesson.lessonText}. ${lesson.activityQuestion}`)
            }
            className="px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/30 font-bold text-xs flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>Ouvir Explicação</span>
          </button>
        </div>

        <p className="text-sm sm:text-base text-neutral-100 leading-relaxed bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4">
          {lesson.lessonText}
        </p>

        {lesson.magicWord && (
          <div className="rounded-2xl bg-amber-500/15 border border-amber-400/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase text-amber-300">
                Palavra / Ideia Mágica
              </div>
              <div className="text-base font-black text-white">{lesson.magicWord}</div>
              {lesson.pronunciationTip && (
                <div className="text-xs text-amber-200/80 mt-0.5">{lesson.pronunciationTip}</div>
              )}
            </div>
            <button
              type="button"
              data-sfx="voice"
              onClick={() => speakKids(lesson.magicWord)}
              className="px-3.5 py-2 rounded-xl bg-amber-400 text-black font-bold text-xs flex items-center gap-1.5 shrink-0 self-start sm:self-center"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Ouvir Palavra</span>
            </button>
          </div>
        )}

        {/* Interactive Challenge */}
        <div className="space-y-3 pt-2 border-t border-neutral-800">
          <div className="text-sm font-extrabold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-pink-400" />
            <span>Desafio: {lesson.activityQuestion}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {lesson.options.map((opt, idx) => {
              const isChosen = selectedAnswer === opt;
              const isExpected =
                opt.trim().toLowerCase() === lesson.correctAnswer.trim().toLowerCase();
              let style =
                'bg-neutral-950 border-neutral-800 hover:border-pink-400 text-white';
              if (selectedAnswer !== null) {
                if (isExpected) {
                  style = 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold';
                } else if (isChosen) {
                  style = 'bg-red-500/20 border-red-400 text-red-200';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={selectedAnswer !== null}
                  onClick={() => handleAnswer(opt)}
                  className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-2 text-left transition ${style}`}
                >
                  <span>{opt}</span>
                  {selectedAnswer !== null && isExpected && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  {selectedAnswer === opt && !isExpected && (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedAnswer !== null && (
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 text-xs font-semibold text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                {selectedAnswer.trim().toLowerCase() ===
                lesson.correctAnswer.trim().toLowerCase()
                  ? lesson.encouragement
                  : `Resposta certa: ${lesson.correctAnswer} — vamos para a próxima!`}
              </span>
              <button
                type="button"
                data-sfx="magic"
                onClick={() => void generateKidsLesson()}
                className="px-4 py-2 rounded-full bg-emerald-400 text-black font-extrabold text-xs flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Nova Tarefa Infantil</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            data-sfx="magic"
            onClick={() => void generateKidsLesson()}
            className="px-4 py-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingLesson ? 'animate-spin' : ''}`} />
            <span>Outro Desafio</span>
          </button>

          <button
            type="button"
            data-sfx="voice"
            onClick={() => {
              sfx.voice();
              onOpenVoiceCall();
            }}
            className="px-4 py-2 rounded-full bg-sky-500/20 border border-sky-400/50 text-sky-200 hover:bg-sky-500/30 text-xs font-bold flex items-center gap-1.5"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Conversar ao Vivo Sobre Esse Tema</span>
          </button>
        </div>
      </div>
    </div>
  );
};
