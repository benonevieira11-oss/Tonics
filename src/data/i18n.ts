export type Language =
  | 'pt'
  | 'en'
  | 'es'
  | 'fr'
  | 'ja'
  | 'it'
  | 'de'
  | 'zh'
  | 'ko'
  | 'ar'
  | 'ru'
  | 'hi';
export type Personality = 'normal' | 'durona';

export const LANGUAGE_OPTIONS: {
  code: Language;
  nativeName: string;
  flag: string;
  greeting: string;
  japaneseExtra?: string;
}[] = [
  { code: 'pt', nativeName: 'Português', flag: '🇧🇷', greeting: 'Olá!' },
  { code: 'en', nativeName: 'English', flag: '🇺🇸', greeting: 'Hello!' },
  { code: 'es', nativeName: 'Español', flag: '🇪🇸', greeting: '¡Hola!' },
  { code: 'fr', nativeName: 'Français', flag: '🇫🇷', greeting: 'Bonjour!' },
  {
    code: 'ja',
    nativeName: '日本語',
    flag: '🇯🇵',
    greeting: 'こんにちは',
    japaneseExtra: 'こんにちは · konnichiwa',
  },
  { code: 'it', nativeName: 'Italiano', flag: '🇮🇹', greeting: 'Ciao!' },
  { code: 'de', nativeName: 'Deutsch', flag: '🇩🇪', greeting: 'Hallo!' },
  { code: 'zh', nativeName: '中文 (Mandarim)', flag: '🇨🇳', greeting: '你好 (Nǐ hǎo)' },
  { code: 'ko', nativeName: '한국어 (Coreano)', flag: '🇰🇷', greeting: '안녕하세요' },
  { code: 'ar', nativeName: 'العربية (Árabe)', flag: '🇸🇦', greeting: 'مرحبا' },
  { code: 'ru', nativeName: 'Русский (Russo)', flag: '🇷🇺', greeting: 'Привет!' },
  { code: 'hi', nativeName: 'हिन्दी (Hindi)', flag: '🇮🇳', greeting: 'नमस्ते' },
];

export type SpeechStyle = 'natural' | 'giria' | 'formal' | 'completo';

export interface SpeechStyleOption {
  id: SpeechStyle;
  label: string;
  shortDesc: string;
}

export const SPEECH_STYLE_OPTIONS: SpeechStyleOption[] = [
  {
    id: 'natural',
    label: 'Natural / Dia a dia',
    shortDesc: 'Fluente, claro e usado no cotidiano sem travar',
  },
  {
    id: 'giria',
    label: 'Gírias & Rua (Seu Jeito)',
    shortDesc: 'Gírias autênticas, expressões locais e jeito descolado',
  },
  {
    id: 'formal',
    label: 'Formal & Respeitoso',
    shortDesc: 'Elegante, profissional e preciso',
  },
  {
    id: 'completo',
    label: 'Dicionário + Raio-X',
    shortDesc: 'Entrega formal, natural, gíria, soletração e tom juntos',
  },
];

export const WORLD_LANGUAGES_EXTRA: { name: string; region: string }[] = [
  { name: 'Grego (Ελληνικά)', region: 'Europa' },
  { name: 'Turco (Türkçe)', region: 'Eurásia' },
  { name: 'Holandês (Nederlands)', region: 'Europa' },
  { name: 'Polonês (Polski)', region: 'Europa' },
  { name: 'Sueco (Svenska)', region: 'Nórdicos' },
  { name: 'Norueguês (Norsk)', region: 'Nórdicos' },
  { name: 'Tailandês (ไทย)', region: 'Ásia' },
  { name: 'Vietnamita (Tiếng Việt)', region: 'Ásia' },
  { name: 'Indonésio (Bahasa Indonesia)', region: 'Ásia' },
  { name: 'Hebraico (עברית)', region: 'Oriente Médio' },
  { name: 'Ucraniano (Українська)', region: 'Europa' },
  { name: 'Suaíli (Kiswahili)', region: 'África' },
  { name: 'Latim (Latina)', region: 'Clássico' },
];

export interface UIStrings {
  heroTitleA: string;
  heroTitleB: string;
  heroSubtitle: string;
  learnLabel: string;
  explainLabel: string;
  continueBtn: string;
  hasAccount: string;
  signIn: string;
  voiceTitle: string;
  voiceSubtitle: string;
  listenSample: string;
  listeningSample: string;
  confirmVoice: string;
  personalityQuestion: string;
  normalTitle: string;
  normalDesc: string;
  duronaTitle: string;
  duronaDesc: string;
  duronaWarningTitle: string;
  duronaWarningText: string;
  acceptSwearing: string;
  chooseOtherWay: string;
  duronaAcceptedShout: string;
  letsGo: string;
  nextBtn: string;
  stepOf: string;
  q1Title: string;
  q1Jokes: { normal: string; durona: string };
  q1Options: { id: string; animal: string; label: string; phrase: string; recommended?: boolean }[];
  q2Title: string;
  q2Jokes: { normal: string; durona: string };
  q2Options: string[];
  q3Title: string;
  q3Jokes: { normal: string; durona: string };
  q3Options: string[];
  q4Title: string;
  q4Jokes: { normal: string; durona: string };
  q4Options: string[];
  q5Title: string;
  q5Jokes: { normal: string; durona: string };
  q5Options: { id: string; label: string; roastNormal: string; roastDurona: string }[];
  q6Title: string;
  q6Subtitle: string;
  q6WithTonics: string;
  q6WithoutTonics: string;
  q6Joke: { normal: string; durona: string };
  q7Title: string;
  q8Title: string;
  q8Subtitle: string;
  q8AloneLabel: string;
  q8TonicsLabel: string;
  q8Btn: string;
  navHome: string;
  navVoice: string;
  navQuiz: string;
  navLessons: string;
  navChat: string;
  navProgress: string;
  voiceBannerTitle: string;
  voiceBannerDesc: string;
  startCall: string;
  endCall: string;
  liveActive: string;
  quizTitle: string;
  nextQuestion: string;
  lessonsTitle: string;
  chatTitle: string;
  chatPlaceholder: string;
  sendBtn: string;
  progressTitle: string;
  weeklyMinutes: string;
  dayStreak: string;
  avgScore: string;
  settingsTitle: string;
  saveChanges: string;
  personalityLabel: string;
  voiceLabel: string;
  backBtn: string;
}

