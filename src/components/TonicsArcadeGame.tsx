import React, { useState, useEffect, useCallback } from 'react';
import {
  Heart,
  Zap,
  Award,
  RotateCcw,
  Play,
  ShieldAlert,
  Trophy,
  CheckCircle2,
  XCircle,
  Volume2,
  Mic,
  MicOff,
  ArrowLeft,
  Timer,
  Puzzle,
  Flame,
  RefreshCw,
  Undo2,
  PlusCircle,
  Scale,
  Headphones,
  Eraser,
  Music,
  VolumeX,
  Shirt,
} from 'lucide-react';
import { CharacterStage, CharacterMood, CharacterPose } from './CharacterStage';
import { Language, Personality } from '../data/i18n';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { speakWithGeminiHumanVoice } from '../utils/geminiTts';
import {
  sfx,
  startArcadeMusic,
  stopArcadeMusic,
  setArcadeMusicLevel,
} from '../utils/soundEffects';
import {
  ArcadeGameMode,
  ArcadeCategory,
  ARCADE_20_GAMES,
  THEMED_CHALLENGES,
  PAIR_SETS_POOL,
  SPELLING_POOL,
  SPEAKING_POOL,
  MYSTERY_CURIOSITY_TEASERS,
  PairSet,
  SpellingItem,
  SpeakingItem,
} from '../data/arcadeCatalog';

export type { ArcadeGameMode };

export type ArcadeDifficulty = 'facil' | 'normal' | 'dificil' | 'hard';

const MAX_LIVES = 5;

interface TonicsArcadeGameProps {
  targetLanguage: Language;
  explanationLanguage: Language;
  personality: Personality;
  gender: 'M' | 'F';
  voiceName?: string;
  soundEnabled?: boolean;
  initialMode?: ArcadeGameMode;
  initialDifficulty?: ArcadeDifficulty;
  onOpenAvatarStudio?: () => void;
  onBack: () => void;
  onScoreEarned: (score: number) => void;
  onAnswerResult?: (isCorrect: boolean, detail: string) => void;
}

interface ArcadeChallenge {
  question: string;
  answer: string;
  options: string[];
  explanation: string;
  difficulty: 1 | 2 | 3 | 4;
}

interface BuilderChallenge {
  promptPt: string;
  targetWords: string[];
  explanation: string;
  difficulty: 1 | 2 | 3 | 4;
}

interface TrueFalseChallenge {
  statement: string;
  isTrue: boolean;
  correction: string;
  difficulty: 1 | 2 | 3 | 4;
}

interface ListeningChallenge {
  spokenPhrase: string;
  questionPt: string;
  answer: string;
  options: string[];
  explanation: string;
  difficulty: 1 | 2 | 3 | 4;
}

const DIFFICULTY_META: Record<
  ArcadeDifficulty,
  {
    label: string;
    tier: 1 | 2 | 3 | 4;
    startLevel: number;
    badgeClass: string;
    desc: string;
  }
> = {
  facil: {
    label: 'Fácil',
    tier: 1,
    startLevel: 1,
    badgeClass: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300',
    desc: 'Palavras e frases curtas do dia a dia (Nível 1+)',
  },
  normal: {
    label: 'Normal',
    tier: 2,
    startLevel: 4,
    badgeClass: 'bg-sky-500/20 border-sky-400/60 text-sky-300',
    desc: 'Conversas reais e ritmo equilibrado (Nível 4+)',
  },
  dificil: {
    label: 'Difícil',
    tier: 3,
    startLevel: 8,
    badgeClass: 'bg-amber-500/20 border-amber-400/60 text-amber-300',
    desc: 'Frases longas e expressões avançadas (Nível 8+)',
  },
  hard: {
    label: 'Hard',
    tier: 4,
    startLevel: 12,
    badgeClass: 'bg-rose-500/20 border-rose-400/60 text-rose-300',
    desc: 'Modo extremo: gírias nativas e desafio máximo (Nível 12+)',
  },
};

const ARCADE_POOL: Record<string, ArcadeChallenge[]> = {
  en: [
    { difficulty: 1, question: "Como se diz 'Olá' em inglês?", answer: "Hello", options: ["Hello", "Goodbye", "Please", "Thanks"], explanation: "Hello significa Olá." },
    { difficulty: 1, question: "Como se diz 'Obrigado' em inglês?", answer: "Thank you", options: ["Sorry", "Thank you", "Water", "Book"], explanation: "Thank you é obrigado." },
    { difficulty: 1, question: "Traduza a palavra 'Water':", answer: "Água", options: ["Fogo", "Água", "Terra", "Ar"], explanation: "Water significa Água." },
    { difficulty: 1, question: "Traduza a palavra 'Book':", answer: "Livro", options: ["Caneta", "Livro", "Mesa", "Cadeira"], explanation: "Book é Livro." },
    { difficulty: 2, question: "Traduza a palavra 'Friend':", answer: "Amigo", options: ["Inimigo", "Amigo", "Irmão", "Pai"], explanation: "Friend significa Amigo." },
    { difficulty: 2, question: "Traduza a palavra 'Always':", answer: "Sempre", options: ["Nunca", "Sempre", "Às vezes", "Agora"], explanation: "Always é Sempre." },
    { difficulty: 2, question: "Traduza 'Journey':", answer: "Jornada", options: ["Jornada", "Parada", "Sonho", "Noite"], explanation: "Journey significa Jornada." },
    { difficulty: 2, question: "Traduza 'Challenge':", answer: "Desafio", options: ["Facilidade", "Desafio", "Passeio", "Silêncio"], explanation: "Challenge é Desafio." },
    { difficulty: 3, question: "Traduza 'Breathtaking':", answer: "De tirar o fôlego", options: ["Comum", "De tirar o fôlego", "Chato", "Lento"], explanation: "Breathtaking é de tirar o fôlego." },
    { difficulty: 3, question: "Traduza 'Resilience':", answer: "Resiliência", options: ["Desistência", "Resiliência", "Medo", "Cansaço"], explanation: "Resilience é resiliência." },
    { difficulty: 3, question: "Traduza 'Masterpiece':", answer: "Obra-prima", options: ["Rascunho", "Obra-prima", "Erro", "Cópia"], explanation: "Masterpiece é obra-prima." },
    { difficulty: 3, question: "Traduza 'Opportunity':", answer: "Oportunidade", options: ["Azar", "Oportunidade", "Perda", "Atraso"], explanation: "Opportunity é oportunidade." },
    { difficulty: 4, question: "O que significa 'Break a leg'?", answer: "Boa sorte", options: ["Quebre a perna", "Boa sorte", "Corra rápido", "Pare agora"], explanation: "Expressão idiomática usada para desejar boa sorte!" },
    { difficulty: 4, question: "Traduza 'Piece of cake':", answer: "Muito fácil", options: ["Pedaço de bolo", "Muito fácil", "Comida cara", "Sem tempo"], explanation: "Piece of cake significa algo muito fácil (mamão com açúcar)." },
    { difficulty: 4, question: "Traduza 'Overwhelming':", answer: "Avassalador", options: ["Tranquilo", "Avassalador", "Pequeno", "Comum"], explanation: "Overwhelming é algo intenso/avassalador." },
    { difficulty: 4, question: "Traduza 'Practice makes perfect':", answer: "A prática leva à perfeição", options: ["A prática leva à perfeição", "A teoria é melhor", "Tentar não custa", "Desista cedo"], explanation: "Nível Hard concluído com glória!" },
  ],
  es: [
    { difficulty: 1, question: "Traduza 'Hola':", answer: "Olá", options: ["Olá", "Adeus", "Sim", "Não"], explanation: "Hola é Olá." },
    { difficulty: 1, question: "Traduza 'Gracias':", answer: "Obrigado", options: ["Obrigado", "Desculpa", "Por favor", "Água"], explanation: "Gracias é Obrigado." },
    { difficulty: 2, question: "Traduza 'Desafío':", answer: "Desafio", options: ["Desafio", "Presente", "Sombra", "Caminho"], explanation: "Desafío é Desafio." },
    { difficulty: 3, question: "Traduza 'Valiente':", answer: "Valente", options: ["Valente", "Covarde", "Fraco", "Lento"], explanation: "Valiente é Valente." },
    { difficulty: 4, question: "O que significa 'Estar en las nubes'?", answer: "Estar distraído", options: ["Estar distraído", "Voar alto", "Chover forte", "Dormir cedo"], explanation: "Estar nas nuvens = estar distraído/pensando longe." },
  ],
  fr: [
    { difficulty: 1, question: "Traduza 'Bonjour':", answer: "Olá", options: ["Olá", "Adeus", "Sim", "Obrigado"], explanation: "Bonjour é Olá / Bom dia." },
    { difficulty: 2, question: "Traduza 'Merci beaucoup':", answer: "Muito obrigado", options: ["Muito obrigado", "Com licença", "Até logo", "Desculpa"], explanation: "Merci beaucoup é muito obrigado." },
    { difficulty: 3, question: "Traduza 'Courageux':", answer: "Corajoso", options: ["Corajoso", "Medroso", "Lento", "Triste"], explanation: "Courageux é Corajoso." },
    { difficulty: 4, question: "O que significa 'Coup de foudre'?", answer: "Amor à primeira vista", options: ["Amor à primeira vista", "Raio no céu", "Tempestade", "Susto forte"], explanation: "Coup de foudre é paixão fulminante / amor à primeira vista." },
  ],
  ja: [
    { difficulty: 1, question: "Traduza 'Konnichiwa':", answer: "Olá", options: ["Olá", "Adeus", "Obrigado", "Água"], explanation: "Konnichiwa é Olá / Boa tarde." },
    { difficulty: 2, question: "Traduza 'Arigatou':", answer: "Obrigado", options: ["Obrigado", "Desculpa", "Por favor", "Sim"], explanation: "Arigatou significa Obrigado." },
    { difficulty: 3, question: "Traduza 'Ganbatte':", answer: "Força", options: ["Força", "Desista", "Pare", "Durma"], explanation: "Ganbatte é Força / Dê o seu melhor." },
    { difficulty: 4, question: "O que significa 'Nanakorobi yaoki'?", answer: "Cair sete vezes e levantar oito", options: ["Cair sete vezes e levantar oito", "Dormir cedo", "Vento forte", "Caminho curto"], explanation: "Provérbio japonês sobre resiliência infinita!" },
  ],
  pt: [
    { difficulty: 1, question: "Qual sinônimo de 'Alegre'?", answer: "Feliz", options: ["Feliz", "Triste", "Bravo", "Cansado"], explanation: "Feliz é sinônimo de alegre." },
    { difficulty: 2, question: "O que significa 'Persistência'?", answer: "Continuar tentando", options: ["Continuar tentando", "Desistência", "Preguiça", "Esquecimento"], explanation: "Persistência é continuar tentando." },
    { difficulty: 3, question: "O que é 'Resiliência'?", answer: "Superar dificuldades", options: ["Superar dificuldades", "Evitar desafios", "Dormir muito", "Desistir"], explanation: "Resiliência é se adaptar e superar desafios." },
    { difficulty: 4, question: "O que significa 'Água mole em pedra dura'?", answer: "Insistência vence obstáculos", options: ["Insistência vence obstáculos", "Chuva forte", "Pedra fraca", "Desistir rápido"], explanation: "Tanto bate até que fura: constância traz resultado!" },
  ],
  it: [
    { difficulty: 1, question: "Como se diz 'Olá' em italiano?", answer: "Ciao", options: ["Ciao", "Addio", "Acqua", "Libro"], explanation: "Ciao é Olá / Tchau informal em italiano." },
    { difficulty: 2, question: "Traduza 'Grazie mille':", answer: "Muito obrigado", options: ["Muito obrigado", "Com licença", "Por favor", "Boa noite"], explanation: "Grazie mille = Muito obrigado." },
    { difficulty: 3, question: "Traduza 'Coraggio':", answer: "Coragem", options: ["Coragem", "Medo", "Silêncio", "Espera"], explanation: "Coraggio significa Coragem." },
    { difficulty: 4, question: "O que significa 'In bocca al lupo'?", answer: "Boa sorte", options: ["Boa sorte", "Perigo real", "Fome de lobo", "Noite fria"], explanation: "Expressão italiana clássica para desejar boa sorte!" },
  ],
  de: [
    { difficulty: 1, question: "Como se diz 'Obrigado' em alemão?", answer: "Danke", options: ["Danke", "Hallo", "Bitte", "Wasser"], explanation: "Danke significa Obrigado." },
    { difficulty: 2, question: "Traduza 'Freund':", answer: "Amigo", options: ["Amigo", "Livro", "Casa", "Dia"], explanation: "Freund significa Amigo." },
    { difficulty: 3, question: "Traduza 'Erfolg':", answer: "Sucesso", options: ["Sucesso", "Atraso", "Dúvida", "Erro"], explanation: "Erfolg significa Sucesso." },
    { difficulty: 4, question: "O que significa 'Übung macht den Meister'?", answer: "A prática faz o mestre", options: ["A prática faz o mestre", "Dormir cedo ajuda", "Nunca mude nada", "Viajar é caro"], explanation: "Provérbio alemão: a prática leva à maestria!" },
  ],
  zh: [
    { difficulty: 1, question: "Como se diz 'Olá' em mandarim?", answer: "Nǐ hǎo (你好)", options: ["Nǐ hǎo (你好)", "Xièxie (谢谢)", "Zàijiàn (再见)", "Shuǐ (水)"], explanation: "Nǐ hǎo (你好) é Olá." },
    { difficulty: 2, question: "Traduza 'Xièxie (谢谢)':", answer: "Obrigado", options: ["Obrigado", "Por favor", "Desculpa", "Amigo"], explanation: "Xièxie significa Obrigado." },
    { difficulty: 3, question: "Traduza 'Jiāyóu (加油)':", answer: "Força / Vai com tudo", options: ["Força / Vai com tudo", "Até amanhã", "Estou cansado", "Sem pressa"], explanation: "Jiāyóu é o grito clássico de incentivo em chinês!" },
    { difficulty: 4, question: "O que significa 'Shú néng shēng qiǎo (熟能生巧)'?", answer: "A prática traz perfeição", options: ["A prática traz perfeição", "Chuva forte hoje", "Caminho longo", "Hora do jantar"], explanation: "Provérbio chinês sobre dominar com prática." },
  ],
  ko: [
    { difficulty: 1, question: "Como se diz 'Olá' em coreano?", answer: "Annyeonghaseyo (안녕하세요)", options: ["Annyeonghaseyo (안녕하세요)", "Gamsahamnida (감사합니다)", "Mul (물)", "Chaek (책)"], explanation: "Annyeonghaseyo é Olá educado." },
    { difficulty: 2, question: "Traduza 'Gamsahamnida (감사합니다)':", answer: "Obrigado", options: ["Obrigado", "Desculpa", "Olá", "Amigo"], explanation: "Gamsahamnida é Obrigado." },
    { difficulty: 3, question: "Traduza 'Hwaiting (화이팅)':", answer: "Força / Vamos lá", options: ["Força / Vamos lá", "Tchau", "Com fome", "Silêncio"], explanation: "Hwaiting! é incentivo energético na Coreia." },
    { difficulty: 4, question: "O que significa 'Chingu (친구)'?", answer: "Amigo da mesma idade", options: ["Amigo da mesma idade", "Professor rígido", "Comida picante", "Trem rápido"], explanation: "Chingu significa amigo próximo." },
  ],
  ar: [
    { difficulty: 1, question: "Como se diz 'Olá' em árabe?", answer: "Marhaban (مرحباً)", options: ["Marhaban (مرحباً)", "Shukran (شكراً)", "Maa (ماء)", "Naam (نعم)"], explanation: "Marhaban (مرحباً) significa Olá." },
    { difficulty: 2, question: "Traduza 'Shukran (شكراً)':", answer: "Obrigado", options: ["Obrigado", "Desculpa", "Por favor", "Boa noite"], explanation: "Shukran significa Obrigado." },
    { difficulty: 3, question: "Traduza 'Yalla (يلا)':", answer: "Vamos lá / Bora", options: ["Vamos lá / Bora", "Pare agora", "Estou dormindo", "Casa grande"], explanation: "Yalla significa Vamos lá!" },
    { difficulty: 4, question: "O que significa 'Sabah al-khair (صباح الخير)'?", answer: "Bom dia", options: ["Bom dia", "Boa viagem", "Até logo", "Muito caro"], explanation: "Sabah al-khair = Bom dia (manhã de bem)." },
  ],
  ru: [
    { difficulty: 1, question: "Como se diz 'Olá' em russo?", answer: "Privet (Привет)", options: ["Privet (Привет)", "Spasibo (Спасибо)", "Poka (Пока)", "Da (Да)"], explanation: "Privet é Olá em russo." },
    { difficulty: 2, question: "Traduza 'Spasibo (Спасибо)':", answer: "Obrigado", options: ["Obrigado", "Desculpa", "Por favor", "Água"], explanation: "Spasibo significa Obrigado." },
    { difficulty: 3, question: "Traduza 'Drug (Друг)':", answer: "Amigo", options: ["Amigo", "Inimigo", "Livro", "Chuva"], explanation: "Drug significa Amigo." },
    { difficulty: 4, question: "O que significa 'Molodets (Молодец)'?", answer: "Mandou bem / Parabéns", options: ["Mandou bem / Parabéns", "Estou perdido", "Feche a porta", "Sem tempo"], explanation: "Molodets é um super elogio russo!" },
  ],
  hi: [
    { difficulty: 1, question: "Como se diz 'Olá' em hindi?", answer: "Namaste (नमस्ते)", options: ["Namaste (नमस्ते)", "Dhanyavaad (धन्यवाद)", "Paani (पानी)", "Dost (दोस्त)"], explanation: "Namaste é a saudação clássica em hindi." },
    { difficulty: 2, question: "Traduza 'Dhanyavaad (धन्यवाद)':", answer: "Obrigado", options: ["Obrigado", "Desculpa", "Água", "Não"], explanation: "Dhanyavaad significa Obrigado." },
    { difficulty: 3, question: "Traduza 'Dost (दोस्त)':", answer: "Amigo", options: ["Amigo", "Livro", "Casa", "Estrada"], explanation: "Dost significa Amigo." },
    { difficulty: 4, question: "O que significa 'Shabash (शाबाश)'?", answer: "Muito bem / Bravo", options: ["Muito bem / Bravo", "Até amanhã", "Com fome", "Devagar"], explanation: "Shabash é usado para elogiar quem acertou!" },
  ],
};

