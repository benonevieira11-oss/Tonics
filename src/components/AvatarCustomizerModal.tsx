import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  Shuffle,
  RotateCcw,
  Eye,
  Crown,
  Sparkles,
  Check,
} from 'lucide-react';
import {
  AvatarCustomization,
  DEFAULT_AVATAR_CUSTOMIZATION,
  EYE_ACCESSORIES,
  HEAD_ACCESSORIES,
  AVATAR_AURAS,
  EyeCategory,
} from '../data/avatarCatalog';
import {
  EyeAccessorySvg,
  HeadAccessorySvg,
} from './AvatarAccessorySvg';
import { CharacterStage } from './CharacterStage';
import { Personality } from '../data/i18n';
import { sfx } from '../utils/soundEffects';

interface AvatarCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  gender: 'M' | 'F';
  personality: Personality;
  value: AvatarCustomization;
  onChange: (next: AvatarCustomization) => void;
}

const EYE_CATEGORY_LABELS: Array<{ id: 'all' | EyeCategory; label: string }> = [
  { id: 'all', label: 'Todos (540)' },
  { id: 'oculos', label: 'Óculos & Sol' },
  { id: 'cyber', label: 'Cyber & Visores' },
  { id: 'lentes', label: 'Íris & Brilho' },
  { id: 'anime', label: 'Festa & Anime' },
  { id: 'luxo', label: 'Luxo & Clássico' },
];