const PT: UIStrings = {
  heroTitleA: 'Agora é',
  heroTitleB: 'a sua vez.',
  heroSubtitle: 'Eu sou a Tonics: sua tutora de idiomas com IA por voz em tempo real.',
  learnLabel: 'Quero aprender',
  explainLabel: 'Tonics explica em',
  continueBtn: 'Continuar',
  hasAccount: 'já tem plano?',
  signIn: 'entrar direto',
  voiceTitle: 'Escolha a voz e o visual',
  voiceSubtitle: 'Cada voz traz um personagem diferente em todas as telas.',
  listenSample: 'Ouvir amostra',
  listeningSample: 'Tocando...',
  confirmVoice: 'Confirmar voz',
  personalityQuestion: 'Antes de começar: pego leve ou pego pesado?',
  normalTitle: 'Normal',
  normalDesc: 'Pego leve. Zero palavrão.',
  duronaTitle: 'Durona',
  duronaDesc: 'Pego pesado, igual no vídeo.',
  duronaWarningTitle: 'Aviso antes de liberar',
  duronaWarningText: 'ela grita, xinga e esculacha cada erro seu, com palavrão. você aceita ser xingado?',
  acceptSwearing: 'aceito, pode xingar',
  chooseOtherWay: 'escolher outro jeito',
  duronaAcceptedShout: 'AAAAAH! Gosta de apanhar, porra?! Então segura essa bomba!',
  letsGo: 'Bora',
  nextBtn: 'Continuar',
  stepOf: 'Passo',
  q1Title: 'Em quanto tempo você quer estar falando naturalmente?',
  q1Jokes: {
    normal: 'Sem pressão! Escolhe o ritmo que cabe na sua rotina.',
    durona: 'Bora ver se você tem coragem de verdade ou se vai chorar e pedir arrego na primeira semana, caralho!',
  },
  q1Options: [
    { id: '1w', animal: '⚡', label: '1 semana', phrase: 'Sprint intenso de 7 dias' },
    { id: '1m', animal: '🐆', label: '1 mês', phrase: 'Modo turbo total' },
    { id: '3m', animal: '🦊', label: '3 meses', phrase: 'Equilíbrio perfeito', recommended: true },
    { id: '6m', animal: '🐢', label: '6 meses', phrase: 'Passo firme e constante' },
    { id: '1y', animal: '🐘', label: '1 ano', phrase: 'Calma de elefante' },
  ],
  q2Title: 'Quanto você sabe do idioma?',
  q2Jokes: {
    normal: 'Seja sincero, a gente começa exatamente de onde você está!',
    durona: 'Não mente porra nenhuma não que na primeira frase eu já desmascaro essa farsa!',
  },
  q2Options: ['Nada', 'Umas palavrinhas', 'Me viro no básico', 'Converso de boa', 'Falo quase tudo'],
  q3Title: 'O que te trava na hora de falar?',
  q3Jokes: {
    normal: 'Todo mundo passa por isso, vamos destravar juntos.',
    durona: 'Deixa eu adivinhar: seu cérebro trava igual internet discada e você fica mudo feito um poste, né merda?!',
  },
  q3Options: ['Vergonha de errar', 'Não sei o que responder', 'Falta gente pra praticar', 'Dá branco na hora'],
  q4Title: 'Quanto você fala o idioma em voz alta por semana?',
  q4Jokes: {
    normal: 'Falar em voz alta muda tudo na memória muscular.',
    durona: 'Ficar clicando calado no celular é o cacete, quero ver abrir essa boca e falar de verdade!',
  },
  q4Options: ['Zero', 'Menos de 10 minutos', 'Uns minutinhos', 'Bastante'],
  q5Title: 'Quantos minutos por dia você aguenta comigo?',
  q5Jokes: {
    normal: 'Poucos minutos todo dia vencem horas só no domingo!',
    durona: 'Escolhe direito essa porra pra depois não ficar choramingando que eu peguei pesado demais!',
  },
  q5Options: [
    { id: '5', label: '5 min', roastNormal: 'Rapidinho, mas já cria hábito!', roastDurona: '5 minutinhos?! Nem esquentou o bico, porra! Tá com medo?' },
    { id: '10', label: '10 min', roastNormal: 'Ótimo ponto de partida diário!', roastDurona: '10 min já dá pra você tomar uns bons esporros na orelha!' },
    { id: '20', label: '20 min', roastNormal: 'Ritmo forte de evolução!', roastDurona: '20 min?! Agora sim tá falando sério, caralho!' },
    { id: '30', label: '30 min', roastNormal: 'Dedicação impressionante!', roastDurona: 'MEIA HORA COMIGO?! Puta que pariu, você gosta mesmo de sofrer!' },
  ],
  q6Title: 'Sua confiança para falar vai decolar',
  q6Subtitle: 'Comparação estimada de segurança ao conversar ao vivo',
  q6WithTonics: 'Com a Tonics (voz todo dia)',
  q6WithoutTonics: 'Estudando sem conversar',
  q6Joke: {
    normal: 'Conversar todo dia treina seu cérebro a responder sem traduzir.',
    durona: 'Ou você abre a boca todo dia comigo ou continua travado pro resto da vida, cacete!',
  },
  q7Title: 'montando o seu plano',
  q8Title: 'Olha a diferença na prática',
  q8Subtitle: 'Minutos reais falando por semana',
  q8AloneLabel: 'Falando sozinho',
  q8TonicsLabel: 'Conversando com a Tonics',
  q8Btn: 'quero ver meu plano',
  navHome: 'Início',
  navVoice: 'Voz',
  navQuiz: 'Quiz',
  navLessons: 'Lições',
  navChat: 'Chat',
  navProgress: 'Progresso',
  voiceBannerTitle: 'Conversa por Voz ao Vivo',
  voiceBannerDesc: 'Fale em tempo real com a Tonics como numa ligação.',
  startCall: 'Iniciar ligação',
  endCall: 'Encerrar ligação',
  liveActive: 'Ligação ao vivo',
  quizTitle: 'Quiz Inteligente',
  nextQuestion: 'Próxima pergunta',
  lessonsTitle: 'Lições por Fases',
  chatTitle: 'Chat Escrito',
  chatPlaceholder: 'Escreva sua resposta para praticar...',
  sendBtn: 'Enviar',
  progressTitle: 'Seu Progresso',
  weeklyMinutes: 'Minutos na semana',
  dayStreak: 'Sequência de dias',
  avgScore: 'Nota de pronúncia',
  settingsTitle: 'Configurações',
  saveChanges: 'Salvar e fechar',
  personalityLabel: 'Personalidade',
  voiceLabel: 'Voz e personagem',
  backBtn: 'Voltar',
};

