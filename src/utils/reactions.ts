import { Personality } from '../data/i18n';
import { CharacterMood } from '../components/CharacterStage';

export interface TextReaction {
  mood: CharacterMood;
  cue?: string;
}

export function analyzeReactionFromText(
  text: string,
  role: 'user' | 'assistant',
  personality: Personality
): TextReaction {
  const raw = (text || '').trim();
  const lower = raw.toLowerCase();
  if (!lower) {
    return { mood: personality === 'durona' ? 'angry' : 'idle' };
  }

  // Gaze shift / distraction / facial movement cues
  if (
    /(desvi|olhou|olhando pro lado|olhar|distra|presta atenção|olha pra mim|olhando pra|câmera|camera|rosto|expressão|sorrindo|cara de|atrás|movimento)/i.test(
      lower
    )
  ) {
    return {
      mood: 'gazeShift',
      cue: '👀 Olha pra cá!',
    };
  }

  // Human emotion detection (sad, tired, anxious, frustrated, stressed)
  if (
    /(triste|cansad|desanimad|ansios|nervos|estressad|medo|difícil|chorar|chatead|exausto|desisto|sad|tired|nervous|anxious|stressed|overwhelmed|😢|😔|😩)/i.test(
      lower
    )
  ) {
    return {
      mood: 'empathy',
      cue:
        personality === 'durona'
          ? '🔥 Levanta a cabeça!'
          : '🫂 Tô com você!',
    };
  }

  // Laugh / teasing detection
  if (/(haha|hehe|kkkk|rsrs|lol|lmao|😂|🤣|deboch|zoando)/i.test(lower)) {
    return {
      mood: 'tease',
      cue: personality === 'durona' ? '😂 Zombaria!' : '😄 Haha!',
    };
  }

  // Web search / live info reaction
  if (
    role === 'assistant' &&
    /(pesquis|notícia|previsão|temperatura|cotação|agora são|hoje é|localização|cidade|segundo a web|atualizado)/i.test(
      lower
    )
  ) {
    return {
      mood: 'surprised',
      cue: '🌐 Tempo real!',
    };
  }

  // Praise / celebration detection
  if (
    /(mandou bem|parabéns|perfeito|excelente|isso aí|brabo|muito bom|acerto|consegui|obrigado|obrigada|valeu|amei|adorei|awesome|great job|perfect|nice|bravo|parfait|genial|すごい|最高|🎉|✨|👏|❤️)/i.test(
      lower
    )
  ) {
    return {
      mood: 'celebrate',
      cue: '🎉 Mandou bem!',
    };
  }

  // Friendly greeting / positive warmth
  if (
    role === 'user' &&
    /^(oi|olá|ola|bom dia|boa tarde|boa noite|hello|hi|hey|hola|bonjour|salut|こんにちは)/i.test(
      lower
    )
  ) {
    return {
      mood: personality === 'durona' ? 'surprised' : 'happy',
      cue: personality === 'durona' ? '👀 Bora começar!' : '👋 Oi!',
    };
  }

  // Durona / strong roast / error words
  const upperLetters = (raw.match(/[A-ZÀ-Ú]/g) || []).length;
  const totalLetters = (raw.match(/[A-Za-zÀ-ú]/g) || []).length || 1;
  const shoutRatio = upperLetters / totalLetters;

  if (
    /(porra|caralho|merda|cacete|puta|bosta|desgraça|acorda|errado|erro|burro|animal|hell|damn|fuck|shit|coño|mierda|putain|merde|ヤロウ|クソ|💢|🔥)/i.test(
      lower
    ) ||
    (personality === 'durona' && shoutRatio > 0.35 && raw.length > 8)
  ) {
    return {
      mood: 'angry',
      cue: '🔥 Pegando pesado!',
    };
  }

  // Surprise / confusion / question
  if (
    /(\?!|\?\?|uau|nossa|eita|caramba|sério|não entendi|nao entendi|como assim|ajuda|socorro|what\?!|wow|seriously|😲|🤯)/i.test(
      lower
    )
  ) {
    return {
      mood: 'surprised',
      cue: '😲 Eita!',
    };
  }

  if (role === 'user' && lower.endsWith('?')) {
    return {
      mood: 'thinking',
      cue: '🤔 Pensando...',
    };
  }

  return {
    mood: personality === 'durona' ? 'angry' : 'happy',
  };
}
