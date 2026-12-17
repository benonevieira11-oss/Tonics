export type ArcadeGameMode =
  | 'survival'
  | 'turbo'
  | 'builder'
  | 'truefalse'
  | 'listening'
  | 'slang'
  | 'synonyms'
  | 'cloze'
  | 'spelling'
  | 'pairs'
  | 'memory'
  | 'emoji'
  | 'speaking_duel'
  | 'detective'
  | 'verbs'
  | 'travel'
  | 'mystery'
  | 'blitz'
  | 'kids_fable'
  | 'boss';

export type ArcadeCategory =
  | 'all'
  | 'vocab'
  | 'frases'
  | 'ouvido'
  | 'memoria'
  | 'extremo';

export interface ArcadeGameDefinition {
  id: ArcadeGameMode;
  num: number;
  title: string;
  desc: string;
  category: Exclude<ArcadeCategory, 'all'>;
  engine: 'choice' | 'turbo' | 'builder' | 'truefalse' | 'listening' | 'spelling' | 'pairs' | 'memory' | 'speaking' | 'blitz';
  accentColor: string;
  teaserNext: string;
}

export interface PairSet {
  difficulty: 1 | 2 | 3 | 4;
  title: string;
  pairs: Array<{ target: string; meaning: string }>;
}

export interface SpellingItem {
  difficulty: 1 | 2 | 3 | 4;
  hintPt: string;
  word: string;
  explanation: string;
}

export interface SpeakingItem {
  difficulty: 1 | 2 | 3 | 4;
  phrase: string;
  meaningPt: string;
  tip: string;
}

