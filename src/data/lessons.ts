import { Language } from './i18n';

export interface LessonPhrase {
  target: string;
  hiragana?: string;
  romaji?: string;
  meaning: Record<Language, string>;
}

export interface LessonStage {
  id: string;
  stageNumber: number;
  title: Record<Language, string>;
  description: Record<Language, string>;
  phrases: Record<Language, LessonPhrase[]>;
}

type CoreLangMap = {
  pt: string;
  en: string;
  es: string;
  fr: string;
  ja: string;
  it?: string;
  de?: string;
  zh?: string;
  ko?: string;
  ar?: string;
  ru?: string;
  hi?: string;
};

function l(base: CoreLangMap): Record<Language, string> {
  return {
    pt: base.pt,
    en: base.en,
    es: base.es,
    fr: base.fr,
    ja: base.ja,
    it: base.it || base.en,
    de: base.de || base.en,
    zh: base.zh || base.en,
    ko: base.ko || base.en,
    ar: base.ar || base.en,
    ru: base.ru || base.en,
    hi: base.hi || base.en,
  };
}

export const LESSON_STAGES: LessonStage[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    title: l({
      pt: 'Fase 1 · Primeiros Cumprimentos',
      en: 'Stage 1 · First Greetings',
      es: 'Fase 1 · Primeros Saludos',
      fr: 'Étape 1 · Premières Salutations',
      ja: 'ステージ1 · 最初の挨拶 (さいしょの あいさつ)',
      it: 'Fase 1 · Primi Saluti',
      de: 'Stufe 1 · Erste Begrüßungen',
      zh: '第1阶段 · 初次问候',
      ko: '1단계 · 첫인사',
      ar: 'المرحلة 1 · التحيات الأولى',
      ru: 'Этап 1 · Первые приветствия',
      hi: 'चरण 1 · पहला अभिवादन',
    }),
    description: l({
      pt: 'Quebre o gelo com naturalidade nos primeiros segundos.',
      en: 'Break the ice naturally in the first few seconds.',
      es: 'Rompe el hielo con naturalidad en segundos.',
      fr: 'Brise la glace naturellement dès les premières secondes.',
      ja: '最初の数秒で自然に会話を始めよう。',
      it: 'Rompi il ghiaccio con naturalezza nei primi secondi.',
      de: 'Brich das Eis in den ersten Sekunden ganz natürlich.',
      zh: '在最初几秒内自然地打破僵局。',
      ko: '처음 몇 초 안에 자연스럽게 대화를 시작해 보세요.',
      ar: 'اكسر الجليد بشكل طبيعي في الثواني الأولى.',
      ru: 'Начните разговор естественно с первых секунд.',
      hi: 'पहले कुछ सेकंड में स्वाभाविक रूप से बातचीत शुरू करें।',
    }),
    phrases: {
      pt: [
        {
          target: 'Tudo bem? Prazer em te conhecer!',
          meaning: l({
            pt: 'Tudo bem? Prazer!',
            en: 'How are you? Nice to meet you!',
            es: '¿Todo bien? ¡Un placer!',
            fr: 'Ça va ? Enchanté !',
            ja: '元気？はじめまして！',
          }),
        },
        {
          target: 'Como foi o seu dia hoje?',
          meaning: l({
            pt: 'Como foi seu dia?',
            en: 'How was your day today?',
            es: '¿Cómo estuvo tu día hoy?',
            fr: "Comment s'est passée ta journée ?",
            ja: '今日はどうだった？',
          }),
        },
      ],
      en: [
        {
          target: "Hey! How's it going today?",
          meaning: l({
            pt: 'Ei! Como estão as coisas hoje?',
            en: 'Casual greeting',
            es: '¡Hola! ¿Cómo va todo hoy?',
            fr: 'Salut ! Comment ça va ?',
            ja: 'やあ！今日の調子はどう？',
          }),
        },
        {
          target: 'Nice to finally meet you!',
          meaning: l({
            pt: 'Prazer em finalmente te conhecer!',
            en: 'Friendly introduction',
            es: '¡Qué gusto conocerte al fin!',
            fr: 'Ravi de enfin te rencontrer !',
            ja: 'やっと会えて嬉しいよ！',
          }),
        },
      ],
      es: [
        {
          target: '¡Hola! ¿Qué tal te va hoy?',
          meaning: l({
            pt: 'Olá! Como você está hoje?',
            en: 'Hi! How is it going today?',
            es: 'Saludo cercano',
            fr: 'Salut ! Comment ça va ?',
            ja: 'こんにちは！今日の調子はどう？',
          }),
        },
        {
          target: '¡Mucho gusto en conocerte!',
          meaning: l({
            pt: 'Muito prazer em te conhecer!',
            en: 'Very nice to meet you!',
            es: 'Presentación amable',
            fr: 'Très ravi de te connaître !',
            ja: 'お会いできて嬉しいです！',
          }),
        },
      ],
      fr: [
        {
          target: 'Salut ! Comment ça va aujourd’hui ?',
          meaning: l({
            pt: 'Oi! Como vai hoje?',
            en: 'Hi! How are you today?',
            es: '¡Hola! ¿Cómo estás hoy?',
            fr: 'Salutation naturelle',
            ja: 'やあ！今日は元気？',
          }),
        },
        {
          target: 'Enchanté de faire ta connaissance !',
          meaning: l({
            pt: 'Prazer em te conhecer!',
            en: 'Nice to meet you!',
            es: '¡Encantado de conocerte!',
            fr: 'Présentation chaleureuse',
            ja: 'はじめまして！',
          }),
        },
      ],
      ja: [
        {
          target: 'こんにちは！お元気ですか？',
          hiragana: 'こんにちは！おげんきですか？',
          romaji: 'Konnichiwa! Ogenki desu ka?',
          meaning: l({
            pt: 'Olá! Tudo bem?',
            en: 'Hello! How are you?',
            es: '¡Hola! ¿Cómo estás?',
            fr: 'Bonjour ! Comment allez-vous ?',
            ja: '丁寧な挨拶',
          }),
        },
        {
          target: 'はじめまして、よろしくお願いします。',
          hiragana: 'はじめまして、よろしくおねがいします。',
          romaji: 'Hajimemashite, yoroshiku onegaishimasu.',
          meaning: l({
            pt: 'Prazer em conhecê-lo!',
            en: 'Nice to meet you!',
            es: '¡Mucho gusto!',
            fr: 'Enchanté !',
            ja: '自己紹介の挨拶',
          }),
        },
      ],
      it: [
        {
          target: 'Ciao! Come stai oggi?',
          meaning: l({
            pt: 'Oi! Como você está hoje?',
            en: 'Hi! How are you today?',
            es: '¡Hola! ¿Cómo estás hoy?',
            fr: 'Salut ! Comment tu vas ?',
            ja: 'やあ！今日元気？',
            it: 'Saluto amichevole',
          }),
        },
        {
          target: 'Piacere di conoscerti!',
          meaning: l({
            pt: 'Prazer em te conhecer!',
            en: 'Nice to meet you!',
            es: '¡Mucho gusto en conocerte!',
            fr: 'Ravi de te rencontrer !',
            ja: 'はじめまして！',
            it: 'Presentazione',
          }),
        },
      ],
      de: [
        {
          target: 'Hallo! Wie geht es dir heute?',
          meaning: l({
            pt: 'Olá! Como você está hoje?',
            en: 'Hello! How are you today?',
            es: '¡Hola! ¿Cómo estás hoy?',
            fr: 'Salut ! Comment ça va ?',
            ja: 'こんにちは！調子はどう？',
            de: 'Freundliche Begrüßung',
          }),
        },
        {
          target: 'Schön, dich kennenzulernen!',
          meaning: l({
            pt: 'Prazer em te conhecer!',
            en: 'Nice to meet you!',
            es: '¡Encantado de conocerte!',
            fr: 'Ravi de faire ta connaissance !',
            ja: 'お会いできて嬉しいです！',
            de: 'Vorstellung',
          }),
        },
      ],
      zh: [
        {
          target: '你好！你今天好吗？',
          romaji: 'Nǐ hǎo! Nǐ jīntiān hǎo ma?',
          meaning: l({
            pt: 'Olá! Como você está hoje?',
            en: 'Hello! How are you today?',
            es: '¡Hola! ¿Cómo estás hoy?',
            fr: 'Bonjour ! Comment vas-tu ?',
            ja: 'こんにちは！今日はどう？',
            zh: '日常问候',
          }),
        },
        {
          target: '很高兴认识你！',
          romaji: 'Hěn gāoxìng rènshi nǐ!',
          meaning: l({
            pt: 'Muito prazer em te conhecer!',
            en: 'Nice to meet you!',
            es: '¡Mucho gusto en conocerte!',
            fr: 'Ravi de te rencontrer !',
            ja: 'お会いできて嬉しいです！',
            zh: '初次见面',
          }),
        },
      ],
      ko: [
        {
          target: '안녕하세요! 오늘 어때요?',
          romaji: 'Annyeonghaseyo! Oneul eottaeyo?',
          meaning: l({
            pt: 'Olá! Como você está hoje?',
            en: 'Hello! How are you today?',
            es: '¡Hola! ¿Cómo estás hoy?',
            fr: 'Bonjour ! Comment ça va ?',
            ja: 'こんにちは！今日はどう？',
            ko: '정중한 인사',
          }),
        },
        {
          target: '만나서 반가워요!',
          romaji: 'Mannaseo bangawoyo!',
          meaning: l({
            pt: 'Prazer em te conhecer!',
            en: 'Nice to meet you!',
            es: '¡Mucho gusto!',
            fr: 'Enchanté !',
            ja: 'はじめまして！',
            ko: '첫 만남 인사',
          }),
        },
      ],
      ar: [
        {
          target: 'مرحبا! كيف حالك اليوم؟',
          romaji: 'Marhaban! Kayfa haluka al-yawm?',
          meaning: l({
            pt: 'Olá! Como você está hoje?',
            en: 'Hello! How are you today?',
            es: '¡Hola! ¿Cómo estás hoy?',
            fr: 'Bonjour ! Comment vas-tu ?',
            ja: 'こんにちは！元気ですか？',
            ar: 'تحية ودودة',
          }),
        },
        {
          target: 'تشرفت بمعرفتك!',
          romaji: 'Tasharraftu bima‘rifatik!',
          meaning: l({
            pt: 'Prazer em te conhecer!',
            en: 'Nice to meet you!',
            es: '¡Mucho gusto!',
            fr: 'Enchanté !',
            ja: 'はじめまして！',
            ar: 'تعارف',
          }),
        },
      ],
      ru: [
        {
          target: 'Привет! Как твои дела сегодня?',
          romaji: 'Privet! Kak tvoi dela segodnya?',
          meaning: l({
            pt: 'Oi! Como estão suas coisas hoje?',
            en: 'Hi! How are you doing today?',
            es: '¡Hola! ¿Cómo te va hoy?',
            fr: 'Salut ! Comment ça va ?',
            ja: 'やあ！調子はどう？',
            ru: 'Дружеское приветствие',
          }),
        },
        {
          target: 'Очень приятно познакомиться!',
          romaji: 'Ochen priyatno poznakomitsya!',
          meaning: l({
            pt: 'Muito prazer em te conhecer!',
            en: 'Very nice to meet you!',
            es: '¡Mucho gusto en conocerte!',
            fr: 'Très ravi de te rencontrer !',
            ja: 'はじめまして！',
            ru: 'Знакомство',
          }),
        },
      ],
      hi: [
        {
          target: 'नमस्ते! आज आप कैसे हैं?',
          romaji: 'Namaste! Aaj aap kaise hain?',
          meaning: l({
            pt: 'Olá! Como você está hoje?',
            en: 'Hello! How are you today?',
            es: '¡Hola! ¿Cómo estás hoy?',
            fr: 'Bonjour ! Comment allez-vous ?',
            ja: 'こんにちは！お元気ですか？',
            hi: 'अभिवादन',
          }),
        },
        {
          target: 'आपसे मिलकर बहुत खुशी हुई!',
          romaji: 'Aapse milkar bahut khushi hui!',
          meaning: l({
            pt: 'Muito prazer em te conhecer!',
            en: 'So nice to meet you!',
            es: '¡Mucho gusto en conocerte!',
            fr: 'Ravi de vous rencontrer !',
            ja: 'お会いできて嬉しいです！',
            hi: 'परिचय',
          }),
        },
      ],
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    title: l({
      pt: 'Fase 2 · Café & Restaurante',
      en: 'Stage 2 · Café & Restaurant',
      es: 'Fase 2 · Café y Restaurante',
      fr: 'Étape 2 · Café & Restaurant',
      ja: 'ステージ2 · カフェとレストラン (かふぇ と れすとらん)',
      it: 'Fase 2 · Bar & Ristorante',
      de: 'Stufe 2 · Café & Restaurant',
      zh: '第2阶段 · 咖啡馆与餐厅',
      ko: '2단계 · 카페 & 레스토랑',
      ar: 'المرحلة 2 · المقهى والمطعم',
      ru: 'Этап 2 · Кафе и ресторан',
      hi: 'चरण 2 · कैफे और रेस्तरां',
    }),
    description: l({
      pt: 'Peça comida, bebida e a conta sem travar.',
      en: 'Order food, drinks, and ask for the check effortlessly.',
      es: 'Pide comida, bebida y la cuenta sin dudar.',
      fr: 'Commande un repas et demande l’addition sans hésiter.',
      ja: '注文やお会計をスムーズに言えるようになろう。',
      it: 'Ordina cibo, bevande e chiedi il conto senza esitare.',
      de: 'Bestelle Essen, Getränke und bitte locker um die Rechnung.',
      zh: '流利点餐、点饮料和结账。',
      ko: '음식과 음료를 주문하고 계산서를 요청해 보세요.',
      ar: 'اطلب الطعام والمشروبات والحساب بثقة.',
      ru: 'Заказывайте еду, напитки и просите счёт уверенно.',
      hi: 'खाना, पेय और बिल आराम से मांगना सीखें।',
    }),
    phrases: {
      pt: [
        {
          target: 'Você pode me trazer um café, por favor?',
          meaning: l({
            pt: 'Pedido educado',
            en: 'Could you bring me a coffee, please?',
            es: '¿Me traes un café, por favor?',
            fr: 'Tu peux m’apporter un café ?',
            ja: 'コーヒーをお願いします。',
          }),
        },
        {
          target: 'A conta, quando puder, obrigado!',
          meaning: l({
            pt: 'Pedir a conta',
            en: 'The bill when you can, thanks!',
            es: 'La cuenta cuando puedas, ¡gracias!',
            fr: "L'addition quand vous pouvez, merci !",
            ja: 'お会計をお願いします！',
          }),
        },
      ],
      en: [
        {
          target: 'Could I get an iced coffee, please?',
          meaning: l({
            pt: 'Poderia me dar um café gelado, por favor?',
            en: 'Polite order',
            es: '¿Me das un café helado, por favor?',
            fr: 'Je pourrais avoir un café glacé ?',
            ja: 'アイスコーヒーをいただけますか？',
          }),
        },
        {
          target: 'Can we have the check when you have a moment?',
          meaning: l({
            pt: 'Pode trazer a conta quando tiver um momento?',
            en: 'Asking for the bill',
            es: '¿Nos trae la cuenta cuando pueda?',
            fr: 'On peut avoir l’addition ?',
            ja: 'お会計をお願いできますか？',
          }),
        },
      ],
      es: [
        {
          target: '¿Me pones un café con leche, por favor?',
          meaning: l({
            pt: 'Me vê um café com leite, por favor?',
            en: 'Can I have a latte, please?',
            es: 'Pedido de cafetería',
            fr: 'Un café au lait, s’il vous plaît ?',
            ja: 'カフェラテをお願いします。',
          }),
        },
        {
          target: '¿Nos trae la cuenta, por favor?',
          meaning: l({
            pt: 'Pode nos trazer a conta?',
            en: 'Could you bring us the bill?',
            es: 'Pedir la cuenta',
            fr: "L'addition s'il vous plaît ?",
            ja: 'お会計をお願いします。',
          }),
        },
      ],
      fr: [
        {
          target: 'Je voudrais un café allongé, s’il vous plaît.',
          meaning: l({
            pt: 'Eu gostaria de um café americano, por favor.',
            en: 'I would like an Americano, please.',
            es: 'Quisiera un café largo, por favor.',
            fr: 'Commande au café',
            ja: 'アメリカーノをお願いします。',
          }),
        },
        {
          target: 'L’addition, s’il vous plaît !',
          meaning: l({
            pt: 'A conta, por favor!',
            en: 'The check, please!',
            es: '¡La cuenta, por favor!',
            fr: 'Demander la note',
            ja: 'お会計お願いします！',
          }),
        },
      ],
      ja: [
        {
          target: 'すみません、コーヒーを一つお願いします。',
          hiragana: 'すみません、こーひーを ひとつ おねがいします。',
          romaji: 'Sumimasen, kōhī o hitotsu onegaishimasu.',
          meaning: l({
            pt: 'Com licença, um café por favor.',
            en: 'Excuse me, one coffee please.',
            es: 'Disculpe, un café por favor.',
            fr: 'Excusez-moi, un café s’il vous plaît.',
            ja: 'カフェでの注文',
          }),
        },
        {
          target: 'お会計をお願いします。',
          hiragana: 'おかいけいを おねがいします。',
          romaji: 'Okaikei o onegaishimasu.',
          meaning: l({
            pt: 'A conta, por favor.',
            en: 'Check, please.',
            es: 'La cuenta, por favor.',
            fr: "L'addition, s'il vous plaît.",
            ja: 'お会計のフレーズ',
          }),
        },
      ],
      it: [
        {
          target: 'Vorrei un caffè, per favore.',
          meaning: l({
            pt: 'Eu gostaria de um café, por favor.',
            en: 'I would like a coffee, please.',
            es: 'Quisiera un café, por favor.',
            fr: 'Je voudrais un café, s’il vous plaît.',
            ja: 'コーヒーを一つお願いします。',
            it: 'Ordinare al bar',
          }),
        },
        {
          target: 'Il conto, per favore!',
          meaning: l({
            pt: 'A conta, por favor!',
            en: 'The check, please!',
            es: '¡La cuenta, por favor!',
            fr: "L'addition, s'il vous plaît !",
            ja: 'お会計お願いします！',
            it: 'Chiedere il conto',
          }),
        },
      ],
      de: [
        {
          target: 'Ich hätte gern einen Kaffee, bitte.',
          meaning: l({
            pt: 'Eu gostaria de um café, por favor.',
            en: 'I would like a coffee, please.',
            es: 'Quisiera un café, por favor.',
            fr: 'Je voudrais un café, s’il vous plaît.',
            ja: 'コーヒーをお願いします。',
            de: 'Bestellung',
          }),
        },
        {
          target: 'Die Rechnung, bitte!',
          meaning: l({
            pt: 'A conta, por favor!',
            en: 'The bill, please!',
            es: '¡La cuenta, por favor!',
            fr: "L'addition, s'il vous plaît !",
            ja: 'お会計お願いします！',
            de: 'Bezahlen',
          }),
        },
      ],
      zh: [
        {
          target: '请给我一杯咖啡。',
          romaji: 'Qǐng gěi wǒ yì bēi kāfēi.',
          meaning: l({
            pt: 'Por favor, me dê um café.',
            en: 'Please give me a cup of coffee.',
            es: 'Por favor, deme un café.',
            fr: 'Un café, s’il vous plaît.',
            ja: 'コーヒーを一杯ください。',
            zh: '点咖啡',
          }),
        },
        {
          target: '买单，谢谢！',
          romaji: 'Mǎidān, xièxie!',
          meaning: l({
            pt: 'A conta, obrigado!',
            en: 'Check please, thank you!',
            es: '¡La cuenta, gracias!',
            fr: 'L’addition, merci !',
            ja: 'お会計、ありがとう！',
            zh: '结账',
          }),
        },
      ],
      ko: [
        {
          target: '커피 한 잔 주세요.',
          romaji: 'Keopi han jan juseyo.',
          meaning: l({
            pt: 'Um café, por favor.',
            en: 'One coffee, please.',
            es: 'Un café, por favor.',
            fr: 'Un café, s’il vous plaît.',
            ja: 'コーヒーを一杯ください。',
            ko: '카페 주문',
          }),
        },
        {
          target: '계산서 좀 주세요!',
          romaji: 'Gyesanseo jom juseyo!',
          meaning: l({
            pt: 'A conta, por favor!',
            en: 'The bill, please!',
            es: '¡La cuenta, por favor!',
            fr: "L'addition, s'il vous plaît !",
            ja: 'お会計をお願いします！',
            ko: '계산 요청',
          }),
        },
      ],
      ar: [
        {
          target: 'أريد كوب قهوة من فضلك.',
          romaji: 'Uridu kub qahwa min fadlik.',
          meaning: l({
            pt: 'Quero um café, por favor.',
            en: 'I would like a coffee, please.',
            es: 'Quiero un café, por favor.',
            fr: 'Je voudrais un café, s’il vous plaît.',
            ja: 'コーヒーをお願いします。',
            ar: 'طلب قهوة',
          }),
        },
        {
          target: 'الحساب من فضلك!',
          romaji: 'Al-hisab min fadlik!',
          meaning: l({
            pt: 'A conta, por favor!',
            en: 'The bill, please!',
            es: '¡La cuenta, por favor!',
            fr: "L'addition, s'il vous plaît !",
            ja: 'お会計をお願いします！',
            ar: 'طلب الفاتورة',
          }),
        },
      ],
      ru: [
        {
          target: 'Можно мне один кофе, пожалуйста?',
          romaji: 'Mozhno mne odin kofe, pozhaluysta?',
          meaning: l({
            pt: 'Posso pedir um café, por favor?',
            en: 'Could I have one coffee, please?',
            es: '¿Me da un café, por favor?',
            fr: 'Puis-je avoir un café, s’il vous plaît ?',
            ja: 'コーヒーを一ついただけますか？',
            ru: 'Заказ кофе',
          }),
        },
        {
          target: 'Счёт, пожалуйста!',
          romaji: 'Schyot, pozhaluysta!',
          meaning: l({
            pt: 'A conta, por favor!',
            en: 'The check, please!',
            es: '¡La cuenta, por favor!',
            fr: "L'addition, s'il vous plaît !",
            ja: 'お会計お願いします！',
            ru: 'Просьба счёта',
          }),
        },
      ],
      hi: [
        {
          target: 'कृपया मुझे एक कॉफ़ी दीजिए।',
          romaji: 'Kripya mujhe ek coffee dijiye.',
          meaning: l({
            pt: 'Por favor, me dê um café.',
            en: 'Please give me a coffee.',
            es: 'Por favor, deme un café.',
            fr: 'Un café, s’il vous plaît.',
            ja: 'コーヒーを一つください。',
            hi: 'ऑर्डर करना',
          }),
        },
        {
          target: 'बिल दीजिए, धन्यवाद!',
          romaji: 'Bill dijiye, dhanyavaad!',
          meaning: l({
            pt: 'A conta, obrigado!',
            en: 'The bill please, thank you!',
            es: '¡La cuenta, gracias!',
            fr: 'L’addition, merci !',
            ja: 'お会計お願いします！',
            hi: 'बिल मांगना',
          }),
        },
      ],
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    title: l({
      pt: 'Fase 3 · Viagens & Aeroporto',
      en: 'Stage 3 · Travel & Airport',
      es: 'Fase 3 · Viajes y Aeropuerto',
      fr: 'Étape 3 · Voyage & Aéroport',
      ja: 'ステージ3 · 旅行と空港 (りょこう と くうこう)',
      it: 'Fase 3 · Viaggi & Aeroporto',
      de: 'Stufe 3 · Reisen & Flughafen',
      zh: '第3阶段 · 旅行与机场',
      ko: '3단계 · 여행 & 공항',
      ar: 'المرحلة 3 · السفر والمطار',
      ru: 'Этап 3 · Путешествия и аэропорт',
      hi: 'चरण 3 · यात्रा और एयरपोर्ट',
    }),
    description: l({
      pt: 'Direções, embarque e check-in no hotel.',
      en: 'Directions, boarding gates, and hotel check-in.',
      es: 'Direcciones, embarque y registro en el hotel.',
      fr: 'Itinéraires, embarquement et enregistrement à l’hôtel.',
      ja: '道案内やホテルのチェックインで使える表現。',
      it: 'Indicazioni, imbarchi e check-in in hotel.',
      de: 'Wegbeschreibungen, Boarding und Hotel-Check-in.',
      zh: '问路、登机口和酒店入住。',
      ko: '길 찾기, 탑승구, 호텔 체크인 표현.',
      ar: 'الاتجاهات وبوابات الصعود وتسجيل الفندق.',
      ru: 'Направления, выход на посадку и заселение в отель.',
      hi: 'दिशाएँ, बोर्डिंग गेट और होटल चेक-इन।',
    }),
    phrases: {
      pt: [
        {
          target: 'Onde fica o portão de embarque número cinco?',
          meaning: l({
            pt: 'Perguntar portão',
            en: 'Where is boarding gate number five?',
            es: '¿Dónde está la puerta de embarque cinco?',
            fr: "Où est la porte d'embarquement cinq ?",
            ja: '5番搭乗口はどこですか？',
          }),
        },
      ],
      en: [
        {
          target: 'Excuse me, where is gate B12?',
          meaning: l({
            pt: 'Com licença, onde fica o portão B12?',
            en: 'Finding your gate',
            es: 'Disculpa, ¿dónde está la puerta B12?',
            fr: 'Excusez-moi, où est la porte B12 ?',
            ja: 'すみません、B12ゲートはどこですか？',
          }),
        },
      ],
      es: [
        {
          target: 'Disculpe, ¿dónde está la parada del autobús?',
          meaning: l({
            pt: 'Com licença, onde fica o ponto de ônibus?',
            en: 'Excuse me, where is the bus stop?',
            es: 'Pedir indicaciones',
            fr: "Où est l'arrêt de bus ?",
            ja: 'すみません、バス停はどこですか？',
          }),
        },
      ],
      fr: [
        {
          target: 'Excusez-moi, où se trouve la gare la plus proche ?',
          meaning: l({
            pt: 'Com licença, onde fica a estação mais próxima?',
            en: 'Where is the nearest train station?',
            es: '¿Dónde está la estación más cercana?',
            fr: 'Demander son chemin',
            ja: 'すみません、一番近い駅はどこですか？',
          }),
        },
      ],
      ja: [
        {
          target: 'すみません、駅はどこですか？',
          hiragana: 'すみません、えきは どこですか？',
          romaji: 'Sumimasen, eki wa doko desu ka?',
          meaning: l({
            pt: 'Com licença, onde fica a estação?',
            en: 'Excuse me, where is the station?',
            es: 'Disculpe, ¿dónde está la estación?',
            fr: 'Excusez-moi, où est la gare ?',
            ja: '道を聞くフレーズ',
          }),
        },
      ],
      it: [
        {
          target: 'Scusi, dov’è la stazione più vicina?',
          meaning: l({
            pt: 'Com licença, onde fica a estação mais próxima?',
            en: 'Excuse me, where is the nearest station?',
            es: 'Disculpe, ¿dónde está la estación más cercana?',
            fr: 'Excusez-moi, où est la gare la plus proche ?',
            ja: 'すみません、一番近い駅はどこですか？',
            it: 'Chiedere indicazioni',
          }),
        },
      ],
      de: [
        {
          target: 'Entschuldigung, wo ist der Bahnhof?',
          meaning: l({
            pt: 'Com licença, onde fica a estação de trem?',
            en: 'Excuse me, where is the train station?',
            es: 'Disculpe, ¿dónde está la estación?',
            fr: 'Excusez-moi, où est la gare ?',
            ja: 'すみません、駅はどこですか？',
            de: 'Nach dem Weg fragen',
          }),
        },
      ],
      zh: [
        {
          target: '请问，地铁站在哪里？',
          romaji: 'Qǐngwèn, dìtiězhàn zài nǎlǐ?',
          meaning: l({
            pt: 'Com licença, onde fica a estação de metrô?',
            en: 'Excuse me, where is the subway station?',
            es: 'Disculpe, ¿dónde está el metro?',
            fr: 'Excusez-moi, où est le métro ?',
            ja: 'すみません、地下鉄の駅はどこですか？',
            zh: '问路',
          }),
        },
      ],
      ko: [
        {
          target: '실례지만, 지하철역이 어디예요?',
          romaji: 'Sillyejiman, jihacheoryeogi eodiyeyo?',
          meaning: l({
            pt: 'Com licença, onde fica a estação de metrô?',
            en: 'Excuse me, where is the subway station?',
            es: 'Disculpe, ¿dónde está el metro?',
            fr: 'Excusez-moi, où est le métro ?',
            ja: 'すみません、地下鉄の駅はどこですか？',
            ko: '길 묻기',
          }),
        },
      ],
      ar: [
        {
          target: 'عذراً، أين بوابة الصعود؟',
          romaji: 'Udhran, ayna bawwabat al-su‘ud?',
          meaning: l({
            pt: 'Com licença, onde fica o portão de embarque?',
            en: 'Excuse me, where is the boarding gate?',
            es: 'Disculpe, ¿dónde está la puerta de embarque?',
            fr: 'Excusez-moi, où est la porte d’embarquement ?',
            ja: 'すみません、搭乗口はどこですか？',
            ar: 'السؤال عن البوابة',
          }),
        },
      ],
      ru: [
        {
          target: 'Извините, где находится вокзал?',
          romaji: 'Izvinite, gde nakhoditsya vokzal?',
          meaning: l({
            pt: 'Com licença, onde fica a estação?',
            en: 'Excuse me, where is the station?',
            es: 'Disculpe, ¿dónde está la estación?',
            fr: 'Excusez-moi, où est la gare ?',
            ja: 'すみません、駅はどこですか？',
            ru: 'Спросить дорогу',
          }),
        },
      ],
      hi: [
        {
          target: 'माफ़ कीजिए, स्टेशन कहाँ है?',
          romaji: 'Maaf kijiye, station kahan hai?',
          meaning: l({
            pt: 'Com licença, onde fica a estação?',
            en: 'Excuse me, where is the station?',
            es: 'Disculpe, ¿dónde está la estación?',
            fr: 'Excusez-moi, où est la gare ?',
            ja: 'すみません、駅はどこですか？',
            hi: 'रास्ता पूछना',
          }),
        },
      ],
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    title: l({
      pt: 'Fase 4 · Opiniões & Dia a Dia',
      en: 'Stage 4 · Opinions & Daily Life',
      es: 'Fase 4 · Opiniones y Día a Día',
      fr: 'Étape 4 · Opinions & Quotidien',
      ja: 'ステージ4 · 意見と日常会話 (いけん と にちじょう)',
      it: 'Fase 4 · Opinioni & Vita Quotidiana',
      de: 'Stufe 4 · Meinungen & Alltag',
      zh: '第4阶段 · 观点与日常生活',
      ko: '4단계 · 의견 & 일상',
      ar: 'المرحلة 4 · الآراء والحياة اليومية',
      ru: 'Этап 4 · Мнения и повседневная жизнь',
      hi: 'चरण 4 · राय और रोज़मर्रा की बातचीत',
    }),
    description: l({
      pt: 'Concorde, discorde e conte histórias do seu dia.',
      en: 'Agree, disagree, and share stories from your day.',
      es: 'Opina, coincide y cuenta cosas de tu día.',
      fr: 'Donne ton avis et raconte ta journée.',
      ja: '自分の意見や一日の出来事を伝えよう。',
      it: 'Esprimi accordi, opinioni e racconta la tua giornata.',
      de: 'Stimme zu, widersprich und erzähle von deinem Tag.',
      zh: '表达赞同、不同意见和日常故事。',
      ko: '동의하거나 의견을 말하고 일상을 공유해 보세요.',
      ar: 'عبّر عن رأيك وشارك قصص يومك.',
      ru: 'Выражайте согласие и делитесь историями дня.',
      hi: 'अपनी राय दें और दिन की बातें साझा करें।',
    }),
    phrases: {
      pt: [
        {
          target: 'Na minha opinião, faz muito sentido!',
          meaning: l({
            pt: 'Concordar com estilo',
            en: 'In my opinion, that makes total sense!',
            es: 'En mi opinión, ¡tiene mucho sentido!',
            fr: 'À mon avis, ça a beaucoup de sens !',
            ja: '私の意見では、とても納得できます！',
          }),
        },
      ],
      en: [
        {
          target: 'Honestly, I totally agree with you on that.',
          meaning: l({
            pt: 'Sinceramente, concordo totalmente com você nisso.',
            en: 'Expressing agreement',
            es: 'Sinceramente, estoy totalmente de acuerdo.',
            fr: 'Honnêtement, je suis tout à fait d’accord.',
            ja: '正直、それには完全に賛成だよ。',
          }),
        },
      ],
      es: [
        {
          target: 'La verdad es que me parece una gran idea.',
          meaning: l({
            pt: 'Na verdade acho uma ótima ideia.',
            en: 'Actually I think it is a great idea.',
            es: 'Expresar opinión',
            fr: 'En fait, je trouve que c’est une bonne idée.',
            ja: '正直、すごくいいアイデアだと思う！',
          }),
        },
      ],
      fr: [
        {
          target: 'Franchement, je trouve que c’est une excellente idée.',
          meaning: l({
            pt: 'Sinceramente, acho uma excelente ideia.',
            en: 'Honestly, I think that is a great idea.',
            es: 'Francamente, es una excelente idea.',
            fr: 'Donner son avis',
            ja: '正直、それは素晴らしいアイデアだと思う。',
          }),
        },
      ],
      ja: [
        {
          target: '私もそう思います！すごくいいですね。',
          hiragana: 'わたしも そう おもいます！すごく いいですね。',
          romaji: 'Watashi mo sō omoimasu! Sugoku ii desu ne.',
          meaning: l({
            pt: 'Eu também acho! Muito bom.',
            en: 'I think so too! That is great.',
            es: '¡Yo también lo creo! Qué bien.',
            fr: 'Je pense aussi ! C’est super.',
            ja: '賛成を表すフレーズ',
          }),
        },
      ],
      it: [
        {
          target: 'Secondo me è davvero una grande idea!',
          meaning: l({
            pt: 'Na minha opinião, é uma ótima ideia!',
            en: 'In my opinion, it is really a great idea!',
            es: 'En mi opinión, ¡es una gran idea!',
            fr: 'À mon avis, c’est vraiment une super idée !',
            ja: 'それは本当にいいアイデアだと思います！',
            it: 'Esprimere opinione',
          }),
        },
      ],
      de: [
        {
          target: 'Meiner Meinung nach ist das eine super Idee!',
          meaning: l({
            pt: 'Na minha opinião, essa é uma super ideia!',
            en: 'In my opinion, that is a great idea!',
            es: 'En mi opinión, ¡es una gran idea!',
            fr: 'À mon avis, c’est une super idée !',
            ja: 'それは素晴らしいアイデアだと思います！',
            de: 'Meinung sagen',
          }),
        },
      ],
      zh: [
        {
          target: '我觉得这个主意太棒了！',
          romaji: 'Wǒ juéde zhège zhǔyi tài bàng le!',
          meaning: l({
            pt: 'Eu acho que essa ideia é incrível!',
            en: 'I think this idea is awesome!',
            es: '¡Creo que esta idea es genial!',
            fr: 'Je trouve cette idée géniale !',
            ja: 'このアイデアは最高だと思います！',
            zh: '表达赞成',
          }),
        },
      ],
      ko: [
        {
          target: '제 생각에는 정말 좋은 아이디어예요!',
          romaji: 'Je saenggageneun jeongmal joeun aidieoyeyo!',
          meaning: l({
            pt: 'Na minha opinião, é uma ideia muito boa!',
            en: 'In my opinion, it is a really good idea!',
            es: '¡En mi opinión es una muy buena idea!',
            fr: 'À mon avis, c’est une très bonne idée !',
            ja: '本当に良いアイデアだと思います！',
            ko: '의견 말하기',
          }),
        },
      ],
      ar: [
        {
          target: 'في رأيي، هذه فكرة رائعة جداً!',
          romaji: 'Fi ra’yi, hadhihi fikra ra’i‘a jiddan!',
          meaning: l({
            pt: 'Na minha opinião, essa é uma ideia incrível!',
            en: 'In my opinion, this is a very great idea!',
            es: '¡En mi opinión, es una idea increíble!',
            fr: 'À mon avis, c’est une excellente idée !',
            ja: 'とても素晴らしいアイデアだと思います！',
            ar: 'التعبير عن الرأي',
          }),
        },
      ],
      ru: [
        {
          target: 'По-моему, это отличная идея!',
          romaji: 'Po-moyemu, eto otlichnaya ideya!',
          meaning: l({
            pt: 'Na minha opinião, é uma ótima ideia!',
            en: 'In my opinion, that is a great idea!',
            es: '¡En mi opinión, es una gran idea!',
            fr: 'À mon avis, c’est une excellente idée !',
            ja: '素晴らしいアイデアだと思います！',
            ru: 'Выразить мнение',
          }),
        },
      ],
      hi: [
        {
          target: 'मेरी राय में यह बहुत अच्छा विचार है!',
          romaji: 'Meri raay mein yah bahut achha vichaar hai!',
          meaning: l({
            pt: 'Na minha opinião, é uma ótima ideia!',
            en: 'In my opinion, this is a great idea!',
            es: '¡En mi opinión, es una gran idea!',
            fr: 'À mon avis, c’est une excellente idée !',
            ja: 'とても良いアイデアだと思います！',
            hi: 'राय देना',
          }),
        },
      ],
    },
  },
];
