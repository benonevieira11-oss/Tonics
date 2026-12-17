export type EyeCategory =
  | 'oculos'
  | 'cyber'
  | 'lentes'
  | 'anime'
  | 'luxo';

export interface EyeAccessoryItem {
  id: string;
  name: string;
  category: EyeCategory;
  shapeIndex: number;
  finishIndex: number;
  frameColor: string;
  lensColor: string;
  accentColor: string;
  lensOpacity: number;
  glow?: boolean;
}

export interface HeadAccessoryItem {
  id: string;
  name: string;
  kind: 'none' | 'crown' | 'headphones' | 'cap' | 'beret' | 'halo' | 'cat_ears' | 'visor_band' | 'wizard';
  primaryColor: string;
  accentColor: string;
}

export interface AuraEffectItem {
  id: string;
  name: string;
  ringClass: string;
  glowColor: string;
}

export interface AvatarCustomization {
  eyeAccessoryId: string;
  headAccessoryId: string;
  auraId: string;
}

export const DEFAULT_AVATAR_CUSTOMIZATION: AvatarCustomization = {
  eyeAccessoryId: 'none',
  headAccessoryId: 'head_none',
  auraId: 'aura_none',
};

const EYE_SHAPES: Array<{ name: string; category: EyeCategory }> = [
  { name: 'Aviador Clássico', category: 'oculos' },
  { name: 'Wayfarer Urbano', category: 'oculos' },
  { name: 'Redondo Retrô', category: 'oculos' },
  { name: 'Gatinho Estilizado', category: 'oculos' },
  { name: 'Hexagonal Moderno', category: 'oculos' },
  { name: 'Quadrado Oversized', category: 'oculos' },
  { name: 'Meia-Armação Executiva', category: 'luxo' },
  { name: 'Monóculo Aristocrata', category: 'luxo' },
  { name: 'Óculos Coroa Imperial', category: 'luxo' },
  { name: 'Lorgnette Diamante', category: 'luxo' },
  { name: 'Pince-Nez Vintage', category: 'luxo' },
  { name: 'Visor Ciclope Tático', category: 'cyber' },
  { name: 'Escudo Holográfico VR', category: 'cyber' },
  { name: 'Scanner Óptico Scouter', category: 'cyber' },
  { name: 'Lentes Matriz Binária', category: 'cyber' },
  { name: 'Viseira Dupla Laser', category: 'cyber' },
  { name: 'Viseira Asa Futurista', category: 'cyber' },
  { name: 'Íris Brilhante Estelar', category: 'lentes' },
  { name: 'Íris Chama Reluzente', category: 'lentes' },
  { name: 'Íris Felina Vertical', category: 'lentes' },
  { name: 'Íris Espiral Hipnótica', category: 'lentes' },
  { name: 'Íris Prisma Arco-Íris', category: 'lentes' },
  { name: 'Óculos Estrela K-Pop', category: 'anime' },
  { name: 'Óculos Coração Neon', category: 'anime' },
  { name: 'Óculos Pixel MLG', category: 'anime' },
  { name: 'Óculos Raio Relâmpago', category: 'anime' },
  { name: 'Máscara Baile Veneziano', category: 'anime' },
];