export const ARCADE_20_GAMES: ArcadeGameDefinition[] = [
  { id: 'survival', num: 1, title: 'Sobrevivência 5 Vidas', desc: 'Acertou sobe de nível! Errou 3 chances na frase, perde 1 de 5 vidas.', category: 'vocab', engine: 'choice', accentColor: 'red', teaserNext: 'Caixa Surpresa a cada 3 acertos!' },
  { id: 'turbo', num: 2, title: 'Corrida Turbo 60s+', desc: 'Velocidade máxima contra o relógio com bônus +15s e combos de tempo!', category: 'extremo', engine: 'turbo', accentColor: 'sky', teaserNext: 'Combos de 3x dão +4s extras!' },
  { id: 'builder', num: 3, title: 'Construtor de Frases', desc: 'Organize as palavras soltas na ordem perfeita para subir de nível.', category: 'frases', engine: 'builder', accentColor: 'emerald', teaserNext: 'Frases inéditas geradas por IA!' },
  { id: 'truefalse', num: 4, title: 'Verdadeiro ou Falso', desc: 'Desmascare falsos cognatos e armadilhas reais de nativos.', category: 'frases', engine: 'truefalse', accentColor: 'amber', teaserNext: 'Pegadinhas de nível mestre!' },
  { id: 'listening', num: 5, title: 'Escuta Relâmpago', desc: 'Ouça a voz humana do Tonics (normal ou lenta) e acerte o sentido.', category: 'ouvido', engine: 'listening', accentColor: 'purple', teaserNext: 'Áudio nativo em tempo real!' },
  { id: 'slang', num: 6, title: 'Caça-Gírias Nativas', desc: 'Domine as gírias mais faladas nas ruas, séries e redes hoje.', category: 'vocab', engine: 'choice', accentColor: 'rose', teaserNext: 'Expressões secretas de rua!' },
  { id: 'synonyms', num: 7, title: 'Sinônimos & Opostos', desc: 'Conecte significados equivalentes e opostos sem hesitar.', category: 'vocab', engine: 'choice', accentColor: 'teal', teaserNext: 'Expanda seu vocabulário 3x!' },
  { id: 'cloze', num: 8, title: 'Complete a Lacuna', desc: 'Descubra exatamente qual palavra encaixa na frase incompleta.', category: 'frases', engine: 'choice', accentColor: 'indigo', teaserNext: 'Contexto real automático!' },
  { id: 'spelling', num: 9, title: 'Soletração Letra a Letra', desc: 'Monte a grafia exata tocando letra por letra antes de errar.', category: 'memoria', engine: 'spelling', accentColor: 'cyan', teaserNext: 'Ortografia perfeita na ponta do dedo!' },
  { id: 'pairs', num: 10, title: 'Dupla Tradução (Pares)', desc: 'Una os 4 pares do idioma alvo com o significado certo na tela.', category: 'memoria', engine: 'pairs', accentColor: 'emerald', teaserNext: 'Conexão rápida com som satisfatório!' },
  { id: 'memory', num: 11, title: 'Memória Relâmpago', desc: 'Vire cartas, memorize posições e feche todos os pares com combos!', category: 'memoria', engine: 'memory', accentColor: 'violet', teaserNext: 'Cartas brilhantes + multiplicador!' },
  { id: 'emoji', num: 12, title: 'Enigma dos Emojis', desc: 'Decifre a história em emojis e traduza para o idioma escolhido.', category: 'vocab', engine: 'choice', accentColor: 'amber', teaserNext: 'Combinações inéditas e divertidas!' },
  { id: 'speaking_duel', num: 13, title: 'Duelo de Fala no Mic', desc: 'Fale a frase no microfone e conquiste nota nativa imediata!', category: 'ouvido', engine: 'speaking', accentColor: 'sky', teaserNext: 'Feedback real de pronúncia!' },
  { id: 'detective', num: 14, title: 'Detetive de Erros', desc: 'Descubra qual opção é natural e evite a armadilha gramatical.', category: 'frases', engine: 'choice', accentColor: 'orange', teaserNext: 'Olho clínico de nativo!' },
  { id: 'verbs', num: 15, title: 'Mestre dos Verbos & Ação', desc: 'Presente, passado e futuro aplicados em ações reais do dia a dia.', category: 'frases', engine: 'choice', accentColor: 'blue', teaserNext: 'Conjugações sem sofrimento!' },
  { id: 'travel', num: 16, title: 'Sobrevivência em Viagem', desc: 'Aeroporto, hotel, restaurante e compras em situações reais.', category: 'frases', engine: 'choice', accentColor: 'teal', teaserNext: 'Pronto para viajar o mundo!' },
  { id: 'mystery', num: 17, title: 'Caixa Misteriosa do Tony', desc: 'Cada nível esconde uma surpresa diferente: gíria, lacuna, emoji ou áudio!', category: 'extremo', engine: 'choice', accentColor: 'fuchsia', teaserNext: 'Você nunca sabe o próximo desafio!' },
  { id: 'blitz', num: 18, title: 'Blitz Relâmpago 8s', desc: 'Só 8 segundos por pergunta! Adrenalina pura com 5 vidas.', category: 'extremo', engine: 'blitz', accentColor: 'rose', teaserNext: 'Reflexo instantâneo!' },
  { id: 'kids_fable', num: 19, title: 'Estúdio Fábulas & Leveza', desc: 'Histórias leves, animais e lições fáceis com prêmios rápidos.', category: 'vocab', engine: 'choice', accentColor: 'lime', teaserNext: 'Divertido para todas as idades!' },
  { id: 'boss', num: 20, title: 'Chefe Final 3x XP', desc: 'Desafios avançados sem limites valendo o triplo de pontos por nível!', category: 'extremo', engine: 'choice', accentColor: 'amber', teaserNext: 'Glória máxima no ranking!' },
];

export interface ThemedChoiceItem {
  difficulty: 1 | 2 | 3 | 4;
  question: string;
  answer: string;
  options: string[];
  explanation: string;
}

export const THEMED_CHALLENGES: Record<
  'slang' | 'synonyms' | 'cloze' | 'emoji' | 'detective' | 'verbs' | 'travel' | 'kids_fable',
  Record<string, ThemedChoiceItem[]>