const BUILDER_POOL: Record<string, BuilderChallenge[]> = {
  en: [
    { difficulty: 1, promptPt: 'Eu quero água por favor', targetWords: ['I', 'want', 'water', 'please'], explanation: 'I want water please = Eu quero água por favor.' },
    { difficulty: 1, promptPt: 'Bom dia meu amigo', targetWords: ['Good', 'morning', 'my', 'friend'], explanation: 'Good morning my friend.' },
    { difficulty: 1, promptPt: 'Eu gosto de música', targetWords: ['I', 'like', 'music'], explanation: 'I like music = Eu gosto de música.' },
    { difficulty: 2, promptPt: 'Onde fica a estação?', targetWords: ['Where', 'is', 'the', 'station'], explanation: 'Where is the station? = Onde fica a estação?' },
    { difficulty: 2, promptPt: 'Eu preciso ir agora', targetWords: ['I', 'need', 'to', 'go', 'now'], explanation: 'I need to go now = Eu preciso ir agora.' },
    { difficulty: 2, promptPt: 'Quanto custa este livro?', targetWords: ['How', 'much', 'is', 'this', 'book'], explanation: 'How much is this book?' },
    { difficulty: 3, promptPt: 'Eu estou aprendendo muito rápido', targetWords: ['I', 'am', 'learning', 'very', 'fast'], explanation: 'I am learning very fast!' },
    { difficulty: 3, promptPt: 'Você pode falar mais devagar?', targetWords: ['Could', 'you', 'speak', 'more', 'slowly'], explanation: 'Could you speak more slowly?' },
    { difficulty: 4, promptPt: 'Nunca desista dos seus sonhos', targetWords: ['Never', 'give', 'up', 'on', 'your', 'dreams'], explanation: 'Never give up on your dreams!' },
    { difficulty: 4, promptPt: 'A prática leva à fluência real todo dia', targetWords: ['Practice', 'leads', 'to', 'real', 'fluency', 'every', 'day'], explanation: 'Practice leads to real fluency every day!' },
  ],
  es: [
    { difficulty: 1, promptPt: 'Eu quero um café', targetWords: ['Quiero', 'un', 'café'], explanation: 'Quiero un café = Eu quero um café.' },
    { difficulty: 1, promptPt: 'Obrigado pela sua ajuda', targetWords: ['Gracias', 'por', 'tu', 'ayuda'], explanation: 'Gracias por tu ayuda!' },
    { difficulty: 2, promptPt: 'Muito prazer em te conhecer', targetWords: ['Mucho', 'gusto', 'en', 'conocerte'], explanation: 'Mucho gusto en conocerte!' },
    { difficulty: 2, promptPt: 'Onde fica o hotel?', targetWords: ['Dónde', 'está', 'el', 'hotel'], explanation: 'Dónde está el hotel?' },
    { difficulty: 3, promptPt: 'Eu falo espanhol todos os dias', targetWords: ['Hablo', 'español', 'todos', 'los', 'días'], explanation: 'Hablo español todos los días!' },
    { difficulty: 4, promptPt: 'Sempre seguimos aprendendo juntos hoje', targetWords: ['Siempre', 'seguimos', 'aprendiendo', 'mucho', 'juntos', 'hoy'], explanation: 'Siempre seguimos aprendiendo mucho juntos hoy!' },
  ],
  fr: [
    { difficulty: 1, promptPt: 'Eu gostaria de água', targetWords: ['Je', 'voudrais', 'de', "l'eau"], explanation: "Je voudrais de l'eau." },
    { difficulty: 1, promptPt: 'Muito obrigado meu amigo', targetWords: ['Merci', 'beaucoup', 'mon', 'ami'], explanation: 'Merci beaucoup mon ami.' },
    { difficulty: 2, promptPt: 'Como você está hoje?', targetWords: ['Comment', 'allez', 'vous', "aujourd'hui"], explanation: "Comment allez-vous aujourd'hui?" },
    { difficulty: 3, promptPt: 'Eu amo aprender novos idiomas', targetWords: ["J'aime", 'apprendre', 'de', 'nouvelles', 'langues'], explanation: "J'aime apprendre de nouvelles langues!" },
    { difficulty: 4, promptPt: 'Com prática diária você fala melhor', targetWords: ['Avec', 'de', 'la', 'pratique', 'tu', 'parles', 'mieux'], explanation: 'Avec de la pratique tu parles mieux!' },
  ],
  ja: [
    { difficulty: 1, promptPt: 'Bom dia amigo', targetWords: ['Ohayou', 'tomodachi'], explanation: 'Ohayou tomodachi = Bom dia amigo.' },
    { difficulty: 1, promptPt: 'Muito obrigado mesmo', targetWords: ['Doumo', 'arigatou', 'gozaimasu'], explanation: 'Doumo arigatou gozaimasu!' },
    { difficulty: 2, promptPt: 'Eu gosto de música', targetWords: ['Watashi', 'wa', 'ongaku', 'ga', 'suki'], explanation: 'Watashi wa ongaku ga suki!' },
    { difficulty: 3, promptPt: 'Vamos dar o nosso melhor hoje', targetWords: ['Kyou', 'mo', 'issho', 'ni', 'ganbarou'], explanation: 'Kyou mo issho ni ganbarou!' },
    { difficulty: 4, promptPt: 'Eu estudo japonês todos os dias', targetWords: ['Mainichi', 'nihongo', 'wo', 'benkyou', 'shiteimasu'], explanation: 'Mainichi nihongo wo benkyou shiteimasu!' },
  ],
  pt: [
    { difficulty: 1, promptPt: 'Eu gosto de aprender', targetWords: ['Eu', 'gosto', 'de', 'aprender'], explanation: 'Ordem direta clara!' },
    { difficulty: 2, promptPt: 'A prática traz confiança real', targetWords: ['A', 'prática', 'traz', 'confiança', 'real'], explanation: 'Excelente construção!' },
    { difficulty: 3, promptPt: 'Quem persiste sempre conquista objetivos', targetWords: ['Quem', 'persiste', 'sempre', 'conquista', 'objetivos'], explanation: 'Frase nível avançado!' },
    { difficulty: 4, promptPt: 'Cada segundo de treino melhora sua fluência', targetWords: ['Cada', 'segundo', 'de', 'treino', 'melhora', 'sua', 'fluência'], explanation: 'Frase nível hard!' },
  ],
  it: [
    { difficulty: 1, promptPt: 'Eu quero água por favor', targetWords: ['Voglio', 'acqua', 'per', 'favore'], explanation: 'Voglio acqua per favore.' },
    { difficulty: 2, promptPt: 'Onde fica o restaurante?', targetWords: ['Dove', 'si', 'trova', 'il', 'ristorante'], explanation: 'Dove si trova il ristorante?' },
    { difficulty: 3, promptPt: 'Eu amo aprender italiano hoje', targetWords: ['Amo', 'imparare', "l'italiano", 'oggi'], explanation: "Amo imparare l'italiano oggi!" },
    { difficulty: 4, promptPt: 'Com prática constante falamos muito bem', targetWords: ['Con', 'pratica', 'costante', 'parliamo', 'molto', 'bene'], explanation: 'Con pratica costante parliamo molto bene!' },
  ],
  de: [
    { difficulty: 1, promptPt: 'Bom dia meu amigo', targetWords: ['Guten', 'Morgen', 'mein', 'Freund'], explanation: 'Guten Morgen mein Freund.' },
    { difficulty: 2, promptPt: 'Eu quero água por favor', targetWords: ['Ich', 'möchte', 'Wasser', 'bitte'], explanation: 'Ich möchte Wasser bitte.' },
    { difficulty: 3, promptPt: 'Eu aprendo alemão todos os dias', targetWords: ['Ich', 'lerne', 'jeden', 'Tag', 'Deutsch'], explanation: 'Ich lerne jeden Tag Deutsch!' },
    { difficulty: 4, promptPt: 'Nunca desista dos seus grandes objetivos', targetWords: ['Gib', 'niemals', 'deine', 'großen', 'Ziele', 'auf'], explanation: 'Gib niemals deine großen Ziele auf!' },
  ],
  zh: [
    { difficulty: 1, promptPt: 'Eu quero água', targetWords: ['Wǒ', 'yào', 'shuǐ'], explanation: 'Wǒ yào shuǐ = Eu quero água.' },
    { difficulty: 2, promptPt: 'Muito obrigado meu amigo', targetWords: ['Xièxie', 'nǐ', 'wǒ', 'de', 'péngyou'], explanation: 'Xièxie nǐ wǒ de péngyou!' },
    { difficulty: 3, promptPt: 'Eu gosto de aprender chinês', targetWords: ['Wǒ', 'xǐhuan', 'xuéxí', 'Zhōngwén'], explanation: 'Wǒ xǐhuan xuéxí Zhōngwén!' },
    { difficulty: 4, promptPt: 'Praticar todos os dias traz progresso', targetWords: ['Měitiān', 'liànxí', 'dài', 'lái', 'jìnbù'], explanation: 'Měitiān liànxí dài lái jìnbù!' },
  ],
  ko: [
    { difficulty: 1, promptPt: 'Por favor dê água', targetWords: ['Mul', 'juseyo'], explanation: 'Mul juseyo = Por favor, água.' },
    { difficulty: 2, promptPt: 'Eu gosto de música', targetWords: ['Jeoneun', 'eumageul', 'joahaeyo'], explanation: 'Jeoneun eumageul joahaeyo!' },
    { difficulty: 3, promptPt: 'Vamos treinar coreano hoje', targetWords: ['Oneul', 'hangugeo', 'yeonseuphaeyo'], explanation: 'Oneul hangugeo yeonseuphaeyo!' },
    { difficulty: 4, promptPt: 'Se praticar sempre você fala bem', targetWords: ['Maeil', 'yeonseuphamyeon', 'jal', 'malhaeyo'], explanation: 'Maeil yeonseuphamyeon jal malhaeyo!' },
  ],
  ar: [
    { difficulty: 1, promptPt: 'Eu quero água por favor', targetWords: ['Uridu', 'maa', 'min', 'fadlak'], explanation: 'Uridu maa min fadlak.' },
    { difficulty: 2, promptPt: 'Onde fica o hotel?', targetWords: ['Ayna', 'al-funduq', 'al-an'], explanation: 'Ayna al-funduq al-an?' },
    { difficulty: 3, promptPt: 'Eu amo aprender árabe hoje', targetWords: ['Uhibbu', 'taallum', 'al-arabiyya', 'al-yawm'], explanation: 'Uhibbu taallum al-arabiyya al-yawm!' },
    { difficulty: 4, promptPt: 'A prática diária leva ao sucesso', targetWords: ['Al-mumarasa', 'al-yawmiyya', 'taqudu', 'lil-najah'], explanation: 'Al-mumarasa al-yawmiyya taqudu lil-najah!' },
  ],
  ru: [
    { difficulty: 1, promptPt: 'Eu quero água por favor', targetWords: ['Ya', 'khochu', 'vody', 'pozhaluysta'], explanation: 'Ya khochu vody pozhaluysta.' },
    { difficulty: 2, promptPt: 'Onde fica a estação?', targetWords: ['Gde', 'nakhoditsya', 'vokzal'], explanation: 'Gde nakhoditsya vokzal?' },
    { difficulty: 3, promptPt: 'Eu gosto de aprender russo', targetWords: ['Mne', 'nravitsya', 'uchit', 'russkiy'], explanation: 'Mne nravitsya uchit russkiy!' },
    { difficulty: 4, promptPt: 'Treinar todo dia traz fluência real', targetWords: ['Trenirovka', 'kazhdyy', 'den', 'daet', 'rezultat'], explanation: 'Trenirovka kazhdyy den daet rezultat!' },
  ],
  hi: [
    { difficulty: 1, promptPt: 'Eu quero água por favor', targetWords: ['Mujhe', 'paani', 'chahiye', 'kripaya'], explanation: 'Mujhe paani chahiye kripaya.' },
    { difficulty: 2, promptPt: 'Como você está hoje?', targetWords: ['Aaj', 'aap', 'kaise', 'hain'], explanation: 'Aaj aap kaise hain?' },
    { difficulty: 3, promptPt: 'Eu gosto de aprender hindi', targetWords: ['Mujhe', 'Hindi', 'seekhna', 'pasand', 'hai'], explanation: 'Mujhe Hindi seekhna pasand hai!' },
    { difficulty: 4, promptPt: 'A prática diária traz sucesso real', targetWords: ['Rozana', 'abhyas', 'se', 'safalta', 'milti', 'hai'], explanation: 'Rozana abhyas se safalta milti hai!' },
  ],
};