export const AvatarCustomizerModal: React.FC<AvatarCustomizerModalProps> = ({
  isOpen,
  onClose,
  gender,
  personality,
  value,
  onChange,
}) => {
  const [activeTab, setActiveTab] = useState<'eyes' | 'head'>('eyes');
  const [eyeCategory, setEyeCategory] = useState<'all' | EyeCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleEyeCount, setVisibleEyeCount] = useState(60);

  const filteredEyes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EYE_ACCESSORIES.filter((item) => {
      if (eyeCategory !== 'all' && item.category !== eyeCategory) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.id.includes(q)) return false;
      return true;
    });
  }, [eyeCategory, searchQuery]);

  if (!isOpen) return null;

  const displayedEyes = filteredEyes.slice(0, visibleEyeCount);

  const handleRandomize = () => {
    sfx.magic();
    const randomEye = EYE_ACCESSORIES[Math.floor(Math.random() * EYE_ACCESSORIES.length)];
    const headChoices = HEAD_ACCESSORIES.filter((h) => h.kind !== 'none');
    const randomHead = headChoices[Math.floor(Math.random() * headChoices.length)];
    const randomAura = AVATAR_AURAS[Math.floor(Math.random() * AVATAR_AURAS.length)];
    onChange({
      eyeAccessoryId: randomEye.id,
      headAccessoryId: randomHead.id,
      auraId: randomAura.id,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="tonics-modal-pop bg-[#0E1117] border border-neutral-800 rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-emerald-400">
              Estúdio de Estilo do Tonics · 540 Olhos + Chapéus + Acessórios
            </div>
            <h2 className="text-lg sm:text-xl font-black font-display text-white">
              Personalizar Avatar
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-sfx="magic"
              onClick={handleRandomize}
              className="px-3.5 py-2 rounded-xl bg-amber-400/15 border border-amber-400/50 text-amber-200 hover:bg-amber-400/25 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sortear Estilo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.select();
                onChange(DEFAULT_AVATAR_CUSTOMIZATION);
              }}
              className="px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white text-xs font-semibold flex items-center gap-1 transition"
              title="Voltar ao visual original"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Limpar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white transition"
              aria-label="Fechar Estúdio de Avatar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Split Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left Preview Stage */}
          <div className="lg:col-span-4 p-5 sm:p-6 bg-neutral-950/70 border-b lg:border-b-0 lg:border-r border-neutral-800 flex flex-col items-center justify-between gap-4">
            <div className="text-xs text-neutral-400 text-center">
              Prévia Ao Vivo em 3D (toque no avatar para testar!)
            </div>

            <div className="py-2">
              <CharacterStage
                gender={gender}
                personality={personality}
                mood="happy"
                pose="idle"
                size="lg"
                avatarCustomization={value}
              />
            </div>

            <div className="w-full space-y-2 text-xs bg-neutral-900/80 border border-neutral-800 rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-neutral-400">
                <span>Olhos:</span>
                <span className="text-white font-semibold truncate max-w-[190px]">
                  {EYE_ACCESSORIES.find((e) => e.id === value.eyeAccessoryId)?.name || 'Originais'}
                </span>
              </div>
              <div className="flex items-center justify-between text-neutral-400">
                <span>Cabeça:</span>
                <span className="text-white font-semibold truncate max-w-[190px]">
                  {HEAD_ACCESSORIES.find((h) => h.id === value.headAccessoryId)?.name || 'Natural'}
                </span>
              </div>
              <div className="flex items-center justify-between text-neutral-400">
                <span>Aura:</span>
                <span className="text-white font-semibold truncate max-w-[190px]">
                  {AVATAR_AURAS.find((a) => a.id === value.auraId)?.name || 'Natural'}
                </span>
              </div>
            </div>

            <button
              type="button"
              data-sfx="action"
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-black font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-lg"
            >
              <Check className="w-4 h-4" />
              <span>Usar Este Visual</span>
            </button>
          </div>

          {/* Right Catalog */}
          <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col gap-4">
            {/* Segmented Section Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-neutral-900 rounded-xl border border-neutral-800">
              <button
                type="button"
                onClick={() => setActiveTab('eyes')}
                className={`flex-1 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                  activeTab === 'eyes'
                    ? 'bg-emerald-400 text-black shadow-sm'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>Olhos ({EYE_ACCESSORIES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('head')}
                className={`flex-1 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition ${
                  activeTab === 'head'
                    ? 'bg-emerald-400 text-black shadow-sm'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                <Crown className="w-4 h-4" />
                <span>Acessórios & Auras</span>
              </button>
            </div>

            {/* TAB 1: 540 EYE ACCESSORIES */}
            {activeTab === 'eyes' && (
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setVisibleEyeCount(60);
                      }}
                      placeholder="Buscar nos 540 acessórios de olhos (ex: Aviador, Cyber, Ouro, Íris, Coração)..."
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                {/* Category filter buttons */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {EYE_CATEGORY_LABELS.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setEyeCategory(cat.id);
                        setVisibleEyeCount(60);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                        eyeCategory === cat.id
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                  <span className="ml-auto text-xs text-neutral-500 tabular-nums">
                    {filteredEyes.length} disponíveis
                  </span>
                </div>

                {/* None + 540 items Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.select();
                      onChange({ ...value, eyeAccessoryId: 'none' });
                    }}
                    className={`p-3 rounded-2xl border text-left transition flex flex-col items-center justify-center gap-2 min-h-[104px] ${
                      value.eyeAccessoryId === 'none'
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-600'
                    }`}
                  >
                    <Eye className="w-6 h-6 opacity-60" />
                    <span className="text-xs font-bold text-center">Olhos Originais</span>
                  </button>

                  {displayedEyes.map((item) => {
                    const selected = value.eyeAccessoryId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          sfx.select();
                          onChange({ ...value, eyeAccessoryId: item.id });
                        }}
                        className={`p-2.5 rounded-2xl border text-left transition flex flex-col items-center justify-between gap-1.5 min-h-[104px] ${
                          selected
                            ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-md'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-600'
                        }`}
                      >
                        <div className="w-full h-11 flex items-center justify-center bg-neutral-900/80 rounded-xl px-2">
                          <EyeAccessorySvg item={item} className="w-16 h-8" />
                        </div>
                        <div className="w-full text-[11px] font-semibold leading-tight text-center line-clamp-2">
                          {item.name}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {visibleEyeCount < filteredEyes.length && (
                  <div className="pt-2 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setVisibleEyeCount((c) => c + 90)}
                      className="px-5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 hover:border-emerald-400 text-xs font-bold text-white transition"
                    >
                      Mostrar mais +90 ({filteredEyes.length - visibleEyeCount} restantes)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleEyeCount(filteredEyes.length)}
                      className="px-4 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-neutral-600 text-xs font-semibold text-neutral-300 transition"
                    >
                      Ver todos ({filteredEyes.length})
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: HEAD ACCESSORIES & AURAS */}
            {activeTab === 'head' && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-neutral-300 flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-amber-400" />
                    <span>Chapéus, Coroas, Fones e Orelhinhas</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {HEAD_ACCESSORIES.map((head) => {
                      const selected = value.headAccessoryId === head.id;
                      return (
                        <button
                          key={head.id}
                          type="button"
                          onClick={() => {
                            sfx.select();
                            onChange({ ...value, headAccessoryId: head.id });
                          }}
                          className={`p-3 rounded-2xl border transition flex flex-col items-center gap-2 ${
                            selected
                              ? 'bg-emerald-500/15 border-emerald-400 text-white'
                              : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-600'
                          }`}
                        >
                          <div className="w-full h-11 rounded-xl bg-neutral-900 flex items-center justify-center">
                            {head.kind === 'none' ? (
                              <span className="text-xs text-neutral-500">Natural</span>
                            ) : (
                              <HeadAccessorySvg item={head} className="w-16 h-10" />
                            )}
                          </div>
                          <span className="text-[11px] font-semibold text-center leading-tight">
                            {head.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-neutral-800">
                  <div className="text-xs font-bold text-neutral-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Auras e Brilhos do Palco</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {AVATAR_AURAS.map((aura) => {
                      const selected = value.auraId === aura.id;
                      return (
                        <button
                          key={aura.id}
                          type="button"
                          onClick={() => {
                            sfx.select();
                            onChange({ ...value, auraId: aura.id });
                          }}
                          className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 ${
                            selected
                              ? 'bg-emerald-500/15 border-emerald-400 text-white'
                              : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-600'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full shrink-0 border border-white/30"
                            style={{ backgroundColor: aura.glowColor }}
                          />
                          <span className="text-xs font-semibold leading-tight">{aura.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