> = {
  slang: {
    en: [
      { difficulty: 1, question: "Na gíria americana, o que significa 'No worries'?", answer: "Sem problema / Tranquilo", options: ["Sem problema / Tranquilo", "Estou preocupado", "Sem dinheiro", "Não entendi"], explanation: "'No worries!' é super usado para dizer relaxa / tranquilo!" },
      { difficulty: 2, question: "O que quer dizer 'I'm down!' em uma conversa entre amigos?", answer: "Tô dentro / Topo!", options: ["Estou triste", "Tô dentro / Topo!", "Caí no chão", "Vou dormir"], explanation: "Entre amigos, 'I'm down!' significa eu topo na hora!" },
      { difficulty: 3, question: "O que significa 'Spill the tea'?", answer: "Conta a fofoca / novidade", options: ["Derrubar o chá", "Conta a fofoca / novidade", "Ficar calado", "Tomar café"], explanation: "Gíria famosa que significa contar a fofoca ou revelação!" },
      { difficulty: 4, question: "Se alguém diz 'That hits different', significa que:", answer: "Tem um impacto especial / único", options: ["Bateu forte na porta", "Tem um impacto especial / único", "É igual a tudo", "Deu errado"], explanation: "'Hits different' = toca de um jeito único e marcante!" },
    ],
    es: [
      { difficulty: 1, question: "Na gíria em espanhol, o que significa '¡Qué guay!' ou '¡Qué chévere!'?", answer: "Que legal / incrível!", options: ["Que legal / incrível!", "Que caro!", "Que medo!", "Até logo!"], explanation: "Expressões super populares para dizer que algo é muito bom!" },
      { difficulty: 2, question: "O que significa 'Estar sin blanca'?", answer: "Estar sem dinheiro", options: ["Estar de branco", "Estar sem dinheiro", "Estar feliz", "Estar cansado"], explanation: "Gíria clássica espanhola para estar duro/sem grana." },
      { difficulty: 3, question: "O que quer dizer '¡No manches!' no México?", answer: "Não brinca / Sério?!", options: ["Não suje a camisa", "Não brinca / Sério?!", "Vá embora", "Dormiu tarde"], explanation: "Gíria mexicana muito comum de surpresa!" },
    ],
    default: [
      { difficulty: 1, question: "Gíria universal de conversa: como mostrar entusiasmo natural?", answer: "Falar com ritmo vivo e expressão do dia a dia", options: ["Falar com ritmo vivo e expressão do dia a dia", "Decorar só lista antiga", "Falar igual robô lento", "Nunca usar contrações"], explanation: "Nativos misturam ritmo natural com expressões cotidianas!" },
      { difficulty: 2, question: "Quando um amigo nativo usa expressão informal, você deve:", answer: "Responder no mesmo tom leve e natural", options: ["Responder no mesmo tom leve e natural", "Corrigir a gramática dele", "Usar linguagem jurídica", "Ficar em silêncio"], explanation: "Adaptação de tom gera conexão imediata!" },
    ],
  },
  synonyms: {
    en: [
      { difficulty: 1, question: "Qual palavra é sinônimo de 'Happy'?", answer: "Glad", options: ["Glad", "Sad", "Angry", "Tired"], explanation: "Happy e Glad significam feliz/contente!" },
      { difficulty: 2, question: "Qual é o OPOSTO exato de 'Early' (cedo)?", answer: "Late", options: ["Fast", "Late", "Soon", "Near"], explanation: "Early (cedo) ↔ Late (atrasado/tarde)." },
      { difficulty: 3, question: "Qual sinônimo mais forte para 'Very big'?", answer: "Huge", options: ["Tiny", "Huge", "Narrow", "Quiet"], explanation: "Huge significa enorme/gigantesco!" },
      { difficulty: 4, question: "Qual é o oposto de 'Generous'?", answer: "Stingy", options: ["Kind", "Stingy", "Brave", "Bright"], explanation: "Stingy significa mesquinho/avarento!" },
    ],
    default: [
      { difficulty: 1, question: "Qual palavra é sinônimo de 'Rápido'?", answer: "Veloz", options: ["Veloz", "Lento", "Pesado", "Parado"], explanation: "Veloz equivale a rápido!" },
      { difficulty: 2, question: "Qual é o oposto de 'Começar'?", answer: "Terminar", options: ["Iniciar", "Continuar", "Terminar", "Aprender"], explanation: "Começar ↔ Terminar." },
      { difficulty: 3, question: "Qual sinônimo de 'Corajoso'?", answer: "Destemido", options: ["Tímido", "Destemido", "Receoso", "Frágil"], explanation: "Destemido significa cheio de coragem!" },
    ],
  },
  cloze: {
    en: [
      { difficulty: 1, question: "Complete: 'I _____ to learn every day!'", answer: "want", options: ["want", "water", "green", "chair"], explanation: "'I want to learn' = Eu quero aprender!" },
      { difficulty: 2, question: "Complete: 'She is _____ at speaking English now.'", answer: "great", options: ["great", "table", "walked", "under"], explanation: "'She is great at...' = Ela é ótima em..." },
      { difficulty: 3, question: "Complete: 'Could you please _____ me the way?'", answer: "show", options: ["show", "shoe", "shine", "shut"], explanation: "'Could you show me the way?' = Pode me mostrar o caminho?" },
      { difficulty: 4, question: "Complete: 'Despite the rain, they _____ going.'", answer: "kept", options: ["kept", "fell", "lost", "dropped"], explanation: "'Kept going' = continuaram indo!" },
    ],
    default: [
      { difficulty: 1, question: "Complete: 'Todo dia eu _____ novas palavras.'", answer: "aprendo", options: ["aprendo", "sapato", "ontem", "azul"], explanation: "'Eu aprendo novas palavras' faz sentido completo!" },
      { difficulty: 2, question: "Complete: 'Quando erramos, nós _____ e melhoramos.'", answer: "tentamos", options: ["tentamos", "dormimos", "esquecemos", "sumimos"], explanation: "Continuar tentando traz evolução!" },
    ],
  },
  emoji: {
    en: [
      { difficulty: 1, question: "Decifre os emojis para inglês: ☀️ ☕ 🥐", answer: "Morning coffee & croissant", options: ["Morning coffee & croissant", "Night rain & soup", "Winter snow & tea", "Beach run & juice"], explanation: "Sol da manhã + café + croissant!" },
      { difficulty: 2, question: "Decifre os emojis: ✈️ 🧳 🌍", answer: "Travel around the world", options: ["Travel around the world", "Clean the bedroom", "Cook a dinner", "Fix the computer"], explanation: "Avião + mala + globo = viajar pelo mundo!" },
      { difficulty: 3, question: "Decifre a expressão: 💔 😢 🌧️", answer: "Feeling heartbroken", options: ["Feeling heartbroken", "Winning the prize", "Dancing at a party", "Buying a car"], explanation: "Coração partido + lágrima = feeling heartbroken!" },
      { difficulty: 4, question: "Decifre a gíria em emojis: 🧠 💡 ⚡", answer: "Brainstorm / Bright idea!", options: ["Brainstorm / Bright idea!", "Sleeping all day", "Missing the bus", "Forgetting the name"], explanation: "Cérebro + lâmpada + raio = ideia brilhante / brainstorm!" },
    ],
    default: [
      { difficulty: 1, question: "Decifre: 🚀 ⭐ 🏆", answer: "Rumo às estrelas e vitória!", options: ["Rumo às estrelas e vitória!", "Dormir cedo hoje", "Dia chuvoso em casa", "Comer pizza fria"], explanation: "Foguete + estrela + troféu = conquista épica!" },
      { difficulty: 2, question: "Decifre: 🎧 🎵 🕺", answer: "Ouvir música e dançar!", options: ["Ouvir música e dançar!", "Ler livro em silêncio", "Correr na chuva", "Trabalhar de madrugada"], explanation: "Fones + nota musical + dança!" },
    ],
  },
  detective: {
    en: [
      { difficulty: 1, question: "Qual frase está 100% CORRETA em inglês?", answer: "I have 20 years? NÃO → I am 20 years old!", options: ["I am 20 years old!", "I have 20 years.", "I has 20 years.", "Me is 20 years."], explanation: "Idade em inglês usa 'to be' (I am 20 years old)!" },
      { difficulty: 2, question: "Qual opção é natural para dizer 'Faz sentido'?", answer: "That makes sense!", options: ["That makes sense!", "That does brain!", "It have reason!", "This make logic!"], explanation: "'That makes sense!' é a forma 100% natural!" },
      { difficulty: 3, question: "Qual frase NÃO tem erro de preposição?", answer: "It depends on you.", options: ["It depends on you.", "It depends of you.", "It depends in you.", "It depends at you."], explanation: "Em inglês sempre se usa 'depend ON'!" },
    ],
    default: [
      { difficulty: 1, question: "Ache a frase natural sem erro:", answer: "Estou praticando todos os dias!", options: ["Estou praticando todos os dias!", "Eu praticar ontem muito.", "Nós vai estudar amanhã.", "Eles foi correndo cedo."], explanation: "Concordância limpa e natural!" },
      { difficulty: 2, question: "Qual opção evita armadilha gramatical?", answer: "Faz dois anos que estudo idiomas.", options: ["Faz dois anos que estudo idiomas.", "Fazem dois anos que estudo.", "Haviam muitas pessoas lá.", "Para mim fazer isso é fácil."], explanation: "'Faz' indicando tempo decorrido fica no singular!" },
    ],
  },
  verbs: {
    en: [
      { difficulty: 1, question: "Qual o passado de 'Go' (ir)?", answer: "Went", options: ["Goed", "Went", "Gone", "Going"], explanation: "Go → Went (passado simples irregular)!" },
      { difficulty: 2, question: "Qual o passado de 'Speak' (falar)?", answer: "Spoke", options: ["Speaked", "Spoke", "Speak", "Speaking"], explanation: "Speak → Spoke!" },
      { difficulty: 3, question: "Complete o futuro: 'Tomorrow I _____ call you!'", answer: "will", options: ["will", "did", "was", "am"], explanation: "'I will call you' indica futuro!" },
      { difficulty: 4, question: "Qual a forma correta para 'Eu tenho aprendido'?", answer: "I have been learning", options: ["I have been learning", "I has learn", "I am learned", "I had learning"], explanation: "Present Perfect Continuous = have been + -ing!" },
    ],
    default: [
      { difficulty: 1, question: "Qual verbo está no passado?", answer: "Falei", options: ["Falo", "Falei", "Falarei", "Falando"], explanation: "'Falei' é pretérito perfeito (ação concluída)!" },
      { difficulty: 2, question: "Qual forma indica ação acontecendo agora?", answer: "Estou estudando", options: ["Estudei", "Estou estudando", "Estudarei", "Estudava"], explanation: "Gerúndio indica ação contínua agora!" },
    ],
  },
  travel: {
    en: [
      { difficulty: 1, question: "No aeroporto, como perguntar onde fica o portão de embarque?", answer: "Where is the boarding gate?", options: ["Where is the boarding gate?", "How much is the plane?", "I want buy a pilot.", "When open the street?"], explanation: "'Boarding gate' = portão de embarque!" },
      { difficulty: 2, question: "No restaurante, como pedir a conta com educação?", answer: "Could we have the check, please?", options: ["Could we have the check, please?", "Give me money fast!", "Where is the kitchen?", "Put food in bag!"], explanation: "'Could we have the check, please?' é educado e natural!" },
      { difficulty: 3, question: "No hotel, como dizer que tem reserva?", answer: "I have a reservation under my name.", options: ["I have a reservation under my name.", "I buy this room forever.", "Open my window right now.", "Sleep time is delayed."], explanation: "Frase padrão de check-in em qualquer hotel!" },
    ],
    default: [
      { difficulty: 1, question: "Em viagem, qual frase resolve pedir ajuda rápido?", answer: "Com licença, pode me ajudar a encontrar o centro?", options: ["Com licença, pode me ajudar a encontrar o centro?", "Eu quero comprar o mapa inteiro.", "Onde dorme o motorista?", "Quanto custa o semáforo?"], explanation: "Educada, clara e objetiva!" },
      { difficulty: 2, question: "No restaurante no exterior, sempre ajuda dizer:", answer: "Você recomenda algum prato típico daqui?", options: ["Você recomenda algum prato típico daqui?", "Não gosto de comida boa.", "Qual a cor do garfo?", "Feche o restaurante agora."], explanation: "Gera conversa simpática com nativos!" },
    ],
  },
  kids_fable: {
    en: [
      { difficulty: 1, question: "Na fábula infantil, qual animal é conhecido como 'Lion'?", answer: "Leão 🦁", options: ["Leão 🦁", "Coelho 🐰", "Tartaruga 🐢", "Coruja 🦉"], explanation: "Lion = Leão!" },
      { difficulty: 2, question: "Como se diz 'Coelho rápido' em inglês?", answer: "Fast rabbit", options: ["Fast rabbit", "Slow turtle", "Big whale", "Tiny ant"], explanation: "Fast = rápido, Rabbit = coelho!" },
      { difficulty: 3, question: "Qual lição da fábula 'Slow and steady wins the race'?", answer: "Devagar e constante vence a corrida!", options: ["Devagar e constante vence a corrida!", "Nunca corra com amigos", "Durma antes da largada", "Desista no meio do caminho"], explanation: "Fábula clássica da Lebre e da Tartaruga!" },
    ],
    default: [
      { difficulty: 1, question: "Qual animal da floresta adora sabedoria à noite?", answer: "Coruja 🦉", options: ["Coruja 🦉", "Peixe 🐟", "Canguru 🦘", "Pinguim 🐧"], explanation: "A coruja simboliza sabedoria nas histórias!" },
      { difficulty: 2, question: "O que as fábulas sempre ensinam no final?", answer: "Uma lição valiosa para a vida", options: ["Uma lição valiosa para a vida", "Como esquecer as palavras", "Como dormir na aula", "Nada importante"], explanation: "Toda fábula traz uma moral divertida!" },
    ],
  },
};