const EN: UIStrings = {
  ...PT,
  heroTitleA: 'Now it is',
  heroTitleB: 'your turn.',
  heroSubtitle: 'I am Tonics: your AI language tutor for real-time voice conversations.',
  learnLabel: 'I want to learn',
  explainLabel: 'Tonics explains in',
  continueBtn: 'Continue',
  hasAccount: 'already have a plan?',
  signIn: 'jump in',
  voiceTitle: 'Choose voice & character',
  voiceSubtitle: 'Male voices show the boy; female voices show the girl everywhere.',
  listenSample: 'Play sample',
  listeningSample: 'Playing...',
  confirmVoice: 'Confirm voice',
  personalityQuestion: 'Before we start: go easy or go hard?',
  normalTitle: 'Normal',
  normalDesc: 'Easygoing. Zero profanity.',
  duronaTitle: 'Tough',
  duronaDesc: 'No mercy, just like the video.',
  duronaWarningTitle: 'Heads up before enabling',
  duronaWarningText: 'she yells, roasts and trashes every mistake with profanity. do you accept being roasted?',
  acceptSwearing: 'I accept, roast me',
  chooseOtherWay: 'pick the nicer way',
  duronaAcceptedShout: 'AAAAAH! So you like getting trashed, huh?! Bring it on!',
  letsGo: "Let's go",
  nextBtn: 'Continue',
  stepOf: 'Step',
  q1Title: 'How soon do you want to speak naturally?',
  q1Jokes: {
    normal: 'No rush! Pick the pace that fits your life.',
    durona: "Let's see if you actually have guts or if you'll cry and quit in week one, damn it!",
  },
  q1Options: [
    { id: '1w', animal: '⚡', label: '1 week', phrase: '7-day sprint' },
    { id: '1m', animal: '🐆', label: '1 month', phrase: 'Full turbo sprint' },
    { id: '3m', animal: '🦊', label: '3 months', phrase: 'Sweet spot pace', recommended: true },
    { id: '6m', animal: '🐢', label: '6 months', phrase: 'Steady and solid' },
    { id: '1y', animal: '🐘', label: '1 year', phrase: 'Calm elephant pace' },
  ],
  q2Title: 'How much do you already know?',
  q2Jokes: {
    normal: 'Be honest—we start right from where you are!',
    durona: "Don't bullshit me, I'll expose your ass on sentence one!",
  },
  q2Options: ['Nothing', 'A few words', 'Survive the basics', 'Chat comfortably', 'Speak almost everything'],
  q3Title: 'What holds you back when speaking?',
  q3Jokes: {
    normal: 'Everyone feels this at first. We will break through together.',
    durona: 'Let me guess: your brain freezes like crap dial-up internet every damn time?',
  },
  q3Options: ['Fear of mistakes', "Don't know what to reply", 'No one to practice with', 'Mind goes blank'],
  q4Title: 'How much do you speak out loud per week?',
  q4Jokes: {
    normal: 'Speaking out loud builds real muscle memory.',
    durona: 'Silent tapping on your phone means shit—open your damn mouth and speak!',
  },
  q4Options: ['Zero', 'Less than 10 minutes', 'A few minutes', 'Quite a lot'],
  q5Title: 'How many minutes a day can you handle with me?',
  q5Jokes: {
    normal: 'A few minutes daily beat cramming on Sundays!',
    durona: "Pick wisely before whining that I'm being too brutal!",
  },
  q5Options: [
    { id: '5', label: '5 min', roastNormal: 'Short and builds the habit!', roastDurona: '5 damn minutes? Barely warmed up, scaredy-cat!' },
    { id: '10', label: '10 min', roastNormal: 'Great daily starting line!', roastDurona: '10 min is plenty of time to shred your crap grammar!' },
    { id: '20', label: '20 min', roastNormal: 'Strong progress rhythm!', roastDurona: '20 min? Hell yeah, now you are serious!' },
    { id: '30', label: '30 min', roastNormal: 'Impressive commitment!', roastDurona: 'HALF AN HOUR?! Damn, you really love taking a beating!' },
  ],
  q6Title: 'Your speaking confidence will skyrocket',
  q6Subtitle: 'Estimated live conversation confidence',
  q6WithTonics: 'With Tonics (daily voice)',
  q6WithoutTonics: 'Studying without speaking',
  q6Joke: {
    normal: 'Daily dialogue trains your brain to stop translating word by word.',
    durona: 'Either speak daily with me or stay tongue-tied forever, damn it!',
  },
  q7Title: 'building your plan',
  q8Title: 'See the real difference',
  q8Subtitle: 'Weekly speaking minutes',
  q8AloneLabel: 'Practicing alone',
  q8TonicsLabel: 'Talking with Tonics',
  q8Btn: 'I want to see my plan',
  navHome: 'Home',
  navVoice: 'Voice',
  navQuiz: 'Quiz',
  navLessons: 'Lessons',
  navChat: 'Chat',
  navProgress: 'Progress',
  voiceBannerTitle: 'Live Voice Call',
  voiceBannerDesc: 'Talk in real time with Tonics like a phone call.',
  startCall: 'Start call',
  endCall: 'End call',
  liveActive: 'Live call',
  quizTitle: 'Smart Quiz',
  nextQuestion: 'Next question',
  lessonsTitle: 'Phased Lessons',
  chatTitle: 'Written Chat',
  chatPlaceholder: 'Type your reply to practice...',
  sendBtn: 'Send',
  progressTitle: 'Your Progress',
  weeklyMinutes: 'Weekly minutes',
  dayStreak: 'Day streak',
  avgScore: 'Pronunciation score',
  settingsTitle: 'Settings',
  saveChanges: 'Save & close',
  personalityLabel: 'Personality',
  voiceLabel: 'Voice & character',
  backBtn: 'Back',
};