const EYE_FINISHES: Array<{
  label: string;
  frameColor: string;
  lensColor: string;
  accentColor: string;
  lensOpacity: number;
  glow: boolean;
}> = [
  { label: 'Preto Ônix', frameColor: '#111827', lensColor: '#030712', accentColor: '#9ca3af', lensOpacity: 0.78, glow: false },
  { label: 'Ouro Solar', frameColor: '#f59e0b', lensColor: '#fbbf24', accentColor: '#fef3c7', lensOpacity: 0.45, glow: true },
  { label: 'Esmeralda Viva', frameColor: '#10b981', lensColor: '#34d399', accentColor: '#a7f3d0', lensOpacity: 0.48, glow: true },
  { label: 'Ciano Cyber', frameColor: '#06b6d4', lensColor: '#22d3ee', accentColor: '#cffafe', lensOpacity: 0.52, glow: true },
  { label: 'Rubi Carmesim', frameColor: '#e11d48', lensColor: '#fb7185', accentColor: '#ffe4e6', lensOpacity: 0.5, glow: true },
  { label: 'Ametista Violeta', frameColor: '#8b5cf6', lensColor: '#a78bfa', accentColor: '#ede9fe', lensOpacity: 0.5, glow: true },
  { label: 'Prata Espelhado', frameColor: '#cbd5e1', lensColor: '#e2e8f0', accentColor: '#ffffff', lensOpacity: 0.65, glow: true },
  { label: 'Rosa Sakura', frameColor: '#ec4899', lensColor: '#f472b6', accentColor: '#fce7f3', lensOpacity: 0.46, glow: true },
  { label: 'Azul Safira', frameColor: '#2563eb', lensColor: '#60a5fa', accentColor: '#dbeafe', lensOpacity: 0.48, glow: true },
  { label: 'Laranja Vulcão', frameColor: '#ea580c', lensColor: '#fb923c', accentColor: '#ffedd5', lensOpacity: 0.5, glow: true },
  { label: 'Cristal Transparente', frameColor: '#e5e7eb', lensColor: '#f8fafc', accentColor: '#ffffff', lensOpacity: 0.22, glow: false },
  { label: 'Tartaruga Âmbar', frameColor: '#92400e', lensColor: '#d97706', accentColor: '#fde68a', lensOpacity: 0.42, glow: false },
  { label: 'Titânio Grafite', frameColor: '#475569', lensColor: '#1e293b', accentColor: '#94a3b8', lensOpacity: 0.7, glow: false },
  { label: 'Lima Neon', frameColor: '#65a30d', lensColor: '#a3e635', accentColor: '#ecfccb', lensOpacity: 0.52, glow: true },
  { label: 'Branco Pérola', frameColor: '#f8fafc', lensColor: '#bae6fd', accentColor: '#ffffff', lensOpacity: 0.4, glow: true },
  { label: 'Bronze Antigo', frameColor: '#b45309', lensColor: '#78350f', accentColor: '#fcd34d', lensOpacity: 0.62, glow: false },
  { label: 'Magenta Holográfico', frameColor: '#d946ef', lensColor: '#e879f9', accentColor: '#fae8ff', lensOpacity: 0.54, glow: true },
  { label: 'Turquesa Oceano', frameColor: '#0d9488', lensColor: '#2dd4bf', accentColor: '#ccfbf1', lensOpacity: 0.46, glow: true },
  { label: 'Carmim Escuro', frameColor: '#881337', lensColor: '#4c0519', accentColor: '#fda4af', lensOpacity: 0.72, glow: false },
  { label: 'Plasma Galáctico', frameColor: '#4f46e5', lensColor: '#818cf8', accentColor: '#38bdf8', lensOpacity: 0.56, glow: true },
];

export const EYE_ACCESSORIES: EyeAccessoryItem[] = EYE_SHAPES.flatMap((shape, shapeIndex) =>
  EYE_FINISHES.map((finish, finishIndex) => {
    const num = shapeIndex * EYE_FINISHES.length + finishIndex + 1;
    return {
      id: `eye_${String(num).padStart(3, '0')}`,
      name: `${shape.name} · ${finish.label}`,
      category: shape.category,
      shapeIndex,
      finishIndex,
      frameColor: finish.frameColor,
      lensColor: finish.lensColor,
      accentColor: finish.accentColor,
      lensOpacity: finish.lensOpacity,
      glow: finish.glow,
    };
  })
);