export const PAIR_SETS_POOL: Record<string, PairSet[]> = {
  en: [
    {
      difficulty: 1,
      title: 'Essenciais do Dia a Dia',
      pairs: [
        { target: 'Morning', meaning: 'Manhã' },
        { target: 'Water', meaning: 'Água' },
        { target: 'Friend', meaning: 'Amigo' },
        { target: 'Dream', meaning: 'Sonho' },
      ],
    },
    {
      difficulty: 2,
      title: 'Conversa Viva',
      pairs: [
        { target: 'Journey', meaning: 'Jornada' },
        { target: 'Always', meaning: 'Sempre' },
        { target: 'Challenge', meaning: 'Desafio' },
        { target: 'Victory', meaning: 'Vitória' },
      ],
    },
    {
      difficulty: 3,
      title: 'Expressões Naturais',
      pairs: [
        { target: 'No worries', meaning: 'Tranquilo' },
        { target: 'Give up', meaning: 'Desistir' },
        { target: 'Find out', meaning: 'Descobrir' },
        { target: 'Right away', meaning: 'Imediatamente' },
      ],
    },
  ],
  es: [
    {
      difficulty: 1,
      title: 'Espanhol Essencial',
      pairs: [
        { target: 'Hola', meaning: 'Olá' },
        { target: 'Gracias', meaning: 'Obrigado' },
        { target: 'Agua', meaning: 'Água' },
        { target: 'Amigo', meaning: 'Amigo' },
      ],
    },
    {
      difficulty: 2,
      title: 'Dia a Dia Latino',
      pairs: [
        { target: 'Todavía', meaning: 'Ainda' },
        { target: 'Desafío', meaning: 'Desafio' },
        { target: 'Siempre', meaning: 'Sempre' },
        { target: 'Viajar', meaning: 'Viajar' },
      ],
    },
  ],
  fr: [
    {
      difficulty: 1,
      title: 'Francês Charmoso',
      pairs: [
        { target: 'Bonjour', meaning: 'Bom dia' },
        { target: 'Merci', meaning: 'Obrigado' },
        { target: 'Ami', meaning: 'Amigo' },
        { target: 'Rêve', meaning: 'Sonho' },
      ],
    },
  ],
  ja: [
    {
      difficulty: 1,
      title: 'Japonês Essencial',
      pairs: [
        { target: 'Ohayou', meaning: 'Bom dia' },
        { target: 'Arigatou', meaning: 'Obrigado' },
        { target: 'Tomodachi', meaning: 'Amigo' },
        { target: 'Ganbatte', meaning: 'Força' },
      ],
    },
  ],
  default: [
    {
      difficulty: 1,
      title: 'Pares Universais',
      pairs: [
        { target: 'Olá / Hello', meaning: 'Saudação' },
        { target: 'Obrigado / Thanks', meaning: 'Gratidão' },
        { target: 'Por favor / Please', meaning: 'Gentileza' },
        { target: 'Sucesso / Success', meaning: 'Conquista' },
      ],
    },
  ],
};