const ES: UIStrings = {
  ...PT,
  heroTitleA: 'Ahora te',
  heroTitleB: 'toca a ti.',
  heroSubtitle: 'Soy Tonics: tu tutora de idiomas con IA por voz en tiempo real.',
  learnLabel: 'Quiero aprender',
  explainLabel: 'Tonics explica en',
  continueBtn: 'Continuar',
  hasAccount: '¿ya tienes plan?',
  signIn: 'entrar',
  voiceTitle: 'Elige la voz y el personaje',
  voiceSubtitle: 'Voz masculina muestra al chico; voz femenina muestra a la chica.',
  listenSample: 'Oír muestra',
  listeningSample: 'Sonando...',
  confirmVoice: 'Confirmar voz',
  personalityQuestion: 'Antes de empezar: ¿voy suave o voy duro?',
  normalTitle: 'Normal',
  normalDesc: 'Voy suave. Cero palabrotas.',
  duronaTitle: 'Dura',
  duronaDesc: 'Voy duro, igual que en el video.',
  duronaWarningTitle: 'Aviso antes de activar',
  duronaWarningText: 'grita, insulta y se burla de cada error tuyo con palabrotas. ¿aceptas?',
  acceptSwearing: 'acepto, dale caña',
  chooseOtherWay: 'elegir otro modo',
  duronaAcceptedShout: '¡AAAAAH! ¿Te gusta que te den caña, joder?! ¡Agárrate!',
  letsGo: 'Vamos',
  nextBtn: 'Continuar',
  stepOf: 'Paso',
  q1Title: '¿En cuánto tiempo quieres hablar con naturalidad?',
  q1Jokes: {
    normal: '¡Sin presión! Elige el ritmo que mejor te funcione.',
    durona: '¡A ver si tienes huevos o si sales llorando en la primera semana, coño!',
  },
  q1Options: [
    { id: '1w', animal: '⚡', label: '1 semana', phrase: 'Sprint de 7 días' },
    { id: '1m', animal: '🐆', label: '1 mes', phrase: 'Modo turbo total' },
    { id: '3m', animal: '🦊', label: '3 meses', phrase: 'Ritmo recomendado', recommended: true },
    { id: '6m', animal: '🐢', label: '6 meses', phrase: 'Paso firme' },
    { id: '1y', animal: '🐘', label: '1 año', phrase: 'Calma de elefante' },
  ],
  q2Title: '¿Cuánto sabes del idioma?',
  q2Jokes: {
    normal: 'Sé sincero, empezamos justo desde tu nivel.',
    durona: '¡No mientas una mierda que en la primera frase te pillo al vuelo!',
  },
  q2Options: ['Nada', 'Unas palabritas', 'Me defiendo en lo básico', 'Converso bien', 'Hablo casi todo'],
  q3Title: '¿Qué te frena al hablar?',
  q3Jokes: {
    normal: 'A todos nos pasa, lo vamos a superar juntos.',
    durona: 'Déjame adivinar: ¿te quedas congelado como wifi de mierda y mudo como un poste?',
  },
  q3Options: ['Vergüenza de fallar', 'No sé qué responder', 'Falta gente para practicar', 'Me quedo en blanco'],
  q4Title: '¿Cuánto hablas en voz alta por semana?',
  q4Jokes: {
    normal: 'Hablar en voz alta entrena tu memoria muscular.',
    durona: '¡Leer callado en el móvil no sirve de nada, abre la puta boca ya!',
  },
  q4Options: ['Cero', 'Menos de 10 minutos', 'Unos minutitos', 'Bastante'],
  q5Title: '¿Cuántos minutos al día me aguantas?',
  q5Jokes: {
    normal: '¡Unos minutos al día superan horas el domingo!',
    durona: '¡Elige bien para no venir lloriqueando luego, carajo!',
  },
  q5Options: [
    { id: '5', label: '5 min', roastNormal: '¡Rápido y constante!', roastDurona: '¿5 putos minutos? ¡Ni calentamos!' },
    { id: '10', label: '10 min', roastNormal: '¡Buen ritmo diario!', roastDurona: '¡10 min bastan para destrozarte cada fallo!' },
    { id: '20', label: '20 min', roastNormal: '¡Gran progreso!', roastDurona: '¿20 min? ¡Coño, ahora sí hablas en serio!' },
    { id: '30', label: '30 min', roastNormal: '¡Dedicación total!', roastDurona: '¿MEDIA HORA CONMIGO?! ¡Joder, te encanta sufrir!' },
  ],
  q6Title: 'Tu confianza para hablar despegará',
  q6Subtitle: 'Comparación estimada de fluidez al hablar en vivo',
  q6WithTonics: 'Con Tonics (voz diaria)',
  q6WithoutTonics: 'Estudiando sin hablar',
  q6Joke: {
    normal: 'Hablar cada día entrena tu mente para responder sin traducir.',
    durona: '¡O hablas conmigo cada día o te quedas atascado para siempre, coño!',
  },
  q7Title: 'armando tu plan',
  q8Title: 'Mira la diferencia real',
  q8Subtitle: 'Minutos hablando por semana',
  q8AloneLabel: 'Hablando solo',
  q8TonicsLabel: 'Conversando con Tonics',
  q8Btn: 'quiero ver mi plan',
  navHome: 'Inicio',
  navVoice: 'Voz',
  navQuiz: 'Quiz',
  navLessons: 'Lecciones',
  navChat: 'Chat',
  navProgress: 'Progreso',
  voiceBannerTitle: 'Llamada de Voz en Vivo',
  voiceBannerDesc: 'Habla en tiempo real con Tonics como por teléfono.',
  startCall: 'Iniciar llamada',
  endCall: 'Colgar',
  liveActive: 'Llamada activa',
  quizTitle: 'Quiz Inteligente',
  nextQuestion: 'Siguiente pregunta',
  lessonsTitle: 'Lecciones por Fases',
  chatTitle: 'Chat Escrito',
  chatPlaceholder: 'Escribe tu respuesta para practicar...',
  sendBtn: 'Enviar',
  progressTitle: 'Tu Progreso',
  weeklyMinutes: 'Minutos esta semana',
  dayStreak: 'Racha de días',
  avgScore: 'Nota de pronunciación',
  settingsTitle: 'Configuración',
  saveChanges: 'Guardar y cerrar',
  personalityLabel: 'Personalidad',
  voiceLabel: 'Voz y personaje',
  backBtn: 'Volver',
};