export const HEAD_ACCESSORIES: HeadAccessoryItem[] = [
  { id: 'head_none', name: 'Sem Chapéu/Acessório', kind: 'none', primaryColor: '#1f2937', accentColor: '#9ca3af' },
  { id: 'head_crown_gold', name: 'Coroa Real Dourada', kind: 'crown', primaryColor: '#f59e0b', accentColor: '#38bdf8' },
  { id: 'head_crown_crystal', name: 'Coroa Cristal Galáxia', kind: 'crown', primaryColor: '#818cf8', accentColor: '#f472b6' },
  { id: 'head_headphones_emerald', name: 'Headset Neon Esmeralda', kind: 'headphones', primaryColor: '#18181b', accentColor: '#10b981' },
  { id: 'head_headphones_pink', name: 'Headset Gamer Rosa', kind: 'headphones', primaryColor: '#1f2937', accentColor: '#f472b6' },
  { id: 'head_headphones_cyber', name: 'Headset Cyber Ciano', kind: 'headphones', primaryColor: '#0f172a', accentColor: '#22d3ee' },
  { id: 'head_cap_street', name: 'Boné Streetwear Preto', kind: 'cap', primaryColor: '#18181b', accentColor: '#10b981' },
  { id: 'head_cap_crimson', name: 'Boné Campeão Vermelho', kind: 'cap', primaryColor: '#be123c', accentColor: '#fde047' },
  { id: 'head_cap_sky', name: 'Boné Azul Turquesa', kind: 'cap', primaryColor: '#0284c7', accentColor: '#ffffff' },
  { id: 'head_beret_paris', name: 'Boina Parisiense Clássica', kind: 'beret', primaryColor: '#7f1d1d', accentColor: '#fde68a' },
  { id: 'head_beret_noir', name: 'Boina Artista Preta', kind: 'beret', primaryColor: '#171717', accentColor: '#e5e5e5' },
  { id: 'head_halo_gold', name: 'Auréola Estelar Dourada', kind: 'halo', primaryColor: '#fde047', accentColor: '#fef9c3' },
  { id: 'head_halo_cyan', name: 'Auréola Holográfica', kind: 'halo', primaryColor: '#22d3ee', accentColor: '#a5f3fc' },
  { id: 'head_cat_pink', name: 'Orelhinhas Gatinho Neon', kind: 'cat_ears', primaryColor: '#1f2937', accentColor: '#f472b6' },
  { id: 'head_cat_gold', name: 'Orelhinhas Gatinho Ouro', kind: 'cat_ears', primaryColor: '#292524', accentColor: '#fbbf24' },
  { id: 'head_cat_cyan', name: 'Orelhinhas Cyber Ciano', kind: 'cat_ears', primaryColor: '#0f172a', accentColor: '#22d3ee' },
  { id: 'head_band_ninja', name: 'Faixa Ninja Dourada', kind: 'visor_band', primaryColor: '#1e293b', accentColor: '#f59e0b' },
  { id: 'head_band_sport', name: 'Faixa Atleta Turbo', kind: 'visor_band', primaryColor: '#059669', accentColor: '#ffffff' },
  { id: 'head_wizard_indigo', name: 'Chapéu Sábio Estelar', kind: 'wizard', primaryColor: '#312e81', accentColor: '#fbbf24' },
  { id: 'head_wizard_crimson', name: 'Chapéu Mestre Rubi', kind: 'wizard', primaryColor: '#7f1d1d', accentColor: '#fde047' },
];

export const AVATAR_AURAS: AuraEffectItem[] = [
  { id: 'aura_none', name: 'Aura Natural', ringClass: 'border-emerald-400/75', glowColor: 'rgba(16,185,129,0.28)' },
  { id: 'aura_gold', name: 'Aura Ouro Campeão', ringClass: 'border-amber-400 shadow-amber-500/40', glowColor: 'rgba(245,158,11,0.45)' },
  { id: 'aura_cyber', name: 'Pulso Cyber Ciano', ringClass: 'border-cyan-400 shadow-cyan-500/45', glowColor: 'rgba(34,211,238,0.48)' },
  { id: 'aura_galaxy', name: 'Nebulosa Violeta', ringClass: 'border-violet-400 shadow-violet-500/45', glowColor: 'rgba(167,139,250,0.48)' },
  { id: 'aura_sakura', name: 'Brilho Sakura Rosa', ringClass: 'border-pink-400 shadow-pink-500/45', glowColor: 'rgba(244,114,182,0.46)' },
  { id: 'aura_inferno', name: 'Chama Suprema Rubi', ringClass: 'border-rose-500 shadow-rose-600/50', glowColor: 'rgba(244,63,94,0.52)' },
  { id: 'aura_prism', name: 'Prisma Arco-Íris', ringClass: 'border-sky-300 shadow-fuchsia-400/45', glowColor: 'rgba(192,132,252,0.45)' },
  { id: 'aura_mint', name: 'Brisa Esmeralda', ringClass: 'border-teal-400 shadow-teal-500/40', glowColor: 'rgba(45,212,191,0.42)' },
];

export function findEyeAccessory(id?: string): EyeAccessoryItem | null {
  if (!id || id === 'none') return null;
  return EYE_ACCESSORIES.find((e) => e.id === id) || null;
}

export function findHeadAccessory(id?: string): HeadAccessoryItem | null {
  if (!id || id === 'head_none') return null;
  return HEAD_ACCESSORIES.find((h) => h.id === id) || null;
}

export function findAura(id?: string): AuraEffectItem {
  return AVATAR_AURAS.find((a) => a.id === id) || AVATAR_AURAS[0];
}

export const AVATAR_STORAGE_KEY = 'tonics_avatar_v1';

export function loadAvatarCustomization(): AvatarCustomization {
  try {
    const raw = localStorage.getItem(AVATAR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_AVATAR_CUSTOMIZATION,
        ...(parsed && typeof parsed === 'object' ? parsed : {}),
      };
    }
  } catch {
    // ignore malformed avatar state
  }
  return DEFAULT_AVATAR_CUSTOMIZATION;
}

export function saveAvatarCustomization(value: AvatarCustomization): void {
  try {
    localStorage.setItem(AVATAR_STORAGE_KEY, JSON.stringify(value));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('tonics-avatar-changed'));
    }
  } catch {
    // ignore storage quota errors
  }
}