export const SPELLING_POOL: Record<string, SpellingItem[]> = {
  en: [
    { difficulty: 1, hintPt: 'Água em inglês', word: 'WATER', explanation: 'W - A - T - E - R' },
    { difficulty: 1, hintPt: 'Feliz em inglês', word: 'HAPPY', explanation: 'H - A - P - P - Y' },
    { difficulty: 2, hintPt: 'Amigo em inglês', word: 'FRIEND', explanation: 'F - R - I - E - N - D' },
    { difficulty: 2, hintPt: 'Viagem / Jornada', word: 'JOURNEY', explanation: 'J - O - U - R - N - E - Y' },
    { difficulty: 3, hintPt: 'Desafio em inglês', word: 'CHALLENGE', explanation: 'C - H - A - L - L - E - N - G - E' },
    { difficulty: 4, hintPt: 'Conhecimento em inglês', word: 'KNOWLEDGE', explanation: 'K - N - O - W - L - E - D - G - E' },
  ],
  es: [
    { difficulty: 1, hintPt: 'Obrigado em espanhol', word: 'GRACIAS', explanation: 'G - R - A - C - I - A - S' },
    { difficulty: 2, hintPt: 'Sempre em espanhol', word: 'SIEMPRE', explanation: 'S - I - E - M - P - R - E' },
  ],
  fr: [
    { difficulty: 1, hintPt: 'Bom dia em francês', word: 'BONJOUR', explanation: 'B - O - N - J - O - U - R' },
    { difficulty: 2, hintPt: 'Obrigado em francês', word: 'MERCI', explanation: 'M - E - R - C - I' },
  ],
  default: [
    { difficulty: 1, hintPt: 'Vitória', word: 'VICTORY', explanation: 'V - I - C - T - O - R - Y' },
    { difficulty: 2, hintPt: 'Foco Total', word: 'FOCUS', explanation: 'F - O - C - U - S' },
  ],
};