const FR: UIStrings = {
  ...PT,
  heroTitleA: "C'est à",
  heroTitleB: 'ton tour.',
  heroSubtitle: 'Je suis Tonics : ta tutrice IA pour parler en temps réel par la voix.',
  learnLabel: 'Je veux apprendre',
  explainLabel: 'Tonics explique en',
  continueBtn: 'Continuer',
  hasAccount: 'déjà un plan ?',
  signIn: 'entrer',
  voiceTitle: 'Choisis la voix et le personnage',
  voiceSubtitle: 'Voix masculine = le garçon, voix féminine = la fille partout.',
  listenSample: 'Écouter un extrait',
  listeningSample: 'Lecture...',
  confirmVoice: 'Confirmer la voix',
  personalityQuestion: 'Avant de commencer : en douceur ou sans pitié ?',
  normalTitle: 'Normale',
  normalDesc: 'En douceur. Zéro gros mot.',
  duronaTitle: 'Sévère',
  duronaDesc: 'Sans pitié, comme dans la vidéo.',
  duronaWarningTitle: 'Attention avant d’activer',
  duronaWarningText: 'elle crie, se moque et critique chaque erreur avec des gros mots. tu acceptes ?',
  acceptSwearing: "j'accepte, vas-y",
  chooseOtherWay: 'choisir en douceur',
  duronaAcceptedShout: 'AAAAAH ! Putain, tu aimes te faire démolir ?! Accroche-toi !',
  letsGo: 'C’est parti',
  nextBtn: 'Continuer',
  stepOf: 'Étape',
  q1Title: 'En combien de temps veux-tu parler naturellement ?',
  q1Jokes: {
    normal: 'Pas de pression ! Choisis le rythme qui te convient.',
    durona: 'Voyons si tu as des tripes ou si tu chiales dès la première semaine, putain !',
  },
  q1Options: [
    { id: '1w', animal: '⚡', label: '1 semaine', phrase: 'Sprint de 7 jours' },
    { id: '1m', animal: '🐆', label: '1 mois', phrase: 'Mode turbo' },
    { id: '3m', animal: '🦊', label: '3 mois', phrase: 'Équilibre idéal', recommended: true },
    { id: '6m', animal: '🐢', label: '6 mois', phrase: 'Pas régulier' },
    { id: '1y', animal: '🐘', label: '1 an', phrase: 'Calme olympien' },
  ],
  q2Title: 'Quel est ton niveau actuel ?',
  q2Jokes: {
    normal: 'Sois honnête, on part exactement de là où tu es !',
    durona: 'Me raconte pas de conneries, je te grille dès la première phrase !',
  },
  q2Options: ['Rien', 'Quelques mots', 'Les bases', 'Je me débrouille', 'Presque courant'],
  q3Title: 'Qu’est-ce qui te bloque quand tu parles ?',
  q3Jokes: {
    normal: 'Tout le monde passe par là, on va débloquer ça ensemble.',
    durona: 'Laisse-moi deviner : tu figes comme un vieux modem de merde ?',
  },
  q3Options: ['Peur de me tromper', 'Je ne sais pas quoi répondre', 'Personne avec qui pratiquer', 'Trou de mémoire'],
  q4Title: 'Combien de temps parles-tu à voix haute par semaine ?',
  q4Jokes: {
    normal: 'Parler à voix haute développe la mémoire musculaire.',
    durona: 'Lire en silence ne sert à rien bordel, ouvre ta bouche !',
  },
  q4Options: ['Zéro', 'Moins de 10 minutes', 'Quelques minutes', 'Beaucoup'],
  q5Title: 'Combien de minutes par jour tiens-tu avec moi ?',
  q5Jokes: {
    normal: 'Quelques minutes par jour battent des heures le dimanche !',
    durona: 'Choisis bien avant de venir pleurer que je tape trop fort !',
  },
  q5Options: [
    { id: '5', label: '5 min', roastNormal: 'Rapide et efficace !', roastDurona: '5 putains de minutes ? À peine échauffé !' },
    { id: '10', label: '10 min', roastNormal: 'Super rythme quotidien !', roastDurona: '10 min suffisent pour massacrer tes fautes !' },
    { id: '20', label: '20 min', roastNormal: 'Belle progression !', roastDurona: '20 min ? Putain, là tu parles sérieux !' },
    { id: '30', label: '30 min', roastNormal: 'Engagement impressionnant !', roastDurona: 'UNE DEMI-HEURE ?! Tu aimes vraiment souffrir !' },
  ],
  q6Title: 'Ta confiance à l’oral va décoller',
  q6Subtitle: 'Comparaison estimée de l’aisance à l’oral',
  q6WithTonics: 'Avec Tonics (voix chaque jour)',
  q6WithoutTonics: 'Étudier sans parler',
  q6Joke: {
    normal: 'Parler tous les jours entraîne ton cerveau à répondre sans traduire.',
    durona: 'Parle-moi chaque jour ou reste bloqué à vie, bordel !',
  },
  q7Title: 'création de ton plan',
  q8Title: 'Regarde la différence',
  q8Subtitle: 'Minutes parlées par semaine',
  q8AloneLabel: 'Parler seul',
  q8TonicsLabel: 'Parler avec Tonics',
  q8Btn: 'je veux voir mon plan',
  navHome: 'Accueil',
  navVoice: 'Voix',
  navQuiz: 'Quiz',
  navLessons: 'Leçons',
  navChat: 'Chat',
  navProgress: 'Progrès',
  voiceBannerTitle: 'Appel Vocal en Direct',
  voiceBannerDesc: 'Parle en temps réel avec Tonics comme au téléphone.',
  startCall: 'Appeler',
  endCall: 'Raccrocher',
  liveActive: 'Appel actif',
  quizTitle: 'Quiz Intelligent',
  nextQuestion: 'Question suivante',
  lessonsTitle: 'Leçons par Étapes',
  chatTitle: 'Chat Écrit',
  chatPlaceholder: 'Écris ta réponse pour pratiquer...',
  sendBtn: 'Envoyer',
  progressTitle: 'Tes Progrès',
  weeklyMinutes: 'Minutes cette semaine',
  dayStreak: 'Série de jours',
  avgScore: 'Note de prononciation',
  settingsTitle: 'Paramètres',
  saveChanges: 'Enregistrer',
  personalityLabel: 'Personnalité',
  voiceLabel: 'Voix et personnage',
  backBtn: 'Retour',
};