const TRUE_FALSE_POOL: Record<string, TrueFalseChallenge[]> = {
  en: [
    { difficulty: 1, statement: "'Good night' é usado principalmente ao se despedir à noite.", isTrue: true, correction: "Correto! Ao chegar à noite usa-se 'Good evening', e ao sair/dormir 'Good night'." },
    { difficulty: 1, statement: "'Library' em inglês significa 'Livraria' onde se compram livros.", isTrue: false, correction: "Falso! 'Library' é Biblioteca; livraria é 'Bookstore'." },
    { difficulty: 2, statement: "A palavra 'Actually' significa 'Atualmente' em português.", isTrue: false, correction: "Falso amigo clássico! 'Actually' significa 'Na verdade'; atualmente é 'Currently'." },
    { difficulty: 2, statement: "'I am looking forward to it' expressa expectativa animada por algo.", isTrue: true, correction: "Verdadeiro! Significa 'Estou ansioso por isso / mal posso esperar'." },
    { difficulty: 3, statement: "Em inglês, 'Push' na porta significa 'Puxar'.", isTrue: false, correction: "Falso! 'Push' significa Empurrar; Puxar é 'Pull'." },
    { difficulty: 3, statement: "'Pretend' significa 'Fingir' e não 'Pretender'.", isTrue: true, correction: "Verdadeiro! 'Pretend' = fingir; pretender/planejar é 'Intend'." },
    { difficulty: 4, statement: "'Bite the bullet' significa desistir de uma tarefa difícil.", isTrue: false, correction: "Falso! Significa enfrentar com coragem algo difícil ou inevitável." },
    { difficulty: 4, statement: "'Once in a blue moon' quer dizer algo que acontece muito raramente.", isTrue: true, correction: "Verdadeiro! Equivale a 'de vez em nunca' em português." },
  ],
  es: [
    { difficulty: 1, statement: "'Embarazada' em espanhol significa 'Envergonhada'.", isTrue: false, correction: "Falso! 'Embarazada' significa Grávida; envergonhada é 'Avergonzada'." },
    { difficulty: 2, statement: "'Todavía' em espanhol significa 'Ainda'.", isTrue: true, correction: "Verdadeiro! 'Todavía no' = ainda não." },
    { difficulty: 3, statement: "'Exquisito' em espanhol significa 'Estranho ou esquisito'.", isTrue: false, correction: "Falso! 'Exquisito' significa delicioso, refinado ou excelente." },
    { difficulty: 4, statement: "'Tomar el pelo' é uma gíria para brincar/zoar com alguém.", isTrue: true, correction: "Verdadeiro! Significa tirar sarro / fazer pegadinha com alguém." },
  ],
  fr: [
    { difficulty: 1, statement: "'Merci beaucoup' significa 'Muito obrigado'.", isTrue: true, correction: "Verdadeiro! Expressão clássica de agradecimento." },
    { difficulty: 2, statement: "'Attendre' em francês significa 'Atender ao telefone'.", isTrue: false, correction: "Falso! 'Attendre' significa Esperar." },
    { difficulty: 3, statement: "'Tu me manques' significa 'Eu sinto sua falta'.", isTrue: true, correction: "Verdadeiro! Literalmente 'você faz falta para mim'." },
    { difficulty: 4, statement: "'Poser un lapin' significa comprar um coelho de estimação.", isTrue: false, correction: "Falso! Significa dar um bolo / não aparecer a um encontro." },
  ],
  ja: [
    { difficulty: 1, statement: "'Arigatou gozaimasu' é uma forma educada de agradecer.", isTrue: true, correction: "Verdadeiro! É o agradecimento polido padrão em japonês." },
    { difficulty: 2, statement: "'Sumimasen' só serve para pedir desculpas após errar feio.", isTrue: false, correction: "Falso! Também é muito usado como 'com licença' ou para chamar alguém." },
    { difficulty: 3, statement: "'Otsukaresama' é dito ao reconhecer o esforço de alguém no trabalho.", isTrue: true, correction: "Verdadeiro! Expressão essencial no Japão pelo esforço do dia." },
    { difficulty: 4, statement: "'Baka' é um elogio formal respeitoso para chefes.", isTrue: false, correction: "Falso! 'Baka' significa bobo/idiota — nunca use com chefes!" },
  ],
  pt: [
    { difficulty: 1, statement: "'Mas' indica oposição e 'Mais' indica quantidade.", isTrue: true, correction: "Verdadeiro! 'Quero ir, mas não posso' vs 'Quero mais água'." },
    { difficulty: 2, statement: "A palavra 'Exceção' se escreve com SS no lugar do Ç.", isTrue: false, correction: "Falso! A grafia correta é 'Exceção' (com X, C e Ç)." },
    { difficulty: 3, statement: "'A fim de' (separado) significa propósito/objetivo.", isTrue: true, correction: "Verdadeiro! 'Afim' junto indica afinidade." },
    { difficulty: 4, statement: "'Ratificar' e 'Retificar' têm exatamente o mesmo sentido.", isTrue: false, correction: "Falso! Ratificar é confirmar; Retificar é corrigir." },
  ],
  it: [
    { difficulty: 1, statement: "'Grazie' em italiano significa 'Por favor'.", isTrue: false, correction: "Falso! 'Grazie' é Obrigado; por favor é 'Per favore'." },
    { difficulty: 2, statement: "'Salire' em italiano significa 'Subir', não sair.", isTrue: true, correction: "Verdadeiro! 'Salire' é subir; sair é 'Uscire'." },
    { difficulty: 3, statement: "'Burro' em italiano significa 'Manteiga'.", isTrue: true, correction: "Verdadeiro! Cuidado para não confundir na padaria!" },
    { difficulty: 4, statement: "'Prendere in giro' significa elogiar com formalidade.", isTrue: false, correction: "Falso! Significa tirar sarro / brincar com alguém." },
  ],
  de: [
    { difficulty: 1, statement: "'Danke schön' significa 'Muito obrigado' em alemão.", isTrue: true, correction: "Verdadeiro! Expressão clássica de gratidão." },
    { difficulty: 2, statement: "'Gift' em alemão significa 'Presente'.", isTrue: false, correction: "Falso! 'Gift' em alemão significa Veneno; presente é 'Geschenk'." },
    { difficulty: 3, statement: "'Bekommen' significa 'Receber / Conseguir', não ficar.", isTrue: true, correction: "Verdadeiro! Ficar é 'Werden'." },
    { difficulty: 4, statement: "'Tomaten auf den Augen haben' significa não enxergar algo óbvio.", isTrue: true, correction: "Verdadeiro! Expressão idiomática bem-humorada!" },
  ],
  zh: [
    { difficulty: 1, statement: "'Nǐ hǎo' (你好) é uma saudação usada para dizer Olá.", isTrue: true, correction: "Verdadeiro! Saudação básica essencial do mandarim." },
    { difficulty: 2, statement: "'Xièxie' (谢谢) significa 'Tchau até mais'.", isTrue: false, correction: "Falso! 'Xièxie' é Obrigado; tchau é 'Zàijiàn'." },
    { difficulty: 3, statement: "Os tons em mandarim mudam o significado da palavra.", isTrue: true, correction: "Verdadeiro! Por exemplo, mā (mãe) vs mǎ (cavalo)." },
    { difficulty: 4, statement: "'Mǎmǎhūhū' (马马虎虎) significa 'mais ou menos'.", isTrue: true, correction: "Verdadeiro! Expressão super popular no dia a dia." },
  ],
  ko: [
    { difficulty: 1, statement: "'Gamsahamnida' é usada para agradecer educadamente.", isTrue: true, correction: "Verdadeiro! É a forma educada padrão de agradecer." },
    { difficulty: 2, statement: "'Annyeong' é usada apenas com chefes e desconhecidos.", isTrue: false, correction: "Falso! 'Annyeong' isolado é informal (entre amigos); educado é 'Annyeonghaseyo'." },
    { difficulty: 3, statement: "'Juseyo' no final da frase funciona como 'por favor, me dê'.", isTrue: true, correction: "Verdadeiro! Muito útil em lojas e restaurantes." },
    { difficulty: 4, statement: "'Nunchi' (눈치) significa a habilidade social de ler o clima/pessoas.", isTrue: true, correction: "Verdadeiro! Conceito cultural muito importante na Coreia." },
  ],
  ar: [
    { difficulty: 1, statement: "O árabe é escrito e lido da direita para a esquerda.", isTrue: true, correction: "Verdadeiro! As letras correm da direita para a esquerda." },
    { difficulty: 2, statement: "'Shukran' significa 'Não tenho certeza'.", isTrue: false, correction: "Falso! 'Shukran' significa Obrigado." },
    { difficulty: 3, statement: "'Inshallah' expressa esperança de que algo aconteça.", isTrue: true, correction: "Verdadeiro! Muito usada no dia a dia." },
    { difficulty: 4, statement: "'Maa as-salama' significa 'Vá em paz / Até logo'.", isTrue: true, correction: "Verdadeiro! Despedida clássica e gentil." },
  ],
  ru: [
    { difficulty: 1, statement: "'Privet' (Привет) é uma saudação amigável para 'Oi'.", isTrue: true, correction: "Verdadeiro! Usada entre amigos e conhecidos." },
    { difficulty: 2, statement: "'Da' (Да) em russo significa 'Não'.", isTrue: false, correction: "Falso! 'Da' significa Sim; Não é 'Nyet'." },
    { difficulty: 3, statement: "'Pozhaluysta' serve tanto para 'Por favor' quanto para 'De nada'.", isTrue: true, correction: "Verdadeiro! Palavra super versátil do russo." },
    { difficulty: 4, statement: "O alfabeto russo (cirílico) tem letras idênticas ao latim com sons diferentes, como 'P' que soa 'R'.", isTrue: true, correction: "Verdadeiro! Em russo 'Р' tem som de R." },
  ],
  hi: [
    { difficulty: 1, statement: "'Namaste' serve tanto para cumprimentar quanto se despedir com respeito.", isTrue: true, correction: "Verdadeiro! Saudação respeitosa universal na Índia." },
    { difficulty: 2, statement: "'Haan' em hindi significa 'Não'.", isTrue: false, correction: "Falso! 'Haan' significa Sim; Não é 'Nahi'." },
    { difficulty: 3, statement: "'Theek hai' significa 'Tudo bem / Certo'.", isTrue: true, correction: "Verdadeiro! Expressão usada o tempo todo no cotidiano." },
    { difficulty: 4, statement: "'Bahut achha' significa 'Muito bom / Excelente'.", isTrue: true, correction: "Verdadeiro! Ótima forma de elogiar algo." },
  ],
};