export const SPEAKING_POOL: Record<string, SpeakingItem[]> = {
  en: [
    { difficulty: 1, phrase: 'Good morning my friend', meaningPt: 'Bom dia meu amigo', tip: 'Fale com som claro de "Gud mórnin mai frend"' },
    { difficulty: 2, phrase: 'I love learning new languages', meaningPt: 'Eu amo aprender novos idiomas', tip: 'Pronuncie "ai lâv lârnin niu lénguidjis"' },
    { difficulty: 3, phrase: 'Practice makes perfect every day', meaningPt: 'A prática leva à perfeição todo dia', tip: 'Fale firme sem engolir o "perfect"' },
  ],
  es: [
    { difficulty: 1, phrase: 'Hola como estas hoy', meaningPt: 'Olá como você está hoje', tip: 'Som aberto e fluido!' },
    { difficulty: 2, phrase: 'Muchas gracias por tu ayuda', meaningPt: 'Muito obrigado pela sua ajuda', tip: 'Marque o som do J em "ayuda" (aiúda)' },
  ],
  default: [
    { difficulty: 1, phrase: 'Hoje eu vou mandar muito bem', meaningPt: 'Confiança máxima!', tip: 'Fale alto e com entusiasmo!' },
  ],
};

export const MYSTERY_CURIOSITY_TEASERS = [
  'Algo raro está prestes a aparecer no próximo nível...',
  'Será uma Caixa Surpresa de +1 Vida ou 2x Pontos? Continue!',
  'Segredo desbloqueando em breve: modo relâmpago!',
  'Seu combo está aquecendo um prêmio oculto do Tonics!',
  'Cada acerto agora destrava desafios mais valiosos!',
];