const JA: UIStrings = {
  ...PT,
  heroTitleA: 'さあ、',
  heroTitleB: 'あなたの番です。',
  heroSubtitle: 'トニックス (Tonics)：リアルタイム音声で学べるAI語学チューター (りあるたいむ おんせい AI チューター)。',
  learnLabel: '学びたい言語 (まなびたい げんご / manabitai gengo)',
  explainLabel: '説明の言語 (せつめいの げんご / setsumei no gengo)',
  continueBtn: '続ける (つづける / tsuzukeru)',
  hasAccount: 'プランがありますか？',
  signIn: 'すぐに入る (はいる / hairu)',
  voiceTitle: '声とキャラクターを選ぶ (こえと きゃらくたー)',
  voiceSubtitle: '男性の声は男の子、女性の声は女の子が表示されます。',
  listenSample: 'サンプルを聞く (きく / kiku)',
  listeningSample: '再生中... (さいせいちゅう)',
  confirmVoice: 'この声に決定 (けってい / kettei)',
  personalityQuestion: '始める前に：やさしくする？それとも厳しくする？',
  normalTitle: 'ノーマル (のーまる / Normal)',
  normalDesc: 'やさしく丁寧。暴言ゼロ。',
  duronaTitle: 'スパルタ (すぱるた / Tough)',
  duronaDesc: '容赦なし！ミスを容赦なくツッコむよ。',
  duronaWarningTitle: '確認メッセージ (かくにん)',
  duronaWarningText: '大声でツッコみ、容赦ない言葉で間違いをいじります。それでもOK？',
  acceptSwearing: 'OK、厳しくして！',
  chooseOtherWay: 'やさしい方にする',
  duronaAcceptedShout: 'おおおお！ボコボコに鍛えられたいのかこのヤロウ？！覚悟しろ！',
  letsGo: 'いこう！',
  nextBtn: '次へ (つぎへ / tsugi e)',
  stepOf: 'ステップ',
  q1Title: 'どのくらいで自然に話せるようになりたい？',
  q1Jokes: {
    normal: '無理せず、自分のペースを選ぼうね！',
    durona: '1週間で泣いて逃げ出さないか見ものだなコラ！',
  },
  q1Options: [
    { id: '1w', animal: '⚡', label: '1週間 (いっしゅうかん)', phrase: '7日間スプリント' },
    { id: '1m', animal: '🐆', label: '1ヶ月 (いっかげつ / 1-kagetsu)', phrase: '超スピード (ちょうすぴーど)' },
    { id: '3m', animal: '🦊', label: '3ヶ月 (さんかげつ / 3-kagetsu)', phrase: 'おすすめバランス', recommended: true },
    { id: '6m', animal: '🐢', label: '6ヶ月 (ろっかげつ / 6-kagetsu)', phrase: 'コツコツ着実' },
    { id: '1y', animal: '🐘', label: '1年 (いちねん / 1-nen)', phrase: 'マイペース' },
  ],
  q2Title: '今のレベルはどれくらい？',
  q2Jokes: {
    normal: '正直に教えてね、そこからスタートしよう！',
    durona: '嘘つくなよボケ、最初の一言で全部バレるからな！',
  },
  q2Options: [
    'ゼロ (ぜろ / Zero)',
    '少しの単語 (すこしの たんご)',
    '基本ならなんとか (きほん)',
    '普通に話せる (ふつうに はなせる)',
    'ほとんど話せる (ほとんど)',
  ],
  q3Title: '話すときに何がブレーキになってる？',
  q3Jokes: {
    normal: '誰でも最初はそうだよ。一緒に乗り越えよう！',
    durona: 'どうせ頭が真っ白になって固まるだけだろこの野郎！',
  },
  q3Options: [
    '間違えるのが恥ずかしい (まちがえるのが はずかしい)',
    '何て返せばいいか分からない',
    '練習する相手がいない',
    '頭が真っ白になる (あたまが まっしろ)',
  ],
  q4Title: '週にどれくらい声に出して話してる？',
  q4Jokes: {
    normal: '声に出すと口の筋肉が覚えてくれるよ！',
    durona: '黙って画面見てるだけとか論外だぞ！さっさと声出せコラ！',
  },
  q4Options: ['ゼロ (0分)', '10分未満 (10ぷんみまん)', '少しだけ', 'かなり話してる'],
  q5Title: '毎日何分なら私と頑張れる？',
  q5Jokes: {
    normal: '毎日少しずつの練習が一番強いよ！',
    durona: 'あとでキツいとか泣き言ほざくなよ、しっかり選べ！',
  },
  q5Options: [
    { id: '5', label: '5分 (ごふん)', roastNormal: 'サクッと習慣化！', roastDurona: 'たった5分？！ウォーミングアップにもならんわ！' },
    { id: '10', label: '10分 (じゅっぷん)', roastNormal: '毎日の良いスタート！', roastDurona: '10分あればお前のミスをたっぷりシバけるな！' },
    { id: '20', label: '20分 (にじゅっぷん)', roastNormal: 'ぐんぐん伸びるペース！', roastDurona: '20分？！ようやく本気出しやがったな！' },
    { id: '30', label: '30分 (さんじゅっぷん)', roastNormal: 'すごいやる気だね！', roastDurona: '30分も！？ドMかお前は、最高だぜ！' },
  ],
  q6Title: '話す自信が一気に伸びる',
  q6Subtitle: '会話自信度の比較 (かいわ じしんど)',
  q6WithTonics: 'トニックスと毎日音声会話',
  q6WithoutTonics: '会話なしで勉強',
  q6Joke: {
    normal: '毎日話すと翻訳せずに返事ができるようになるよ。',
    durona: '毎日俺としゃべるか、一生黙ったまま終わるか選べコラ！',
  },
  q7Title: 'あなた専用のプランを作成中 (さくせいちゅう)',
  q8Title: '実際の差を見てみよう',
  q8Subtitle: '週あたりの実際の会話時間 (分)',
  q8AloneLabel: '一人で練習',
  q8TonicsLabel: 'トニックスと会話',
  q8Btn: 'マイプランを見る (まいぷらん)',
  navHome: 'ホーム',
  navVoice: '音声',
  navQuiz: 'クイズ',
  navLessons: 'レッスン',
  navChat: 'チャット',
  navProgress: '進捗',
  voiceBannerTitle: 'リアルタイム音声通話 (つうわ)',
  voiceBannerDesc: '電話のようにトニックスと生会話しよう。',
  startCall: '通話を開始 (かいし)',
  endCall: '通話を終了 (しゅうりょう)',
  liveActive: '通話中',
  quizTitle: 'AIクイズ (くいず)',
  nextQuestion: '次の問題へ (つぎへ)',
  lessonsTitle: 'ステージ別レッスン',
  chatTitle: 'テキストチャット',
  chatPlaceholder: '練習したい文を入力してください...',
  sendBtn: '送信 (そうしん)',
  progressTitle: '学習の進捗 (しんちょく)',
  weeklyMinutes: '今週の会話時間',
  dayStreak: '連続記録 (れんぞく)',
  avgScore: '発音スコア (はつおん)',
  settingsTitle: '設定 (せってい)',
  saveChanges: '保存して閉じる',
  personalityLabel: '性格モード',
  voiceLabel: '声とキャラクター',
  backBtn: '戻る (もどる)',
};