const LISTENING_POOL: Record<string, ListeningChallenge[]> = {
  en: [
    { difficulty: 1, spokenPhrase: 'Good morning, how are you today?', questionPt: 'O que o Tonics acabou de dizer?', answer: 'Bom dia, como você está hoje?', options: ['Bom dia, como você está hoje?', 'Boa noite, até amanhã cedo.', 'Onde fica o restaurante perto?', 'Eu gosto muito de viajar.'], explanation: "'Good morning, how are you today?' = Bom dia, como você está hoje?" },
    { difficulty: 1, spokenPhrase: 'Can I have some water, please?', questionPt: 'Qual o pedido feito no áudio?', answer: 'Posso beber um pouco de água, por favor?', options: ['Posso beber um pouco de água, por favor?', 'Qual é o horário do próximo trem?', 'Você gosta de estudar música?', 'Preciso comprar um livro novo.'], explanation: "'Can I have some water, please?' é um pedido educado de água." },
    { difficulty: 2, spokenPhrase: 'Take your time, there is no rush at all.', questionPt: 'Qual a ideia transmitida?', answer: 'Vá com calma, não há pressa nenhuma.', options: ['Vá com calma, não há pressa nenhuma.', 'Corra rápido que estamos atrasados.', 'Feche a porta antes de sair.', 'Traga a conta o quanto antes.'], explanation: "'No rush at all' significa sem pressa nenhuma." },
    { difficulty: 3, spokenPhrase: 'Even when it gets tough, keep moving forward.', questionPt: 'Qual conselho você ouviu?', answer: 'Mesmo quando ficar difícil, continue seguindo em frente.', options: ['Mesmo quando ficar difícil, continue seguindo em frente.', 'Se ficar cansado, pare tudo hoje.', 'O tempo mudou rápido nesta manhã.', 'Prefiro deixar isso para semana que vem.'], explanation: "'Keep moving forward' = continue avançando." },
    { difficulty: 4, spokenPhrase: "It's completely up to you, let's make it happen!", questionPt: 'Qual o sentido real da fala?', answer: 'Depende totalmente de você, vamos fazer acontecer!', options: ['Depende totalmente de você, vamos fazer acontecer!', 'Isso é proibido nesta área agora.', 'Esqueci completamente onde deixei a chave.', 'A reunião foi cancelada por chuva forte.'], explanation: "'It's up to you' = fica a seu critério / depende de você." },
  ],
  es: [
    { difficulty: 1, spokenPhrase: 'Mucho gusto en conocerte hoy.', questionPt: 'O que você ouviu?', answer: 'Muito prazer em conhecer você hoje.', options: ['Muito prazer em conhecer você hoje.', 'Quanto custa esse café quente?', 'Não entendi o endereço da rua.', 'Estou procurando o aeroporto.'], explanation: "'Mucho gusto' = muito prazer!" },
    { difficulty: 2, spokenPhrase: 'No te preocupes, todo va a salir bien.', questionPt: 'Qual a mensagem do áudio?', answer: 'Não se preocupe, tudo vai dar certo.', options: ['Não se preocupe, tudo vai dar certo.', 'Precisamos sair antes das oito.', 'A comida está muito apimentada.', 'Onde posso trocar dinheiro?'], explanation: "'Todo va a salir bien' = tudo vai sair bem / dar certo." },
    { difficulty: 3, spokenPhrase: 'Más vale tarde que nunca, sigamos practicando.', questionPt: 'O que foi falado?', answer: 'Antes tarde do que nunca, vamos continuar praticando.', options: ['Antes tarde do que nunca, vamos continuar praticando.', 'Chegamos muito cedo no evento.', 'Prefiro dormir mais cedo hoje.', 'A loja fecha aos domingos.'], explanation: "Expressão clássica + incentivo à prática!" },
    { difficulty: 4, spokenPhrase: 'A quien madruga, Dios le ayuda cada día.', questionPt: 'Qual o provérbio ouvido?', answer: 'Deus ajuda quem cedo madruga todos os dias.', options: ['Deus ajuda quem cedo madruga todos os dias.', 'Quem dorme tarde ganha mais tempo.', 'A chuva chegou de repente à noite.', 'Nunca deixe a porta destrancada.'], explanation: "Provérbio clássico em espanhol." },
  ],
  fr: [
    { difficulty: 1, spokenPhrase: 'Je voudrais un café et de l’eau, s’il vous plaît.', questionPt: 'O que foi pedido?', answer: 'Eu gostaria de um café e água, por favor.', options: ['Eu gostaria de um café e água, por favor.', 'Qual o caminho para o museu?', 'Meu amigo mora perto daqui.', 'Eu gosto muito deste filme.'], explanation: "'Je voudrais...' é a forma polida de fazer pedidos." },
    { difficulty: 2, spokenPhrase: 'C’est une très bonne idée pour aujourd’hui!', questionPt: 'Qual a reação ouvida?', answer: 'É uma ótima ideia para hoje!', options: ['É uma ótima ideia para hoje!', 'Estou muito cansado para sair.', 'O trem atrasou dez minutos.', 'Não tenho certeza dessa hora.'], explanation: "'Très bonne idée' = muito boa ideia." },
    { difficulty: 3, spokenPhrase: 'Petit à petit, l’oiseau fait son nid.', questionPt: 'Qual o sentido do ditado?', answer: 'Pouco a pouco o pássaro faz seu ninho.', options: ['Pouco a pouco o pássaro faz seu ninho.', 'O vento levou todas as folhas.', 'Vamos viajar no próximo verão.', 'Esse livro é curto demais.'], explanation: "Significa que a constância diária constrói grandes resultados." },
    { difficulty: 4, spokenPhrase: 'Il ne faut jamais baisser les bras devant un défi.', questionPt: 'O que o Tonics disse?', answer: 'Nunca se deve abaixar os braços diante de um desafio.', options: ['Nunca se deve abaixar os braços diante de um desafio.', 'Deixe as malas perto da entrada.', 'Hoje o céu está totalmente limpo.', 'Prefiro conversar amanhã de manhã.'], explanation: "'Baisser les bras' = desistir / baixar a guarda." },
  ],
  ja: [
    { difficulty: 1, spokenPhrase: 'Ohayou gozaimasu, genki desu ka?', questionPt: 'O que significa a saudação?', answer: 'Bom dia, você está bem?', options: ['Bom dia, você está bem?', 'Quanto custa esta camisa?', 'Onde fica o banheiro?', 'Eu quero dormir agora.'], explanation: "'Genki desu ka?' pergunta se você está bem." },
    { difficulty: 2, spokenPhrase: 'Mou ichido yukkuri onegaishimasu.', questionPt: 'O que foi pedido?', answer: 'Mais uma vez bem devagar, por favor.', options: ['Mais uma vez bem devagar, por favor.', 'A conta do jantar, por favor.', 'Estou com muita fome hoje.', 'Vou para casa de trem.'], explanation: "'Yukkuri' = devagar; 'mou ichido' = mais uma vez." },
    { difficulty: 3, spokenPhrase: 'Issho ni nihongo wo ganbarimashou!', questionPt: 'Qual o convite ouvido?', answer: 'Vamos dar o nosso melhor juntos no japonês!', options: ['Vamos dar o nosso melhor juntos no japonês!', 'Amanhã vai chover o dia todo.', 'Gosto muito de música clássica.', 'Esqueci meu celular na mesa.'], explanation: "'Issho ni' = juntos; 'ganbarimashou' = vamos nos esforçar!" },
    { difficulty: 4, spokenPhrase: 'Keizoku wa chikara nari desu ne.', questionPt: 'Qual o significado do provérbio?', answer: 'Continuidade é força (a persistência traz poder).', options: ['Continuidade é força (a persistência traz poder).', 'O silêncio vale mais que tudo.', 'Viajar abre novos caminhos.', 'A comida japonesa é saudável.'], explanation: "'Keizoku wa chikara nari' = constância é poder." },
  ],
  pt: [
    { difficulty: 1, spokenPhrase: 'Quem acredita e pratica todos os dias evolui rápido.', questionPt: 'Qual a ideia principal da frase?', answer: 'A prática diária acelera a evolução.', options: ['A prática diária acelera a evolução.', 'Estudar uma vez por mês basta.', 'Errar impede o aprendizado.', 'Ninguém precisa de rotina.'], explanation: "Constância diária acelera sua fluência." },
    { difficulty: 2, spokenPhrase: 'Trocar ideias em voz alta fortalece sua confiança.', questionPt: 'O que fortalece a confiança segundo o áudio?', answer: 'Falar e trocar ideias em voz alta.', options: ['Falar e trocar ideias em voz alta.', 'Decorar regras sem falar.', 'Evitar conversas reais.', 'Ficar em silêncio sempre.'], explanation: "Falar em voz alta destrava o cérebro." },
    { difficulty: 3, spokenPhrase: 'Cada erro corrigido com atenção vira um degrau para o domínio.', questionPt: 'Como o erro é visto na frase?', answer: 'Como degrau de evolução quando corrigido.', options: ['Como degrau de evolução quando corrigido.', 'Como motivo para desistir.', 'Como perda de tempo total.', 'Como algo impossível de mudar.'], explanation: "Cada correção aproxima da fluência." },
    { difficulty: 4, spokenPhrase: 'A excelência nasce da repetição consciente e da coragem de tentar o novo.', questionPt: 'De onde nasce a excelência?', answer: 'Da repetição consciente e coragem de tentar.', options: ['Da repetição consciente e coragem de tentar.', 'Da sorte sem nenhum treino.', 'De fazer sempre a mesma coisa fácil.', 'De evitar qualquer desafio.'], explanation: "Excelência combina constância e coragem." },
  ],
  it: [
    { difficulty: 1, spokenPhrase: 'Buongiorno, come stai oggi amico mio?', questionPt: 'O que você ouviu em italiano?', answer: 'Bom dia, como você está hoje meu amigo?', options: ['Bom dia, como você está hoje meu amigo?', 'Onde fica a estação de trem?', 'Quero pagar a conta agora.', 'Estou cansado desta viagem.'], explanation: "'Buongiorno, come stai?' = Bom dia, como vai?" },
    { difficulty: 2, spokenPhrase: 'Un caffè e un bicchiere d’acqua, per favore.', questionPt: 'Qual pedido foi feito?', answer: 'Um café e um copo de água, por favor.', options: ['Um café e um copo de água, por favor.', 'Qual o preço deste livro?', 'Vamos sair depois do jantar.', 'Esqueci minha chave no quarto.'], explanation: "'Per favore' = por favor." },
    { difficulty: 3, spokenPhrase: 'Con calma e passione impari tutto velocemente.', questionPt: 'Qual a mensagem do áudio?', answer: 'Com calma e paixão você aprende tudo rápido.', options: ['Com calma e paixão você aprende tudo rápido.', 'Pare de tentar quando ficar difícil.', 'Hoje o trânsito está muito lento.', 'Feche a janela antes de dormir.'], explanation: "'Con calma e passione' = com calma e paixão!" },
    { difficulty: 4, spokenPhrase: 'Chi dorme non piglia pesci, forza oggi!', questionPt: 'Qual o sentido do provérbio?', answer: 'Quem dorme não pega peixes — força hoje!', options: ['Quem dorme não pega peixes — força hoje!', 'Dormir tarde traz sorte.', 'O mar está muito agitado.', 'Comer peixe faz bem à saúde.'], explanation: "Incentivo clássico a agir em vez de procrastinar!" },
  ],
  de: [
    { difficulty: 1, spokenPhrase: 'Guten Tag! Wie geht es dir heute?', questionPt: 'Qual saudação você ouviu?', answer: 'Bom dia! Como você está hoje?', options: ['Bom dia! Como você está hoje?', 'Boa noite, preciso ir agora.', 'Onde fica o supermercado?', 'Gosto muito de café quente.'], explanation: "'Wie geht es dir?' = Como você está?" },
    { difficulty: 2, spokenPhrase: 'Bitte sprechen Sie etwas langsamer.', questionPt: 'O que o áudio pediu?', answer: 'Por favor, fale um pouco mais devagar.', options: ['Por favor, fale um pouco mais devagar.', 'Traga o cardápio por favor.', 'O trem sai às nove horas.', 'Eu moro perto do parque.'], explanation: "'Langsamer' significa mais devagar." },
    { difficulty: 3, spokenPhrase: 'Schritt für Schritt wirst du immer besser.', questionPt: 'Qual a frase incentivadora?', answer: 'Passo a passo você vai ficando cada vez melhor.', options: ['Passo a passo você vai ficando cada vez melhor.', 'Nunca mude sua rotina diária.', 'Amanhã vai nevar muito forte.', 'Esqueci onde deixei meu casaco.'], explanation: "'Schritt für Schritt' = passo a passo." },
    { difficulty: 4, spokenPhrase: 'Aller Anfang ist schwer, aber du schaffst das!', questionPt: 'Qual a mensagem final?', answer: 'Todo começo é difícil, mas você consegue!', options: ['Todo começo é difícil, mas você consegue!', 'Melhor desistir antes de tentar.', 'Ninguém aprende idiomas rápido.', 'Feche a porta ao sair da sala.'], explanation: "'Du schaffst das!' = você consegue!" },
  ],
  zh: [
    { difficulty: 1, spokenPhrase: '你好！你今天好吗？', questionPt: 'O que o áudio perguntou?', answer: 'Olá! Como você está hoje?', options: ['Olá! Como você está hoje?', 'Quanto custa esta maçã?', 'Onde fica o banheiro?', 'Eu quero dormir agora.'], explanation: "Nǐ hǎo! Nǐ jīntiān hǎo ma? = Olá, tudo bem hoje?" },
    { difficulty: 2, spokenPhrase: '请说慢一点，谢谢你！', questionPt: 'Qual foi o pedido?', answer: 'Por favor fale um pouco mais devagar, obrigado!', options: ['Por favor fale um pouco mais devagar, obrigado!', 'Vamos almoçar no restaurante.', 'Hoje está chovendo forte.', 'Qual é o número do seu telefone?'], explanation: "Qǐng shuō màn yīdiǎn = por favor fale mais devagar." },
    { difficulty: 3, spokenPhrase: '每天练习十分钟，你会说得很好！', questionPt: 'Qual a dica ouvida?', answer: 'Pratique 10 minutos por dia e você falará muito bem!', options: ['Pratique 10 minutos por dia e você falará muito bem!', 'Não precisa estudar nada hoje.', 'A loja fecha às oito da noite.', 'Estou indo para o aeroporto.'], explanation: "Měitiān liànxí shí fēnzhōng = pratique 10 min todo dia." },
    { difficulty: 4, spokenPhrase: '坚持就是胜利，继续加油！', questionPt: 'Qual a ideia principal?', answer: 'Persistência é vitória, continue com força!', options: ['Persistência é vitória, continue com força!', 'Desista se achar difícil.', 'O livro está em cima da mesa.', 'Gosto muito de chá verde.'], explanation: "Jiānchí jiùshì shènglì = persistência é vitória!" },
  ],
  ko: [
    { difficulty: 1, spokenPhrase: '안녕하세요, 오늘 기분이 어때요?', questionPt: 'O que você ouviu em coreano?', answer: 'Olá, como você está se sentindo hoje?', options: ['Olá, como você está se sentindo hoje?', 'Quanto custa esse café?', 'Onde fica a estação de metrô?', 'Eu preciso trabalhar agora.'], explanation: "Saudações cordiais em coreano." },
    { difficulty: 2, spokenPhrase: '천천히 다시 한 번 말해 주세요.', questionPt: 'Qual o pedido feito?', answer: 'Por favor fale mais uma vez devagar.', options: ['Por favor fale mais uma vez devagar.', 'Me traga água gelada agora.', 'Vamos assistir a um filme hoje.', 'Meu amigo chegou de viagem.'], explanation: "'Cheoncheonhi' = devagar; 'dasi han beon' = mais uma vez." },
    { difficulty: 3, spokenPhrase: '매일 조금씩 연습하면 진짜 잘해요!', questionPt: 'Qual o incentivo ouvido?', answer: 'Se praticar um pouco todo dia você manda muito bem!', options: ['Se praticar um pouco todo dia você manda muito bem!', 'Melhor parar de tentar amanhã.', 'A comida coreana é muito boa.', 'Hoje faz bastante frio lá fora.'], explanation: "'Maeil jogeumssik' = um pouco todo dia." },
    { difficulty: 4, spokenPhrase: '포기하지 말고 끝까지 화이팅하세요!', questionPt: 'Qual a mensagem motivacional?', answer: 'Não desista e vá com tudo até o fim!', options: ['Não desista e vá com tudo até o fim!', 'Deixe as malas na entrada.', 'O ônibus atrasou quinze minutos.', 'Gosto de caminhar no parque.'], explanation: "'Pogi-haji malgo' = não desista!" },
  ],
  ar: [
    { difficulty: 1, spokenPhrase: 'مرحباً! كيف حالك اليوم يا صديقي؟', questionPt: 'O que o Tonics disse em árabe?', answer: 'Olá! Como você está hoje meu amigo?', options: ['Olá! Como você está hoje meu amigo?', 'Onde fica o restaurante perto?', 'Quero comprar este livro.', 'O tempo está muito quente.'], explanation: "'Kayfa haluk al-yawm' = Como você está hoje?" },
    { difficulty: 2, spokenPhrase: 'من فضلك تكلم ببطء أكثر.', questionPt: 'Qual foi o pedido?', answer: 'Por favor, fale mais devagar.', options: ['Por favor, fale mais devagar.', 'A conta do café, por favor.', 'Qual é o horário do voo?', 'Eu gosto de viajar muito.'], explanation: "'Min fadlak' = por favor; 'bi-but' = devagar." },
    { difficulty: 3, spokenPhrase: 'التدريب كل يوم يجعلك تتكلم بطلاقة!', questionPt: 'Qual o conselho ouvido?', answer: 'Treinar todo dia faz você falar com fluência!', options: ['Treinar todo dia faz você falar com fluência!', 'Ninguém consegue aprender rápido.', 'Esqueci minha mochila no carro.', 'Vamos descansar a semana toda.'], explanation: "'Kulla yawm' = todo dia." },
    { difficulty: 4, spokenPhrase: 'لا تستسلم أبداً، أنت قريب من النجاح!', questionPt: 'Qual a mensagem final?', answer: 'Nunca desista, você está perto do sucesso!', options: ['Nunca desista, você está perto do sucesso!', 'Feche a porta antes de dormir.', 'O mercado abre às sete horas.', 'Hoje vai chover a tarde toda.'], explanation: "'La tastaslim abadan' = nunca desista!" },
  ],
  ru: [
    { difficulty: 1, spokenPhrase: 'Привет! Как твои дела сегодня?', questionPt: 'O que você ouviu em russo?', answer: 'Oi! Como vão suas coisas hoje?', options: ['Oi! Como vão suas coisas hoje?', 'Onde fica o hotel central?', 'Quero tomar um chá quente.', 'Qual é o seu telefone?'], explanation: "'Kak tvoi dela?' = Como você está?" },
    { difficulty: 2, spokenPhrase: 'Пожалуйста, говорите немного медленнее.', questionPt: 'Qual o pedido feito?', answer: 'Por favor, fale um pouco mais devagar.', options: ['Por favor, fale um pouco mais devagar.', 'Quanto custa esta passagem?', 'Hoje está nevando bastante.', 'Preciso acordar bem cedo.'], explanation: "'Medlenneye' = mais devagar." },
    { difficulty: 3, spokenPhrase: 'Практика каждый день даёт отличный результат!', questionPt: 'Qual a ideia principal?', answer: 'Prática todo dia dá um resultado excelente!', options: ['Prática todo dia dá um resultado excelente!', 'Não vale a pena tentar hoje.', 'O museu fecha na segunda-feira.', 'Gosto muito de música clássica.'], explanation: "'Kazhdyy den' = todo dia." },
    { difficulty: 4, spokenPhrase: 'Никогда не сдавайся и иди вперёд!', questionPt: 'Qual o conselho motivador?', answer: 'Nunca desista e siga em frente!', options: ['Nunca desista e siga em frente!', 'Volte para casa mais cedo.', 'Deixe o livro sobre a mesa.', 'O trem chega em dez minutos.'], explanation: "'Nikogda ne sdavaysya' = nunca desista!" },
  ],
  hi: [
    { difficulty: 1, spokenPhrase: 'नमस्ते! आज आप कैसे हैं?', questionPt: 'O que foi dito em hindi?', answer: 'Olá! Como você está hoje?', options: ['Olá! Como você está hoje?', 'Onde fica a estação?', 'Quero beber água gelada.', 'Qual é o preço disso?'], explanation: "'Aaj aap kaise hain?' = Como você está hoje?" },
    { difficulty: 2, spokenPhrase: 'कृपया थोड़ा धीरे बोलिए।', questionPt: 'O que foi pedido?', answer: 'Por favor, fale um pouco mais devagar.', options: ['Por favor, fale um pouco mais devagar.', 'Traga o cardápio agora.', 'Eu moro perto daqui.', 'Vamos jantar às oito.'], explanation: "'Kripaya thoda dheere boliye' = por favor fale mais devagar." },
    { difficulty: 3, spokenPhrase: 'रोज़ अभ्यास करने से आप जल्दी सीखेंगे!', questionPt: 'Qual a dica ouvida?', answer: 'Praticando todos os dias você aprende rápido!', options: ['Praticando todos os dias você aprende rápido!', 'Estudar uma vez por ano basta.', 'Hoje está muito calor lá fora.', 'Esqueci minha bolsa em casa.'], explanation: "'Roz abhyas' = prática diária." },
    { difficulty: 4, spokenPhrase: 'कभी हार मत मानो, सफलता ज़रूर मिलेगी!', questionPt: 'Qual a mensagem final?', answer: 'Nunca desista, o sucesso certamente virá!', options: ['Nunca desista, o sucesso certamente virá!', 'Pare tudo se ficar cansado.', 'A loja já fechou hoje.', 'Gosto de caminhar de manhã.'], explanation: "'Kabhi haar mat mano' = nunca desista!" },
  ],
};

function playSound(type: 'success' | 'fail' | 'prize' | 'tick') {
  if (type === 'success') sfx.success();
  else if (type === 'fail') sfx.error();
  else if (type === 'prize') sfx.magic();
  else sfx.select();
}