const IT: UIStrings = {
  ...EN,
  heroTitleA: 'Ora tocca',
  heroTitleB: 'a te.',
  heroSubtitle: 'Sono Tonics: la tua tutor AI di lingue con voce in tempo reale.',
  learnLabel: 'Voglio imparare',
  explainLabel: 'Tonics spiega in',
  continueBtn: 'Continua',
  backBtn: 'Indietro',
  navHome: 'Home',
  navVoice: 'Voce',
  navQuiz: 'Quiz',
  navLessons: 'Lezioni',
  navChat: 'Chat',
  navProgress: 'Progressi',
  sendBtn: 'Invia',
  settingsTitle: 'Impostazioni',
  saveChanges: 'Salva e chiudi',
};

const DE: UIStrings = {
  ...EN,
  heroTitleA: 'Jetzt bist',
  heroTitleB: 'du dran.',
  heroSubtitle: 'Ich bin Tonics: dein KI-Sprachtutor für Echtzeit-Sprachgespräche.',
  learnLabel: 'Ich möchte lernen',
  explainLabel: 'Tonics erklärt auf',
  continueBtn: 'Weiter',
  backBtn: 'Zurück',
  navHome: 'Start',
  navVoice: 'Stimme',
  navQuiz: 'Quiz',
  navLessons: 'Lektionen',
  navChat: 'Chat',
  navProgress: 'Fortschritt',
  sendBtn: 'Senden',
  settingsTitle: 'Einstellungen',
  saveChanges: 'Speichern',
};