export const TonicsArcadeGame: React.FC<TonicsArcadeGameProps> = ({
  targetLanguage,
  explanationLanguage,
  personality,
  gender,
  voiceName = 'Zephyr',
  soundEnabled = true,
  initialMode,
  initialDifficulty,
  onOpenAvatarStudio,
  onBack,
  onScoreEarned,
  onAnswerResult,
}) => {
  const pool = ARCADE_POOL[targetLanguage] || ARCADE_POOL['en'];
  const builderPool = BUILDER_POOL[targetLanguage] || BUILDER_POOL['en'];
  const trueFalsePool = TRUE_FALSE_POOL[targetLanguage] || TRUE_FALSE_POOL['en'];
  const listeningPool = LISTENING_POOL[targetLanguage] || LISTENING_POOL['en'];
  const pairsPool = PAIR_SETS_POOL[targetLanguage] || PAIR_SETS_POOL['default'];
  const spellingPool = SPELLING_POOL[targetLanguage] || SPELLING_POOL['default'];
  const speakingPool = SPEAKING_POOL[targetLanguage] || SPEAKING_POOL['default'];

  const [selectedMode, setSelectedMode] = useState<ArcadeGameMode>(initialMode || 'survival');
  const [selectedCategory, setSelectedCategory] = useState<ArcadeCategory>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<ArcadeDifficulty>(
    initialDifficulty || 'normal'
  );
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover' | 'victory'>('menu');
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(MAX_LIVES);
  const [phraseAttempts, setPhraseAttempts] = useState(0);
  const [wrongOpts, setWrongOpts] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [turboSeconds, setTurboSeconds] = useState(60);
  const [blitzSeconds, setBlitzSeconds] = useState(8);
  const [combo, setCombo] = useState(0);
  const [winsCount, setWinsCount] = useState(0);
  const [xpMultiplier, setXpMultiplier] = useState<1 | 2 | 3>(1);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [burstBanner, setBurstBanner] = useState<{ id: number; text: string; sub: string } | null>(null);
  const [mysteryReward, setMysteryReward] = useState<{ title: string; detail: string } | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const [currentChallenge, setCurrentChallenge] = useState<ArcadeChallenge>(pool[0]);
  const [shuffledOptions, setShuffledOptions] = useState<string[]>([]);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Sentence builder state
  const [builderChallenge, setBuilderChallenge] = useState<BuilderChallenge>(builderPool[0]);
  const [availableTokens, setAvailableTokens] = useState<Array<{ id: number; word: string }>>([]);
  const [pickedTokens, setPickedTokens] = useState<Array<{ id: number; word: string }>>([]);
  const [builderStatus, setBuilderStatus] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [isGeneratingNext, setIsGeneratingNext] = useState(false);

  // True/False state
  const [tfChallenge, setTfChallenge] = useState<TrueFalseChallenge>(trueFalsePool[0]);
  const [tfChosen, setTfChosen] = useState<boolean | null>(null);

  // Listening game state
  const [listeningChallenge, setListeningChallenge] = useState<ListeningChallenge>(listeningPool[0]);

  // Spelling game state (Game #9)
  const [spellingItem, setSpellingItem] = useState<SpellingItem>(spellingPool[0]);
  const [spellingPicked, setSpellingPicked] = useState<Array<{ id: number; ch: string }>>([]);
  const [spellingAvailable, setSpellingAvailable] = useState<Array<{ id: number; ch: string }>>([]);

  // Pairs matching state (Game #10)
  const [activePairSet, setActivePairSet] = useState<PairSet>(pairsPool[0]);
  const [shuffledMeanings, setShuffledMeanings] = useState<string[]>([]);
  const [selectedTargetPair, setSelectedTargetPair] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);

  // Memory Flip cards state (Game #11)
  const [memoryCards, setMemoryCards] = useState<Array<{ id: number; pairKey: string; text: string; flipped: boolean; matched: boolean }>>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);

  // Speaking Duel state (Game #13)
  const [speakingChallenge, setSpeakingChallenge] = useState<SpeakingItem>(speakingPool[0]);
  const [lastSpokenHeard, setLastSpokenHeard] = useState<string>('');

  const recentPromptsRef = React.useRef<string[]>([]);
  const prefetchedBuilderRef = React.useRef<BuilderChallenge | null>(null);
  const prefetchedChallengeRef = React.useRef<ArcadeChallenge | null>(null);

  const [mood, setMood] = useState<CharacterMood>('happy');
  const [pose, setPose] = useState<CharacterPose>('idle');

  const activeGameMeta =
    ARCADE_20_GAMES.find((g) => g.id === selectedMode) || ARCADE_20_GAMES[0];

  useEffect(() => {
    if (initialMode) setSelectedMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialDifficulty) setSelectedDifficulty(initialDifficulty);
  }, [initialDifficulty]);

  // Arcade music lifecycle
  useEffect(() => {
    setArcadeMusicLevel(level);
  }, [level]);

  useEffect(() => {
    if (gameState === 'playing' && musicEnabled && soundEnabled) {
      startArcadeMusic();
    } else {
      stopArcadeMusic();
    }
    return () => {
      stopArcadeMusic();
    };
  }, [gameState, musicEnabled, soundEnabled]);

  const speakInLang = useCallback(
    (text: string, lang: Language, rate = 1.04) => {
      void speakWithGeminiHumanVoice({
        text,
        voiceName,
        language: lang,
        personality,
        gender,
        playbackRate: rate,
        soundEnabled,
      });
    },
    [voiceName, personality, gender, soundEnabled]
  );

  const speakTonics = useCallback(
    (text: string) => speakInLang(text, explanationLanguage, 1.15),
    [speakInLang, explanationLanguage]
  );

  const getDifficultyTier = (lvl: number): 1 | 2 | 3 | 4 => {
    if (lvl <= 3) return 1;
    if (lvl <= 7) return 2;
    if (lvl <= 11) return 3;
    return 4;
  };

  const getDifficultyLabel = (lvl: number) => {
    const tier = getDifficultyTier(lvl);
    if (tier === 1) return 'Fácil';
    if (tier === 2) return 'Normal';
    if (tier === 3) return 'Difícil';
    return 'Hard';
  };

  const prefetchAiChallenge = useCallback(
    async (lvl: number, modeKind: 'builder' | 'challenge') => {
      try {
        const res = await fetch('/api/arcade-sentence', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetLanguage,
            explanationLanguage,
            level: lvl,
            mode: modeKind,
            recentPrompts: recentPromptsRef.current.slice(-20),
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (
          modeKind === 'builder' &&
          data?.promptPt &&
          Array.isArray(data?.targetWords) &&
          data.targetWords.length >= 2
        ) {
          prefetchedBuilderRef.current = {
            difficulty: getDifficultyTier(lvl),
            promptPt: String(data.promptPt),
            targetWords: data.targetWords.map((w: any) => String(w)),
            explanation: String(data.explanation || ''),
          };
        } else if (
          modeKind === 'challenge' &&
          data?.question &&
          data?.answer &&
          Array.isArray(data?.options) &&
          data.options.length >= 2
        ) {
          prefetchedChallengeRef.current = {
            difficulty: getDifficultyTier(lvl),
            question: String(data.question),
            answer: String(data.answer),
            options: data.options.map((o: any) => String(o)),
            explanation: String(data.explanation || ''),
          };
        }
      } catch {
        // fallback pool handles offline seamlessly
      }
    },
    [targetLanguage, explanationLanguage]
  );

  const triggerSatisfyingWin = useCallback(
    (earnedPts: number, nextLvl: number, nextComb: number) => {
      sfx.combo(nextComb);
      window.setTimeout(() => sfx.levelUp(), 140);
      const nextWins = winsCount + 1;
      setWinsCount(nextWins);
      setBurstBanner({
        id: Date.now(),
        text: `+${earnedPts} XP · NÍVEL ${nextLvl}!`,
        sub: nextComb >= 2 ? `🔥 Combo ${nextComb}x em sequência!` : '✨ Subiu de nível!',
      });
      window.setTimeout(() => setBurstBanner(null), 1500);

      // Curiosity Mystery Chest every 3 wins!
      if (nextWins % 3 === 0) {
        sfx.mysteryReveal();
        const roll = nextWins % 4;
        if (roll === 0) {
          setLives((prev) => Math.min(MAX_LIVES, prev + 1));
          setMysteryReward({
            title: '🎁 Caixa Misteriosa: +1 Vida Extra!',
            detail: 'Você destravou o baú de sequência e recuperou energia (máx 5 vidas)!',
          });
        } else if (roll === 1) {
          setScore((s) => s + 250);
          setMysteryReward({
            title: '💎 Caixa Misteriosa: +250 XP Secreto!',
            detail: 'Prêmio surpresa por não errar! O próximo nível vem mais quente!',
          });
        } else if (roll === 2) {
          setXpMultiplier(2);
          setMysteryReward({
            title: '⚡ Poder Ativado: Pontos em Dobro (2x)!',
            detail: 'Seus próximos acertos valem o dobro! Que mistério vem depois?',
          });
        } else {
          setTurboSeconds((s) => s + 10);
          setScore((s) => s + 180);
          setMysteryReward({
            title: '🌟 Surpresa Rara do Tonics: +180 XP!',
            detail: 'Continue avançando — cada nível revela novos desafios!',
          });
        }
        window.setTimeout(() => setMysteryReward(null), 3200);
      }
    },
    [winsCount]
  );

  const loadProgressiveChallenge = useCallback(
    async (nextLevel: number, speakPrompt = true, modeOverride?: ArcadeGameMode) => {
      const m = modeOverride || selectedMode;
      let chosen: ArcadeChallenge | null = null;

      // Check if this game mode has a themed pool (slang, synonyms, cloze, emoji, detective, verbs, travel, kids_fable, mystery)
      let themedKey: keyof typeof THEMED_CHALLENGES | null = null;
      if (m === 'mystery') {
        const keys: Array<keyof typeof THEMED_CHALLENGES> = [
          'slang',
          'synonyms',
          'cloze',
          'emoji',
          'detective',
          'verbs',
          'travel',
        ];
        themedKey = keys[nextLevel % keys.length];
      } else if (m in THEMED_CHALLENGES) {
        themedKey = m as keyof typeof THEMED_CHALLENGES;
      }

      if (themedKey) {
        const langThemed =
          THEMED_CHALLENGES[themedKey][targetLanguage] ||
          THEMED_CHALLENGES[themedKey]['default'] ||
          pool;
        const unseen = langThemed.filter(
          (c) => !recentPromptsRef.current.slice(-3).includes(c.question)
        );
        const list = unseen.length > 0 ? unseen : langThemed;
        chosen = list[Math.floor(Math.random() * list.length)];
      } else {
        chosen = prefetchedChallengeRef.current;
        prefetchedChallengeRef.current = null;
        if (!chosen || recentPromptsRef.current.includes(chosen.question)) {
          const targetTier = getDifficultyTier(nextLevel);
          const exactTier = pool.filter(
            (c) =>
              c.difficulty <= targetTier &&
              c.difficulty >= Math.max(1, targetTier - 1) &&
              !recentPromptsRef.current.slice(-4).includes(c.question)
          );
          const unseenAny = pool.filter(
            (c) => !recentPromptsRef.current.slice(-3).includes(c.question)
          );
          const candidates =
            exactTier.length > 0 ? exactTier : unseenAny.length > 0 ? unseenAny : pool;
          chosen = candidates[Math.floor(Math.random() * candidates.length)];
        }
      }

      recentPromptsRef.current = [...recentPromptsRef.current.slice(-24), chosen.question];
      setCurrentChallenge(chosen);
      setShuffledOptions([...chosen.options].sort(() => Math.random() - 0.5));
      setSelectedOpt(null);
      setIsCorrect(null);
      setWrongOpts([]);
      setPhraseAttempts(0);
      setBlitzSeconds(8);
      setFeedbackMsg(null);
      if (speakPrompt) {
        speakTonics(chosen.question);
      }
      if (!themedKey) {
        void prefetchAiChallenge(nextLevel + 1, 'challenge');
      }
    },
    [pool, selectedMode, targetLanguage, speakTonics, prefetchAiChallenge]
  );

  const loadSpellingChallenge = useCallback(
    (nextLevel: number, speakPrompt = true) => {
      const targetTier = getDifficultyTier(nextLevel);
      const candidates = spellingPool.filter(
        (s) => s.difficulty <= targetTier && !recentPromptsRef.current.slice(-3).includes(s.word)
      );
      const pickList = candidates.length > 0 ? candidates : spellingPool;
      const chosen = pickList[Math.floor(Math.random() * pickList.length)];
      recentPromptsRef.current = [...recentPromptsRef.current.slice(-24), chosen.word];
      setSpellingItem(chosen);
      setSpellingPicked([]);
      setSpellingAvailable(
        chosen.word
          .split('')
          .map((ch, idx) => ({ id: idx, ch }))
          .sort(() => Math.random() - 0.5)
      );
      setPhraseAttempts(0);
      setIsCorrect(null);
      setFeedbackMsg(null);
      if (speakPrompt) speakTonics(`Soletre: ${chosen.hintPt}`);
    },
    [spellingPool, speakTonics]
  );

  const loadPairsChallenge = useCallback(
    (nextLevel: number) => {
      const idx = (nextLevel - 1) % pairsPool.length;
      const setItem = pairsPool[idx];
      setActivePairSet(setItem);
      setShuffledMeanings(
        setItem.pairs.map((p) => p.meaning).sort(() => Math.random() - 0.5)
      );
      setSelectedTargetPair(null);
      setMatchedPairs([]);
      setPhraseAttempts(0);
      setFeedbackMsg(null);
    },
    [pairsPool]
  );

  const loadMemoryChallenge = useCallback(
    (nextLevel: number) => {
      const idx = (nextLevel - 1) % pairsPool.length;
      const setItem = pairsPool[idx];
      const deck: Array<{ id: number; pairKey: string; text: string; flipped: boolean; matched: boolean }> = [];
      setItem.pairs.forEach((p, i) => {
        deck.push({ id: i * 2, pairKey: p.target, text: p.target, flipped: false, matched: false });
        deck.push({ id: i * 2 + 1, pairKey: p.target, text: p.meaning, flipped: false, matched: false });
      });
      setMemoryCards(deck.sort(() => Math.random() - 0.5));
      setFlippedIndices([]);
      setPhraseAttempts(0);
      setFeedbackMsg(null);
    },
    [pairsPool]
  );

  const loadSpeakingChallenge = useCallback(
    (nextLevel: number, speakPrompt = true) => {
      const item = speakingPool[(nextLevel - 1) % speakingPool.length];
      setSpeakingChallenge(item);
      setLastSpokenHeard('');
      setIsCorrect(null);
      setFeedbackMsg(null);
      if (speakPrompt) {
        speakInLang(item.phrase, targetLanguage, 0.96);
      }
    },
    [speakingPool, speakInLang, targetLanguage]
  );

  const loadTrueFalseChallenge = useCallback(
    (nextLevel: number, speakPrompt = true) => {
      const targetTier = getDifficultyTier(nextLevel);
      const tiered = trueFalsePool.filter(
        (item) =>
          item.difficulty <= targetTier &&
          !recentPromptsRef.current.slice(-4).includes(item.statement)
      );
      const unseen = trueFalsePool.filter(
        (item) => !recentPromptsRef.current.slice(-3).includes(item.statement)
      );
      const candidates =
        tiered.length > 0 ? tiered : unseen.length > 0 ? unseen : trueFalsePool;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      recentPromptsRef.current = [...recentPromptsRef.current.slice(-24), chosen.statement];
      setTfChallenge(chosen);
      setTfChosen(null);
      setIsCorrect(null);
      setPhraseAttempts(0);
      setFeedbackMsg(null);
      if (speakPrompt) {
        speakTonics(chosen.statement);
      }
    },
    [trueFalsePool, speakTonics]
  );

  const loadListeningChallenge = useCallback(
    (nextLevel: number, speakPrompt = true) => {
      const targetTier = getDifficultyTier(nextLevel);
      const tiered = listeningPool.filter(
        (item) =>
          item.difficulty <= targetTier &&
          !recentPromptsRef.current.slice(-4).includes(item.spokenPhrase)
      );
      const unseen = listeningPool.filter(
        (item) => !recentPromptsRef.current.slice(-3).includes(item.spokenPhrase)
      );
      const candidates =
        tiered.length > 0 ? tiered : unseen.length > 0 ? unseen : listeningPool;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      recentPromptsRef.current = [...recentPromptsRef.current.slice(-24), chosen.spokenPhrase];
      setListeningChallenge(chosen);
      setShuffledOptions([...chosen.options].sort(() => Math.random() - 0.5));
      setSelectedOpt(null);
      setIsCorrect(null);
      setWrongOpts([]);
      setPhraseAttempts(0);
      setFeedbackMsg(null);
      if (speakPrompt) {
        speakInLang(chosen.spokenPhrase, targetLanguage, 0.96);
      }
    },
    [listeningPool, speakInLang, targetLanguage]
  );

  const applyBuilderChallenge = useCallback(
    (chosen: BuilderChallenge) => {
      recentPromptsRef.current = [...recentPromptsRef.current.slice(-24), chosen.promptPt];
      setBuilderChallenge(chosen);
      const tokens = chosen.targetWords
        .map((w, idx) => ({ id: idx, word: w }))
        .sort(() => Math.random() - 0.5);
      setAvailableTokens(tokens);
      setPickedTokens([]);
      setBuilderStatus('idle');
      setPhraseAttempts(0);
      setFeedbackMsg(null);
      speakTonics(`Monte a frase: ${chosen.promptPt}`);
    },
    [speakTonics]
  );

  const loadBuilderChallenge = useCallback(
    async (nextLevel: number) => {
      const prefetched = prefetchedBuilderRef.current;
      prefetchedBuilderRef.current = null;

      if (prefetched && !recentPromptsRef.current.includes(prefetched.promptPt)) {
        applyBuilderChallenge(prefetched);
        void prefetchAiChallenge(nextLevel + 1, 'builder');
        return;
      }

      setIsGeneratingNext(true);
      try {
        const res = await fetch('/api/arcade-sentence', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetLanguage,
            explanationLanguage,
            level: nextLevel,
            mode: 'builder',
            recentPrompts: recentPromptsRef.current.slice(-20),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.promptPt && Array.isArray(data?.targetWords) && data.targetWords.length >= 2) {
            const generated: BuilderChallenge = {
              difficulty: getDifficultyTier(nextLevel),
              promptPt: String(data.promptPt),
              targetWords: data.targetWords.map((w: any) => String(w)),
              explanation: String(data.explanation || ''),
            };
            applyBuilderChallenge(generated);
            setIsGeneratingNext(false);
            void prefetchAiChallenge(nextLevel + 1, 'builder');
            return;
          }
        }
      } catch {
        // fallback below
      }
      setIsGeneratingNext(false);

      const tier = getDifficultyTier(nextLevel);
      const unseenTier = builderPool.filter(
        (b) => b.difficulty <= tier && !recentPromptsRef.current.slice(-4).includes(b.promptPt)
      );
      const unseenAny = builderPool.filter(
        (b) => !recentPromptsRef.current.slice(-3).includes(b.promptPt)
      );
      const candidates =
        unseenTier.length > 0 ? unseenTier : unseenAny.length > 0 ? unseenAny : builderPool;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      applyBuilderChallenge(chosen);
      void prefetchAiChallenge(nextLevel + 1, 'builder');
    },
    [applyBuilderChallenge, builderPool, targetLanguage, explanationLanguage, prefetchAiChallenge]
  );

  // Turbo & Blitz 8s countdown timers
  useEffect(() => {
    if (gameState !== 'playing') return;
    if (selectedMode === 'turbo') {
      const timer = window.setInterval(() => {
        setTurboSeconds((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            setGameState('victory');
            playSound('prize');
            speakTonics('Tempo esgotado! Corrida Turbo concluída!');
            onScoreEarned(score);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(timer);
    }

    if (selectedMode === 'blitz' && selectedOpt === null) {
      const bTimer = window.setInterval(() => {
        setBlitzSeconds((prev) => {
          if (prev <= 1) {
            window.clearInterval(bTimer);
            sfx.lifeLost();
            setLives((l) => {
              const nl = l - 1;
              if (nl <= 0) {
                setGameState('gameover');
              } else {
                setFeedbackMsg(`⏱️ Tempo Blitz acabou! -1 vida (${nl}/5). Nova pergunta!`);
                void loadProgressiveChallenge(level, false, 'blitz');
              }
              return nl;
            });
            return 8;
          }
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(bTimer);
    }
  }, [gameState, selectedMode, selectedOpt, score, level, onScoreEarned, speakTonics, loadProgressiveChallenge]);

  const startGame = (
    modeToStart: ArcadeGameMode = selectedMode,
    diffToStart: ArcadeDifficulty = selectedDifficulty
  ) => {
    const startLvl = DIFFICULTY_META[diffToStart].startLevel;
    const gameMeta = ARCADE_20_GAMES.find((g) => g.id === modeToStart) || ARCADE_20_GAMES[0];
    setSelectedMode(modeToStart);
    setSelectedDifficulty(diffToStart);
    setLives(MAX_LIVES);
    setPhraseAttempts(0);
    setWrongOpts([]);
    setFeedbackMsg(null);
    setMysteryReward(null);
    setScore(0);
    setLevel(startLvl);
    setCombo(0);
    setWinsCount(0);
    setXpMultiplier(modeToStart === 'boss' ? 3 : 1);
    setTurboSeconds(60);
    setBlitzSeconds(8);
    setMood('happy');
    setPose('idle');
    setGameState('playing');
    sfx.magic();

    if (gameMeta.engine === 'builder') {
      void loadBuilderChallenge(startLvl);
    } else if (gameMeta.engine === 'truefalse') {
      loadTrueFalseChallenge(startLvl, true);
    } else if (gameMeta.engine === 'listening') {
      loadListeningChallenge(startLvl, true);
    } else if (gameMeta.engine === 'spelling') {
      loadSpellingChallenge(startLvl, true);
    } else if (gameMeta.engine === 'pairs') {
      loadPairsChallenge(startLvl);
      speakTonics('Conecte todos os 4 pares para subir de nível!');
    } else if (gameMeta.engine === 'memory') {
      loadMemoryChallenge(startLvl);
      speakTonics('Jogo da Memória Relâmpago! Vire as cartas e encontre os pares!');
    } else if (gameMeta.engine === 'speaking') {
      loadSpeakingChallenge(startLvl, true);
    } else {
      void loadProgressiveChallenge(startLvl, true, modeToStart);
      if (modeToStart === 'survival') {
        speakTonics(
          `Sobrevivência iniciada com 5 vidas! Cada acerto sobe 1 nível!`
        );
      } else if (modeToStart === 'turbo') {
        speakTonics(
          `Corrida Turbo iniciada! Cada acerto sobe de nível e combos dão tempo extra!`
        );
      } else {
        speakTonics(`${gameMeta.title} iniciado! 5 vidas e nível subindo a cada acerto!`);
      }
    }
  };

  const handleAddTurboSeconds = (secondsToAdd = 15) => {
    if (gameState !== 'playing' || selectedMode !== 'turbo') return;
    playSound('tick');
    setTurboSeconds((prev) => prev + secondsToAdd);
    setMood('celebrate');
    setPose('wave_arm');
    setFeedbackMsg(`+${secondsToAdd}s adicionados no relógio! Bora acelerar!`);
    setTimeout(() => {
      setMood('happy');
      setPose('idle');
    }, 700);
  };

  const handleChooseAnotherPhrase = () => {
    if (gameState !== 'playing' || isGeneratingNext) return;
    playSound('tick');
    setPhraseAttempts(0);
    setWrongOpts([]);
    setSelectedOpt(null);
    setIsCorrect(null);
    setFeedbackMsg('Desafio trocado sem perder vidas! Novo:');
    setMood('happy');
    setPose('point_arm');

    if (activeGameMeta.engine === 'builder') {
      setBuilderStatus('idle');
      void loadBuilderChallenge(level);
    } else if (activeGameMeta.engine === 'truefalse') {
      loadTrueFalseChallenge(level, true);
    } else if (activeGameMeta.engine === 'listening') {
      loadListeningChallenge(level, true);
    } else if (activeGameMeta.engine === 'spelling') {
      loadSpellingChallenge(level, true);
    } else if (activeGameMeta.engine === 'pairs') {
      loadPairsChallenge(level + 1);
    } else if (activeGameMeta.engine === 'memory') {
      loadMemoryChallenge(level + 1);
    } else if (activeGameMeta.engine === 'speaking') {
      loadSpeakingChallenge(level + 1, true);
    } else {
      void loadProgressiveChallenge(level, selectedMode !== 'turbo', selectedMode);
    }
  };

  const handleAnswerCheck = (answerText: string) => {
    if (selectedOpt !== null || wrongOpts.includes(answerText)) return;

    const expectedAnswer =
      selectedMode === 'listening' ? listeningChallenge.answer : currentChallenge.answer;
    const correct =
      answerText.toLowerCase().trim() === expectedAnswer.toLowerCase().trim();

    onAnswerResult?.(
      correct,
      `${activeGameMeta.title} Nível ${level}: "${answerText}"`
    );

    if (correct) {
      setSelectedOpt(answerText);
      setIsCorrect(true);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const earned = (110 + nextCombo * 25 + level * 12) * xpMultiplier;
      setScore((s) => s + earned);
      setMood('celebrate');
      setPose('celebrate');
      const nextL = level + 1;
      setLevel(nextL);
      triggerSatisfyingWin(earned, nextL, nextCombo);

      if (selectedMode === 'turbo') {
        const bonusSec = nextCombo % 3 === 0 ? 4 : 0;
        if (bonusSec > 0) {
          setTurboSeconds((s) => s + bonusSec);
          setFeedbackMsg(`Combo ${nextCombo}x! +${bonusSec}s bônus · Nível ${nextL}!`);
        } else {
          setFeedbackMsg(`Acertou! Subiu para o Nível ${nextL}!`);
        }
        setTimeout(() => {
          void loadProgressiveChallenge(nextL, false, 'turbo');
          setMood('happy');
          setPose('idle');
        }, 600);
      } else if (selectedMode === 'listening') {
        speakTonics(`Mandou muito! Nível ${nextL}!`);
        setTimeout(() => {
          loadListeningChallenge(nextL, true);
          setMood('happy');
          setPose('idle');
        }, 900);
      } else {
        speakTonics(`Acertou! Nível ${nextL}!`);
        setTimeout(() => {
          void loadProgressiveChallenge(nextL, true, selectedMode);
          setMood('happy');
          setPose('idle');
        }, 900);
      }
      return;
    }

    // Wrong answer -> up to 3 chances on the same phrase/question!
    playSound('fail');
    setCombo(0);
    const nextAttempt = phraseAttempts + 1;
    setPhraseAttempts(nextAttempt);
    setWrongOpts((prev) => [...prev, answerText]);
    setMood('grimace');
    setPose('facepalm');

    if (nextAttempt < 3) {
      const chancesLeft = 3 - nextAttempt;
      setFeedbackMsg(
        `Chance ${nextAttempt}/3: não era essa! Ainda restam ${chancesLeft} ${
          chancesLeft === 1 ? 'chance' : 'chances'
        } nesta pergunta.`
      );
      speakTonics(`Quase! Ainda tem ${chancesLeft} chances!`);
      setTimeout(() => {
        setMood('happy');
        setPose('idle');
      }, 900);
      return;
    }

    setSelectedOpt(answerText);
    setIsCorrect(false);
    setMood('angry');
    setPose('angry_glare');

    if (selectedMode === 'turbo') {
      setFeedbackMsg(`3 tentativas! A resposta era "${expectedAnswer}". Trocando!`);
      setTimeout(() => {
        void loadProgressiveChallenge(level, false, 'turbo');
        setMood('happy');
        setPose('idle');
      }, 950);
    } else {
      sfx.lifeLost();
      const nextLives = lives - 1;
      setLives(nextLives);
      if (nextLives <= 0) {
        setGameState('gameover');
        speakTonics('Suas 5 vidas acabaram! Bora tentar de novo e bater seu recorde!');
      } else {
        setFeedbackMsg(
          `A certa era "${expectedAnswer}". -1 vida (${nextLives}/5 restantes) — próximo desafio!`
        );
        speakTonics(`Sem problema! Nova pergunta chegando!`);
        setTimeout(() => {
          if (selectedMode === 'listening') {
            loadListeningChallenge(level, true);
          } else {
            void loadProgressiveChallenge(level, true, selectedMode);
          }
          setMood('happy');
          setPose('idle');
        }, 1200);
      }
    }
  };

  const handleTrueFalsePick = (choice: boolean) => {
    if (tfChosen !== null) return;
    setTfChosen(choice);
    const right = choice === tfChallenge.isTrue;
    setIsCorrect(right);

    onAnswerResult?.(
      right,
      `Verdadeiro/Falso Nível ${level}: "${tfChallenge.statement}"`
    );

    if (right) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const earned = (110 + nextCombo * 20) * xpMultiplier;
      setScore((s) => s + earned);
      setMood('celebrate');
      setPose('celebrate');
      const nextL = level + 1;
      setLevel(nextL);
      triggerSatisfyingWin(earned, nextL, nextCombo);
      setFeedbackMsg(`Acertou! ${tfChallenge.correction}`);
      speakTonics(`Certo! Subiu para o nível ${nextL}!`);
      setTimeout(() => {
        loadTrueFalseChallenge(nextL, true);
        setMood('happy');
        setPose('idle');
      }, 1150);
    } else {
      playSound('fail');
      setCombo(0);
      const nextAttempt = phraseAttempts + 1;
      setPhraseAttempts(nextAttempt);
      if (nextAttempt < 3) {
        const left = 3 - nextAttempt;
        setMood('grimace');
        setPose('facepalm');
        setFeedbackMsg(
          `Quase! Chance ${nextAttempt}/3 — tente de novo ou troque! (${left} restante${left > 1 ? 's' : ''})`
        );
        setTimeout(() => {
          setTfChosen(null);
          setMood('happy');
          setPose('idle');
        }, 900);
      } else {
        sfx.lifeLost();
        const nextLives = lives - 1;
        setLives(nextLives);
        setMood('angry');
        setPose('angry_glare');
        setFeedbackMsg(tfChallenge.correction);
        if (nextLives <= 0) {
          setGameState('gameover');
        } else {
          setTimeout(() => {
            loadTrueFalseChallenge(level, true);
            setMood('happy');
            setPose('idle');
          }, 1300);
        }
      }
    }
  };

  const handleUndoLastToken = () => {
    if (builderStatus !== 'idle' || pickedTokens.length === 0) return;
    const last = pickedTokens[pickedTokens.length - 1];
    setPickedTokens((prev) => prev.slice(0, -1));
    setAvailableTokens((prev) => [...prev, last]);
    setFeedbackMsg(null);
  };

  const handleClearPickedTokens = () => {
    if (builderStatus !== 'idle' || pickedTokens.length === 0) return;
    setAvailableTokens((prev) => [...prev, ...pickedTokens]);
    setPickedTokens([]);
    setFeedbackMsg('Palavras devolvidas! Escolha outra ordem ou clique em Trocar Frase.');
  };

  const handlePickToken = (token: { id: number; word: string }) => {
    if (builderStatus !== 'idle' || isGeneratingNext) return;
    const nextPicked = [...pickedTokens, token];
    const nextAvailable = availableTokens.filter((t) => t.id !== token.id);
    setPickedTokens(nextPicked);
    setAvailableTokens(nextAvailable);

    if (nextPicked.length === builderChallenge.targetWords.length) {
      const built = nextPicked.map((t) => t.word).join(' ').toLowerCase();
      const expected = builderChallenge.targetWords.join(' ').toLowerCase();
      const right = built === expected;

      onAnswerResult?.(
        right,
        `Construtor Nível ${level}: "${nextPicked.map((t) => t.word).join(' ')}"`
      );

      if (right) {
        setBuilderStatus('right');
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        const earned = (150 + level * 20) * xpMultiplier;
        setScore((s) => s + earned);
        setMood('celebrate');
        setPose('celebrate');
        const nextL = level + 1;
        setLevel(nextL);
        triggerSatisfyingWin(earned, nextL, nextCombo);
        speakTonics(`Perfeito! Subiu para o nível ${nextL}! Nova frase chegando!`);
        setTimeout(() => {
          void loadBuilderChallenge(nextL);
          setMood('happy');
          setPose('idle');
        }, 1100);
      } else {
        playSound('fail');
        setCombo(0);
        const nextAttempt = phraseAttempts + 1;
        setPhraseAttempts(nextAttempt);

        if (nextAttempt < 3) {
          // Give up to 3 chances on the same sentence without losing a life!
          const remainingChances = 3 - nextAttempt;
          setBuilderStatus('wrong');
          setMood('grimace');
          setPose('facepalm');
          setFeedbackMsg(
            `Ordem incorreta! Chance ${nextAttempt}/3: devolvendo as palavras para você tentar de novo (${remainingChances} ${
              remainingChances === 1 ? 'chance' : 'chances'
            } restantes) ou clique em "Trocar Frase".`
          );
          speakTonics(`Quase! Tente de novo, você ainda tem ${remainingChances} chances nessa frase!`);
          setTimeout(() => {
            setPickedTokens([]);
            setAvailableTokens(
              builderChallenge.targetWords
                .map((w, idx) => ({ id: idx, word: w }))
                .sort(() => Math.random() - 0.5)
            );
            setBuilderStatus('idle');
            setMood('happy');
            setPose('idle');
          }, 1150);
        } else {
          // 3 chances used -> lose 1 life and generate a brand new phrase
          sfx.lifeLost();
          setBuilderStatus('wrong');
          const nextLives = lives - 1;
          setLives(nextLives);
          setMood('angry');
          setPose('angry_glare');
          setFeedbackMsg(
            `3 chances usadas! A frase correta era: "${builderChallenge.targetWords.join(
              ' '
            )}". -1 vida (${nextLives}/5 restantes)!`
          );
          speakTonics(
            `3 chances esgotadas! A correta era: ${builderChallenge.targetWords.join(' ')}. Nova frase gerada!`
          );
          setTimeout(() => {
            if (nextLives <= 0) {
              setGameState('gameover');
            } else {
              void loadBuilderChallenge(level);
              setMood('happy');
              setPose('idle');
            }
          }, 1350);
        }
      }
    }
  };

  const handleReturnToken = (token: { id: number; word: string }) => {
    if (builderStatus !== 'idle') return;
    setPickedTokens((prev) => prev.filter((t) => t.id !== token.id));
    setAvailableTokens((prev) => [...prev, token]);
  };

  const handlePickSpellingLetter = (token: { id: number; ch: string }) => {
    if (isCorrect !== null) return;
    sfx.select();
    const nextPicked = [...spellingPicked, token];
    setSpellingPicked(nextPicked);
    setSpellingAvailable((prev) => prev.filter((l) => l.id !== token.id));

    if (nextPicked.length === spellingItem.word.length) {
      const built = nextPicked.map((t) => t.ch).join('').toUpperCase();
      const target = spellingItem.word.toUpperCase();
      if (built === target) {
        setIsCorrect(true);
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        const earned = (130 + level * 15) * xpMultiplier;
        setScore((s) => s + earned);
        const nextL = level + 1;
        setLevel(nextL);
        setMood('celebrate');
        setPose('celebrate');
        triggerSatisfyingWin(earned, nextL, nextCombo);
        setFeedbackMsg(`Perfeito! ${spellingItem.explanation} · Subiu para Nível ${nextL}!`);
        speakTonics(`Soletração perfeita! Nível ${nextL}!`);
        setTimeout(() => {
          loadSpellingChallenge(nextL, true);
          setMood('happy');
          setPose('idle');
        }, 1150);
      } else {
        sfx.error();
        setCombo(0);
        const nextAtt = phraseAttempts + 1;
        setPhraseAttempts(nextAtt);
        if (nextAtt < 3) {
          setMood('grimace');
          setPose('facepalm');
          setFeedbackMsg(`Ops! Tente montar de novo (chance ${nextAtt}/3).`);
          setTimeout(() => {
            setSpellingPicked([]);
            setSpellingAvailable(
              spellingItem.word.split('').map((ch, idx) => ({ id: idx, ch })).sort(() => Math.random() - 0.5)
            );
            setMood('happy');
            setPose('idle');
          }, 800);
        } else {
          sfx.lifeLost();
          const nl = lives - 1;
          setLives(nl);
          setMood('angry');
          setFeedbackMsg(`Era ${spellingItem.word}! -1 vida (${nl}/5 restantes).`);
          if (nl <= 0) {
            setGameState('gameover');
          } else {
            setTimeout(() => loadSpellingChallenge(level, true), 1150);
          }
        }
      }
    }
  };

  const handleMatchPairMeaning = (meaning: string) => {
    if (!selectedTargetPair) {
      setFeedbackMsg('Primeiro toque em uma palavra da esquerda!');
      return;
    }
    const found = activePairSet.pairs.find(
      (p) => p.target === selectedTargetPair && p.meaning === meaning
    );
    if (found) {
      sfx.pairMatch();
      const nextMatched = [...matchedPairs, selectedTargetPair];
      setMatchedPairs(nextMatched);
      setSelectedTargetPair(null);
      setFeedbackMsg(`Par conectado: ${found.target} = ${found.meaning}!`);
      if (nextMatched.length === activePairSet.pairs.length) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        const earned = (160 + level * 15) * xpMultiplier;
        setScore((s) => s + earned);
        const nextL = level + 1;
        setLevel(nextL);
        setMood('celebrate');
        setPose('celebrate');
        triggerSatisfyingWin(earned, nextL, nextCombo);
        speakTonics(`Todos os pares conectados! Nível ${nextL}!`);
        setTimeout(() => {
          loadPairsChallenge(nextL);
          setMood('happy');
          setPose('idle');
        }, 1100);
      }
    } else {
      sfx.lifeLost();
      setCombo(0);
      setSelectedTargetPair(null);
      const nl = lives - 1;
      setLives(nl);
      setMood('angry');
      setFeedbackMsg(`Par errado! -1 vida (${nl}/5 restantes).`);
      if (nl <= 0) setGameState('gameover');
    }
  };

  const handleFlipMemoryCard = (idx: number) => {
    const card = memoryCards[idx];
    if (!card || card.flipped || card.matched || flippedIndices.length >= 2) return;
    sfx.cardFlip();
    const updated = memoryCards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    setMemoryCards(updated);
    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const [aIdx, bIdx] = nextFlipped;
      const cardA = updated[aIdx];
      const cardB = updated[bIdx];
      if (cardA.pairKey === cardB.pairKey) {
        sfx.pairMatch();
        const afterMatch = updated.map((c, i) =>
          i === aIdx || i === bIdx ? { ...c, matched: true } : c
        );
        setMemoryCards(afterMatch);
        setFlippedIndices([]);
        if (afterMatch.every((c) => c.matched)) {
          const nextCombo = combo + 1;
          setCombo(nextCombo);
          const earned = (190 + level * 20) * xpMultiplier;
          setScore((s) => s + earned);
          const nextL = level + 1;
          setLevel(nextL);
          setMood('celebrate');
          setPose('celebrate');
          triggerSatisfyingWin(earned, nextL, nextCombo);
          speakTonics(`Memória incrível! Nível ${nextL}!`);
          setTimeout(() => {
            loadMemoryChallenge(nextL);
            setMood('happy');
            setPose('idle');
          }, 1200);
        }
      } else {
        setTimeout(() => {
          setMemoryCards((curr) =>
            curr.map((c, i) => (i === aIdx || i === bIdx ? { ...c, flipped: false } : c))
          );
          setFlippedIndices([]);
        }, 720);
      }
    }
  };

  const handleSpeakingEvaluate = (spokenRaw: string) => {
    const spoken = spokenRaw.trim();
    if (!spoken) return;
    setLastSpokenHeard(spoken);
    const targetWords = speakingChallenge.phrase
      .toLowerCase()
      .replace(/[^a-zA-Z0-9áéíóúâêôãõçñ\s]/gi, '')
      .split(/\s+/)
      .filter(Boolean);
    const spokenWords = spoken
      .toLowerCase()
      .replace(/[^a-zA-Z0-9áéíóúâêôãõçñ\s]/gi, '')
      .split(/\s+/);
    const hits = targetWords.filter((w) => spokenWords.includes(w)).length;
    const passed = hits >= Math.max(1, Math.floor(targetWords.length * 0.5));

    onAnswerResult?.(passed, `Duelo de Fala Nível ${level}: "${spoken}"`);
    if (passed) {
      setIsCorrect(true);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const earned = (170 + level * 20) * xpMultiplier;
      setScore((s) => s + earned);
      const nextL = level + 1;
      setLevel(nextL);
      setMood('celebrate');
      setPose('celebrate');
      triggerSatisfyingWin(earned, nextL, nextCombo);
      setFeedbackMsg(`Pronúncia aprovada ("${spoken}")! Subiu para Nível ${nextL}!`);
      setTimeout(() => {
        loadSpeakingChallenge(nextL, true);
        setMood('happy');
        setPose('idle');
      }, 1200);
    } else {
      sfx.lifeLost();
      setCombo(0);
      const nl = lives - 1;
      setLives(nl);
      setMood('angry');
      setFeedbackMsg(`Ouvi "${spoken}". Tente falar mais claro! (${nl}/5 vidas)`);
      if (nl <= 0) setGameState('gameover');
    }
  };

  const voice = useVoiceInput({
    language: targetLanguage,
    onFinalTranscript: (spoken: string) => {
      if (selectedMode === 'speaking_duel') {
        handleSpeakingEvaluate(spoken);
      } else if (activeGameMeta.engine === 'choice' || activeGameMeta.engine === 'turbo' || activeGameMeta.engine === 'listening' || activeGameMeta.engine === 'blitz') {
        handleAnswerCheck(spoken);
      }
    },
  });

  const difficultyLabel = getDifficultyLabel(level);

  return (
    <div className="min-h-screen bg-[#060709] text-white flex flex-col justify-between p-4 sm:p-6 select-none relative">
      {/* Top Header */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => {
            if (gameState !== 'menu') {
              setGameState('menu');
            } else {
              onBack();
            }
          }}
          className="px-4 py-2 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-300 hover:text-white transition flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{gameState === 'menu' ? 'Voltar' : '20 Jogos'}</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          <button
            type="button"
            onClick={() => setMusicEnabled((m) => !m)}
            className={`px-3 py-1.5 rounded-full border text-xs font-bold flex items-center gap-1.5 transition ${
              musicEnabled
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                : 'bg-neutral-900 border-neutral-800 text-neutral-400'
            }`}
            title="Ligar ou pausar música do arcade"
          >
            {musicEnabled ? <Music className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{musicEnabled ? 'Música On' : 'Música Off'}</span>
          </button>

          {selectedMode === 'turbo' && gameState === 'playing' ? (
            <>
              <div className="flex items-center gap-1.5 bg-sky-500/15 border border-sky-500/40 px-3 py-1.5 rounded-full text-sky-300 font-bold text-xs tabular-nums">
                <Timer className="w-4 h-4 animate-pulse" />
                <span>{turboSeconds}s</span>
              </div>
              <button
                type="button"
                onClick={() => handleAddTurboSeconds(15)}
                className="px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/30 font-bold text-xs flex items-center gap-1 transition"
                title="Aumentar mais 15 segundos no relógio"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+15s</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1.5 bg-red-500/15 border border-red-500/40 px-3 py-1.5 rounded-full text-red-400 font-bold text-xs tabular-nums">
              <Heart className="w-4 h-4 fill-current animate-pulse" />
              <span>{lives}/{MAX_LIVES} Vidas</span>
            </div>
          )}

          {selectedMode === 'blitz' && gameState === 'playing' && (
            <div className="flex items-center gap-1 bg-rose-500/25 border border-rose-400 px-3 py-1.5 rounded-full text-rose-200 font-bold text-xs tabular-nums animate-pulse">
              <Timer className="w-3.5 h-3.5" />
              <span>{blitzSeconds}s</span>
            </div>
          )}

          {gameState === 'playing' && (
            <div className="flex items-center gap-1 bg-purple-500/15 border border-purple-400/40 px-3 py-1.5 rounded-full text-purple-300 font-bold text-xs tabular-nums">
              <span>Chances: {Math.max(1, 3 - phraseAttempts)}/3</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 bg-amber-500/15 border border-amber-500/40 px-3 py-1.5 rounded-full text-amber-400 font-bold text-xs tabular-nums">
            <Trophy className="w-4 h-4" />
            <span>
              Nível {level} · {difficultyLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Satisfying Burst & Mystery Chest Overlays */}
      {burstBanner && (
        <div
          key={burstBanner.id}
          className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-sky-300 to-amber-300 text-black font-black text-sm shadow-2xl animate-bounce text-center"
        >
          <div>{burstBanner.text}</div>
          <div className="text-[11px] font-bold opacity-85">{burstBanner.sub}</div>
        </div>
      )}

      {mysteryReward && (
        <div className="max-w-xl mx-auto w-full mt-3 rounded-2xl bg-gradient-to-r from-amber-500/25 via-fuchsia-500/20 to-emerald-500/20 border border-amber-400 px-4 py-3 text-center shadow-xl animate-pulse">
          <div className="text-sm font-black text-amber-300">{mysteryReward.title}</div>
          <div className="text-xs text-neutral-100 mt-0.5">{mysteryReward.detail}</div>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-4xl mx-auto w-full my-auto py-4 flex flex-col items-center gap-5 text-center">
        {gameState === 'menu' && (
          <div className="w-full space-y-5">
            <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-2xl">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
                <CharacterStage
                  gender={gender}
                  personality={personality}
                  mood="celebrate"
                  pose="wave_arm"
                  size="sm"
                />
                <div className="space-y-1.5 text-center sm:text-left">
                  <div className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                    Arcade Musical do Tonics · 20 Jogos · 5 Vidas · Música & Surpresas
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black font-display">
                    Escolha Entre os 20 Jogos
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-400 max-w-xl">
                    A cada acerto o nível sobe na hora! Destrave Caixas Misteriosas a cada 3 acertos com som satisfatório e personalize seu avatar antes de jogar.
                  </p>
                  {onOpenAvatarStudio && (
                    <button
                      type="button"
                      data-sfx="magic"
                      onClick={onOpenAvatarStudio}
                      className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 hover:bg-emerald-500/25 text-xs font-bold transition"
                    >
                      <Shirt className="w-3.5 h-3.5" />
                      <span>Personalizar Avatar (Roupas &amp; +500 Olhos)</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Difficulty Selector: Fácil, Normal, Difícil, Hard */}
              <div className="pt-2 space-y-2 border-t border-neutral-800">
                <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Nível Inicial de Dificuldade
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(DIFFICULTY_META) as ArcadeDifficulty[]).map((diffKey) => {
                    const meta = DIFFICULTY_META[diffKey];
                    const active = selectedDifficulty === diffKey;
                    return (
                      <button
                        key={diffKey}
                        type="button"
                        onClick={() => setSelectedDifficulty(diffKey)}
                        className={`p-2.5 rounded-2xl border text-left transition ${
                          active
                            ? `${meta.badgeClass} shadow-lg`
                            : 'bg-neutral-950/70 border-neutral-800 text-neutral-400 hover:border-neutral-600 hover:text-white'
                        }`}
                      >
                        <div className="text-xs font-extrabold">{meta.label}</div>
                        <div className="text-[10px] opacity-80 leading-tight mt-0.5">
                          Nível {meta.startLevel}+
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Category filter bar for the 20 games */}
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              {[
                { id: 'all' as const, label: 'Todos (20 Jogos)' },
                { id: 'vocab' as const, label: 'Vocabulário & Emojis' },
                { id: 'frases' as const, label: 'Frases & Gramática' },
                { id: 'ouvido' as const, label: 'Ouvido & Voz' },
                { id: 'memoria' as const, label: 'Memória & Pares' },
                { id: 'extremo' as const, label: 'Mistério & Boss' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    selectedCategory === cat.id
                      ? 'bg-white text-black border-white'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-left">
              {ARCADE_20_GAMES.filter(
                (g) => selectedCategory === 'all' || g.category === selectedCategory
              ).map((game) => (
                <div
                  key={game.id}
                  className="bg-neutral-900/90 border border-neutral-800 hover:border-emerald-400/70 rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-neutral-400 font-semibold">
                      <span>Jogo {String(game.num).padStart(2, '0')} · 5 Vidas</span>
                      <span className="text-amber-300">Sobe Nível +1</span>
                    </div>
                    <h3 className="text-base font-extrabold font-display text-white">
                      {game.title}
                    </h3>
                    <p className="text-xs text-neutral-400 leading-relaxed">{game.desc}</p>
                    <p className="text-[11px] text-emerald-300/90 font-medium pt-0.5">
                      Em seguida: {game.teaserNext}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-sfx="action"
                    onClick={() => startGame(game.id, selectedDifficulty)}
                    className="w-full py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Jogar Agora ({DIFFICULTY_META[selectedDifficulty].label})</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PLAYING: CHOICE / TURBO / LISTENING / SLANG / BLITZ / MYSTERY / BOSS */}
        {gameState === 'playing' &&
          (activeGameMeta.engine === 'choice' ||
            activeGameMeta.engine === 'turbo' ||
            activeGameMeta.engine === 'listening' ||
            activeGameMeta.engine === 'blitz') && (
            <div className="w-full space-y-5">
              <CharacterStage
                gender={gender}
                personality={personality}
                mood={voice.isListening ? 'listening' : mood}
                pose={pose}
                userSpeaking={voice.isListening}
                size="md"
              />

              <div className="flex items-center justify-center gap-2.5 flex-wrap text-xs font-bold">
                <span className="px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-emerald-300 tabular-nums">
                  Pontos: {score}
                </span>
                {combo > 1 && (
                  <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> Combo {combo}x
                  </span>
                )}
                {selectedMode === 'turbo' && (
                  <button
                    type="button"
                    onClick={() => handleAddTurboSeconds(15)}
                    className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/30 flex items-center gap-1 transition"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Aumentar Tempo (+15s)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleChooseAnotherPhrase}
                  className="px-3 py-1 rounded-full bg-neutral-900 border border-amber-500/40 text-amber-300 hover:bg-amber-500/15 flex items-center gap-1 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Voltar / Outra Frase</span>
                </button>
              </div>

              <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-xl relative">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-neutral-400">
                    {activeGameMeta.title} · Nível {level} ({difficultyLabel})
                    {xpMultiplier > 1 ? ` · ${xpMultiplier}x XP` : ''}
                  </span>
                  <div className="flex items-center gap-2">
                    {selectedMode === 'listening' ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            speakInLang(listeningChallenge.spokenPhrase, targetLanguage, 0.98)
                          }
                          className="px-3 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-1.5 hover:bg-purple-500/30 transition"
                        >
                          <Volume2 className="w-4 h-4" />
                          <span>Ouvir Normal</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            speakInLang(listeningChallenge.spokenPhrase, targetLanguage, 0.72)
                          }
                          className="px-3 py-1.5 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-500/40 text-xs font-bold flex items-center gap-1 hover:bg-sky-500/30 transition"
                        >
                          <span>Lento</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => speakTonics(currentChallenge.question)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-500/30 transition"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>Ler Pergunta</span>
                      </button>
                    )}
                  </div>
                </div>

                {selectedMode === 'listening' ? (
                  <div className="space-y-2">
                    <h3 className="text-xl sm:text-2xl font-black font-display text-white">
                      {listeningChallenge.questionPt}
                    </h3>
                    <p className="text-xs text-purple-300/90 italic">
                      “{listeningChallenge.spokenPhrase}”
                    </p>
                  </div>
                ) : (
                  <h3 className="text-xl sm:text-2xl font-black font-display text-white">
                    {currentChallenge.question}
                  </h3>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shuffledOptions.map((opt, oIdx) => {
                  const expectedAnswer =
                    selectedMode === 'listening'
                      ? listeningChallenge.answer
                      : currentChallenge.answer;
                  const isExpected =
                    opt.toLowerCase().trim() === expectedAnswer.toLowerCase().trim();
                  const wasWrongAttempt = wrongOpts.includes(opt);

                  let btnStyle =
                    'bg-neutral-900/90 border-neutral-800 hover:border-amber-500 text-white';
                  if (wasWrongAttempt) {
                    btnStyle =
                      'bg-red-500/15 border-red-500/50 text-red-300/70 line-through opacity-75';
                  }
                  if (selectedOpt !== null) {
                    if (isExpected) {
                      btnStyle =
                        'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold';
                    } else if (selectedOpt === opt) {
                      btnStyle = 'bg-red-500/20 border-red-500 text-red-300';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={selectedOpt !== null || wasWrongAttempt}
                      onClick={() => handleAnswerCheck(opt)}
                      className={`py-4 px-5 rounded-2xl border transition text-sm font-bold flex items-center justify-between shadow-md ${btnStyle}`}
                    >
                      <span className="text-left">{opt}</span>
                      {selectedOpt !== null && isExpected && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      )}
                      {(wasWrongAttempt || (selectedOpt === opt && !isExpected)) && (
                        <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {feedbackMsg && (
                <p
                  className={`text-xs font-semibold px-4 py-2 rounded-xl border ${
                    isCorrect
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                  }`}
                >
                  {feedbackMsg}
                </p>
              )}

              <div className="flex flex-col items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={voice.toggleListening}
                  className={`px-6 py-3.5 rounded-full border flex items-center gap-2 text-xs font-bold transition shadow-lg ${
                    voice.isListening
                      ? 'bg-red-600 text-white border-red-400 animate-pulse'
                      : 'bg-neutral-900 border-neutral-700 text-neutral-300 hover:text-white'
                  }`}
                >
                  {voice.isListening ? (
                    <Mic className="w-5 h-5" />
                  ) : (
                    <MicOff className="w-5 h-5" />
                  )}
                  <span>
                    {voice.isListening
                      ? 'Ouvindo sua voz...'
                      : 'Falar resposta pelo microfone'}
                  </span>
                </button>
              </div>
            </div>
          )}

        {/* PLAYING: TRUE OR FALSE DUEL */}
        {gameState === 'playing' && selectedMode === 'truefalse' && (
          <div className="w-full space-y-5">
            <CharacterStage
              gender={gender}
              personality={personality}
              mood={mood}
              pose={pose}
              size="md"
            />

            <div className="flex items-center justify-center gap-2.5 flex-wrap text-xs font-bold">
              <span className="px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-emerald-300 tabular-nums">
                Pontos: {score}
              </span>
              {combo > 1 && (
                <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> Combo {combo}x
                </span>
              )}
              <button
                type="button"
                onClick={handleChooseAnotherPhrase}
                className="px-3 py-1 rounded-full bg-neutral-900 border border-amber-500/40 text-amber-300 hover:bg-amber-500/15 flex items-center gap-1 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Voltar / Outra Frase</span>
              </button>
            </div>

            <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300">
                  Duelo Verdadeiro ou Falso · Nível {level} ({difficultyLabel})
                </span>
                <button
                  type="button"
                  onClick={() => speakTonics(tfChallenge.statement)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Ler</span>
                </button>
              </div>
              <h3 className="text-xl sm:text-2xl font-black font-display text-white">
                {tfChallenge.statement}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                disabled={tfChosen !== null}
                onClick={() => handleTrueFalsePick(true)}
                className={`py-5 px-4 rounded-2xl border font-extrabold text-base flex items-center justify-center gap-2 transition ${
                  tfChosen === true
                    ? tfChallenge.isTrue
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-red-500/25 border-red-400 text-red-200'
                    : 'bg-neutral-900 border-emerald-500/35 hover:border-emerald-400 text-emerald-300'
                }`}
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Verdadeiro</span>
              </button>
              <button
                type="button"
                disabled={tfChosen !== null}
                onClick={() => handleTrueFalsePick(false)}
                className={`py-5 px-4 rounded-2xl border font-extrabold text-base flex items-center justify-center gap-2 transition ${
                  tfChosen === false
                    ? !tfChallenge.isTrue
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-red-500/25 border-red-400 text-red-200'
                    : 'bg-neutral-900 border-red-500/35 hover:border-red-400 text-red-300'
                }`}
              >
                <XCircle className="w-5 h-5" />
                <span>Falso</span>
              </button>
            </div>

            {feedbackMsg && (
              <p
                className={`text-xs font-semibold px-4 py-2 rounded-xl border ${
                  isCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                }`}
              >
                {feedbackMsg}
              </p>
            )}
          </div>
        )}

        {/* PLAYING: SENTENCE BUILDER */}
        {gameState === 'playing' && selectedMode === 'builder' && (
          <div className="w-full space-y-5">
            <CharacterStage
              gender={gender}
              personality={personality}
              mood={mood}
              pose={pose}
              size="md"
            />

            <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-neutral-400">
                <span>
                  Construtor de Frases · Nível {level} ({difficultyLabel}) · Pontos: {score}
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    disabled={builderStatus !== 'idle' || pickedTokens.length === 0}
                    onClick={handleUndoLastToken}
                    className="px-3 py-1.5 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-500/40 font-bold flex items-center gap-1 hover:bg-sky-500/30 transition disabled:opacity-40"
                    title="Voltar a última palavra selecionada"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Voltar Palavra</span>
                  </button>
                  <button
                    type="button"
                    disabled={builderStatus !== 'idle' || pickedTokens.length === 0}
                    onClick={handleClearPickedTokens}
                    className="px-3 py-1.5 rounded-xl bg-neutral-800 text-neutral-200 border border-neutral-700 font-bold flex items-center gap-1 hover:bg-neutral-700 transition disabled:opacity-40"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>Limpar</span>
                  </button>
                  <button
                    type="button"
                    disabled={isGeneratingNext || builderStatus !== 'idle'}
                    onClick={handleChooseAnotherPhrase}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold flex items-center gap-1 hover:bg-amber-500/30 transition disabled:opacity-50"
                    title="Ficou com dúvida? Troque para outra frase sem perder vidas"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isGeneratingNext ? 'animate-spin' : ''}`}
                    />
                    <span>Trocar Frase</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakTonics(builderChallenge.promptPt)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Ouvir</span>
                  </button>
                </div>
              </div>

              <h3 className="text-xl font-black font-display text-white">
                {isGeneratingNext
                  ? 'Gerando nova frase mais desafiadora...'
                  : `Monte: "${builderChallenge.promptPt}"`}
              </h3>

              {/* Picked sentence drop zone */}
              <div
                className={`min-h-[64px] rounded-2xl border p-3 flex flex-wrap items-center justify-center gap-2 ${
                  builderStatus === 'right'
                    ? 'bg-emerald-500/15 border-emerald-400'
                    : builderStatus === 'wrong'
                      ? 'bg-red-500/15 border-red-400'
                      : 'bg-neutral-950 border-neutral-800'
                }`}
              >
                {pickedTokens.length === 0 ? (
                  <span className="text-xs text-neutral-500">
                    Toque nas palavras abaixo na ordem certa. Se tiver dúvida, toque numa palavra aqui para voltar ou clique em Trocar Frase!
                  </span>
                ) : (
                  pickedTokens.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleReturnToken(t)}
                      className="px-3.5 py-2 rounded-xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition flex items-center gap-1"
                      title="Toque para voltar esta palavra"
                    >
                      <span>{t.word}</span>
                      <span className="text-[10px] opacity-60">↩</span>
                    </button>
                  ))
                )}
              </div>

              {/* Available shuffled words */}
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {availableTokens.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    disabled={isGeneratingNext || builderStatus !== 'idle'}
                    onClick={() => handlePickToken(t)}
                    className="px-4 py-2.5 rounded-xl bg-neutral-800 border border-neutral-700 hover:border-emerald-400 text-white font-bold text-sm transition disabled:opacity-50"
                  >
                    {t.word}
                  </button>
                ))}
              </div>

              {feedbackMsg && (
                <p className="text-xs font-semibold px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200">
                  {feedbackMsg}
                </p>
              )}

              {builderStatus === 'right' && (
                <p className="text-xs font-semibold text-emerald-400">
                  {builderChallenge.explanation}
                </p>
              )}
            </div>
          </div>
        )}

        {/* PLAYING: SPELLING (GAME #9) */}
        {gameState === 'playing' && activeGameMeta.engine === 'spelling' && (
          <div className="w-full space-y-5">
            <CharacterStage gender={gender} personality={personality} mood={mood} pose={pose} size="md" />
            <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Soletração · Nível {level} · Pontos: {score}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSpellingPicked([]);
                    setSpellingAvailable(
                      spellingItem.word.split('').map((ch, idx) => ({ id: idx, ch })).sort(() => Math.random() - 0.5)
                    );
                  }}
                  className="px-3 py-1 rounded-xl bg-neutral-800 text-neutral-200 font-bold"
                >
                  Limpar Letras
                </button>
              </div>
              <h3 className="text-xl font-black text-white">Soletre: "{spellingItem.hintPt}"</h3>
              <div className="min-h-[54px] rounded-2xl bg-neutral-950 border border-neutral-800 p-3 flex flex-wrap justify-center gap-2">
                {spellingPicked.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSpellingPicked((p) => p.filter((x) => x.id !== t.id));
                      setSpellingAvailable((a) => [...a, t]);
                    }}
                    className="w-10 h-10 rounded-xl bg-white text-black font-black text-base"
                  >
                    {t.ch}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {spellingAvailable.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handlePickSpellingLetter(t)}
                    className="w-11 h-11 rounded-xl bg-neutral-800 border border-neutral-700 hover:border-emerald-400 text-white font-black text-base transition"
                  >
                    {t.ch}
                  </button>
                ))}
              </div>
              {feedbackMsg && <p className="text-xs font-semibold text-amber-200">{feedbackMsg}</p>}
            </div>
          </div>
        )}

        {/* PLAYING: PAIRS MATCHING (GAME #10) */}
        {gameState === 'playing' && activeGameMeta.engine === 'pairs' && (
          <div className="w-full space-y-5">
            <CharacterStage gender={gender} personality={personality} mood={mood} pose={pose} size="md" />
            <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Dupla Tradução · Nível {level} · Pontos: {score}</span>
                <span>{matchedPairs.length}/{activePairSet.pairs.length} pares</span>
              </div>
              <h3 className="text-lg font-black text-white">{activePairSet.title} — Conecte os Pares</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  {activePairSet.pairs.map((p) => {
                    const done = matchedPairs.includes(p.target);
                    const sel = selectedTargetPair === p.target;
                    return (
                      <button
                        key={p.target}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          sfx.select();
                          setSelectedTargetPair(p.target);
                        }}
                        className={`w-full py-3.5 px-3 rounded-2xl border font-bold text-sm transition ${
                          done
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 opacity-60'
                            : sel
                              ? 'bg-sky-500/25 border-sky-400 text-white scale-[1.02]'
                              : 'bg-neutral-950 border-neutral-800 text-white hover:border-neutral-600'
                        }`}
                      >
                        {p.target}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2.5">
                  {shuffledMeanings.map((m) => {
                    const pairedTarget = activePairSet.pairs.find((p) => p.meaning === m)?.target;
                    const done = pairedTarget ? matchedPairs.includes(pairedTarget) : false;
                    return (
                      <button
                        key={m}
                        type="button"
                        disabled={done}
                        onClick={() => handleMatchPairMeaning(m)}
                        className={`w-full py-3.5 px-3 rounded-2xl border font-bold text-sm transition ${
                          done
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 opacity-60'
                            : 'bg-neutral-950 border-neutral-800 text-amber-200 hover:border-amber-400'
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>
              {feedbackMsg && <p className="text-xs font-semibold text-emerald-300">{feedbackMsg}</p>}
            </div>
          </div>
        )}

        {/* PLAYING: MEMORY CARDS (GAME #11) */}
        {gameState === 'playing' && activeGameMeta.engine === 'memory' && (
          <div className="w-full space-y-5">
            <CharacterStage gender={gender} personality={personality} mood={mood} pose={pose} size="sm" />
            <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Memória Relâmpago · Nível {level} · Pontos: {score}</span>
                <span>Encontre os 4 pares!</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {memoryCards.map((card, idx) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleFlipMemoryCard(idx)}
                    className={`h-24 rounded-2xl border font-bold text-xs sm:text-sm p-2 transition flex items-center justify-center ${
                      card.matched
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : card.flipped
                          ? 'bg-white text-black border-white'
                          : 'bg-neutral-950 border-neutral-800 hover:border-violet-400 text-violet-300'
                    }`}
                  >
                    {card.flipped || card.matched ? card.text : '?'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PLAYING: SPEAKING DUEL (GAME #13) */}
        {gameState === 'playing' && activeGameMeta.engine === 'speaking' && (
          <div className="w-full space-y-5">
            <CharacterStage
              gender={gender}
              personality={personality}
              mood={voice.isListening ? 'listening' : mood}
              pose={pose}
              userSpeaking={voice.isListening}
              size="md"
            />
            <div className="bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Duelo de Fala · Nível {level} · Pontos: {score}</span>
                <button
                  type="button"
                  onClick={() => speakInLang(speakingChallenge.phrase, targetLanguage, 0.96)}
                  className="px-3 py-1.5 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sky-300 font-bold flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Ouvir Modelo</span>
                </button>
              </div>
              <h3 className="text-2xl font-black text-white">“{speakingChallenge.phrase}”</h3>
              <p className="text-sm text-emerald-300">{speakingChallenge.meaningPt}</p>
              <p className="text-xs text-neutral-400">Dica: {speakingChallenge.tip}</p>
              <button
                type="button"
                onClick={voice.toggleListening}
                className={`px-7 py-4 rounded-full border font-extrabold text-sm inline-flex items-center gap-2 transition ${
                  voice.isListening
                    ? 'bg-red-600 border-red-400 text-white animate-pulse'
                    : 'bg-emerald-400 border-emerald-300 text-black hover:bg-emerald-300'
                }`}
              >
                {voice.isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                <span>{voice.isListening ? 'Ouvindo você falar...' : 'Falar no Microfone Agora'}</span>
              </button>
              {lastSpokenHeard && (
                <div className="text-xs text-neutral-400">Você disse: “{lastSpokenHeard}”</div>
              )}
              {feedbackMsg && <p className="text-xs font-semibold text-amber-200">{feedbackMsg}</p>}
            </div>
          </div>
        )}

        {/* Curiosity "What Comes Next?" Banner during active gameplay */}
        {gameState === 'playing' && (
          <div className="w-full rounded-2xl bg-neutral-900/75 border border-neutral-800 px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-amber-300 font-bold shrink-0">
              Em seguida (Nível {level + 1}):
            </span>
            <span className="text-neutral-300 truncate">
              {(winsCount + 1) % 3 === 0
                ? '🎁 Próximo acerto abre uma Caixa Misteriosa Surpresa!'
                : MYSTERY_CURIOSITY_TEASERS[level % MYSTERY_CURIOSITY_TEASERS.length]}
            </span>
          </div>
        )}

        {gameState === 'victory' && (
          <div className="bg-amber-950/40 border border-amber-500/60 rounded-3xl p-8 space-y-6 shadow-2xl backdrop-blur-md">
            <CharacterStage
              gender={gender}
              personality={personality}
              mood="celebrate"
              pose="celebrate"
              size="md"
            />
            <div className="space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                <Trophy className="w-8 h-8 animate-bounce" />
              </div>
              <h2 className="text-3xl font-black font-display text-amber-400">
                PRÊMIO CONQUISTADO!
              </h2>
              <p className="text-sm text-neutral-300">
                Pontuação final: {score} pontos! Você chegou ao Nível {level} ({difficultyLabel}).
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => startGame(selectedMode, selectedDifficulty)}
                className="w-full py-4 rounded-full bg-amber-500 hover:bg-amber-400 text-black font-black text-base flex items-center justify-center gap-2 transition shadow-xl"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Jogar Novamente (5 Vidas)</span>
              </button>
              <button
                type="button"
                onClick={() => setGameState('menu')}
                className="w-full py-3 rounded-full bg-neutral-900 border border-neutral-700 text-white font-bold text-xs hover:bg-neutral-800 transition"
              >
                Escolher Outro dos 20 Jogos
              </button>
            </div>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="bg-red-950/40 border border-red-500/60 rounded-3xl p-8 space-y-6 shadow-2xl backdrop-blur-md">
            <CharacterStage
              gender={gender}
              personality={personality}
              mood="angry"
              pose="angry_glare"
              size="md"
            />
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="text-3xl font-black font-display text-red-400">
                5 VIDAS ESGOTADAS!
              </h2>
              <p className="text-sm text-neutral-300">
                Suas 5 vidas acabaram no Nível {level} ({difficultyLabel}). Tente de novo ou experimente outro dos 20 jogos!
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => startGame(selectedMode, selectedDifficulty)}
                className="w-full py-4 rounded-full bg-red-600 hover:bg-red-500 text-white font-black text-base flex items-center justify-center gap-2 transition shadow-xl"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Tentar de Novo (5 Vidas)</span>
              </button>
              <button
                type="button"
                onClick={() => setGameState('menu')}
                className="w-full py-3 rounded-full bg-neutral-900 border border-neutral-700 text-white font-bold text-xs hover:bg-neutral-800 transition"
              >
                Escolher Outro dos 20 Jogos
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-xl mx-auto w-full text-center text-xs text-neutral-500 pb-2">
        Central Musical do Tonics · 20 Jogos · 5 Vidas · Nível sobe a cada acerto
      </div>
    </div>
  );
};