const ZH: UIStrings = {
  ...EN,
  heroTitleA: '现在轮到',
  heroTitleB: '你了。',
  heroSubtitle: '我是 Tonics：你的实时 AI 语音语言导师。',
  learnLabel: '我想学习',
  explainLabel: 'Tonics 讲解语言',
  continueBtn: '继续',
  backBtn: '返回',
  navHome: '首页',
  navVoice: '语音',
  navQuiz: '测验',
  navLessons: '课程',
  navChat: '聊天',
  navProgress: '进度',
  sendBtn: '发送',
  settingsTitle: '设置',
  saveChanges: '保存并关闭',
};

const KO: UIStrings = {
  ...EN,
  heroTitleA: '이제',
  heroTitleB: '당신 차례예요.',
  heroSubtitle: '저는 Tonics: 실시간 AI 음성 언어 튜터입니다.',
  learnLabel: '배우고 싶은 언어',
  explainLabel: 'Tonics 설명 언어',
  continueBtn: '계속하기',
  backBtn: '뒤로',
  navHome: '홈',
  navVoice: '음성',
  navQuiz: '퀴즈',
  navLessons: '레슨',
  navChat: '채팅',
  navProgress: '진도',
  sendBtn: '보내기',
  settingsTitle: '설정',
  saveChanges: '저장 및 닫기',
};

const AR: UIStrings = {
  ...EN,
  heroTitleA: 'الآن حان',
  heroTitleB: 'دورك.',
  heroSubtitle: 'أنا Tonics: معلمتك الذكية للغات بالصوت المباشر في الوقت الحقيقي.',
  learnLabel: 'أريد أن أتعلم',
  explainLabel: 'Tonics تشرح بـ',
  continueBtn: 'متابعة',
  backBtn: 'رجوع',
  navHome: 'الرئيسية',
  navVoice: 'الصوت',
  navQuiz: 'اختبار',
  navLessons: 'الدروس',
  navChat: 'دردشة',
  navProgress: 'التقدم',
  sendBtn: 'إرسال',
  settingsTitle: 'الإعدادات',
  saveChanges: 'حفظ وإغلاق',
};

const RU: UIStrings = {
  ...EN,
  heroTitleA: 'Теперь твоя',
  heroTitleB: 'очередь.',
  heroSubtitle: 'Я Tonics: твой AI-репетитор языков с живым голосом в реальном времени.',
  learnLabel: 'Я хочу учить',
  explainLabel: 'Tonics объясняет на',
  continueBtn: 'Продолжить',
  backBtn: 'Назад',
  navHome: 'Главная',
  navVoice: 'Голос',
  navQuiz: 'Тест',
  navLessons: 'Уроки',
  navChat: 'Чат',
  navProgress: 'Прогресс',
  sendBtn: 'Отправить',
  settingsTitle: 'Настройки',
  saveChanges: 'Сохранить',
};

const HI: UIStrings = {
  ...EN,
  heroTitleA: 'अब आपकी',
  heroTitleB: 'बारी है।',
  heroSubtitle: 'मैं Tonics हूँ: रीयल-टाइम वॉइस के साथ आपकी AI भाषा ट्यूटर।',
  learnLabel: 'मैं सीखना चाहता हूँ',
  explainLabel: 'Tonics समझाएगी',
  continueBtn: 'जारी रखें',
  backBtn: 'वापस',
  navHome: 'होम',
  navVoice: 'आवाज़',
  navQuiz: 'क्विज़',
  navLessons: 'पाठ',
  navChat: 'चैट',
  navProgress: 'प्रगति',
  sendBtn: 'भेजें',
  settingsTitle: 'सेटिंग्स',
  saveChanges: 'सहेजें',
};

export const UI_COPY: Record<Language, UIStrings> = {
  pt: PT,
  en: EN,
  es: ES,
  fr: FR,
  ja: JA,
  it: IT,
  de: DE,
  zh: ZH,
  ko: KO,
  ar: AR,
  ru: RU,
  hi: HI,
};
