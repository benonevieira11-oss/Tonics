import React, { useState, useEffect, useRef } from 'react';
import {
  Music,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ExternalLink,
  Search,
  Sparkles,
  Radio,
  X,
  Minimize2,
  Maximize2,
  Headphones,
  Check,
} from 'lucide-react';
import { sfx } from '../utils/soundEffects';

export interface StudyMusicTrack {
  id: string;
  title: string;
  artist: string;
  category: 'lofi' | 'classical' | 'ambient' | 'nature' | 'custom';
  audioUrl?: string;
  youtubeQuery?: string;
  spotifyQuery?: string;
}

const CURATED_STUDY_TRACKS: StudyMusicTrack[] = [
  {
    id: 'lofi_study_1',
    title: 'Lo-Fi Chill Study Beats',
    artist: 'Tonics Focus Lounge',
    category: 'lofi',
    // High-performance royalty-free ambient audio streams
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3',
    youtubeQuery: 'lofi hip hop radio beats to relax study to',
    spotifyQuery: 'lofi beats focus study',
  },
  {
    id: 'lofi_study_2',
    title: 'Midnight Coffee & Code',
    artist: 'Chillhop Alpha',
    category: 'lofi',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=lofi-chill-medium-version-159456.mp3',
    youtubeQuery: 'lofi hip hop study music midnight coffee',
    spotifyQuery: 'chill study lofi',
  },
  {
    id: 'ambient_alpha',
    title: 'Ondas Alfa & Foco Profundo',
    artist: 'Binaural Brainwave',
    category: 'ambient',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=deep-meditation-ambient-110055.mp3',
    youtubeQuery: 'alpha waves study music deep focus 432hz',
    spotifyQuery: 'deep focus binaural beats',
  },
  {
    id: 'classical_focus',
    title: 'Clássico para Memória & Estudo',
    artist: 'Mozart & Chopin Relax',
    category: 'classical',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/10/14/audio_9939f792cb.mp3?filename=classical-piano-ambient-12345.mp3',
    youtubeQuery: 'classical music for studying mozart effect',
    spotifyQuery: 'classical focus study',
  },
  {
    id: 'nature_rain',
    title: 'Chuva Suave na Janela & Café',
    artist: 'Cozy Atmosphere',
    category: 'nature',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2021/09/06/audio_8232932230.mp3?filename=gentle-rain-ambient-ambient-sound-for-sleep-and-relaxation-7440.mp3',
    youtubeQuery: 'rain sounds for studying cozy room ambience',
    spotifyQuery: 'gentle rain focus study',
  },
];

interface StudyMusicPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  requestedTrackQuery?: string | null;
  onClearRequestedQuery?: () => void;
}

export const StudyMusicPlayerModal: React.FC<StudyMusicPlayerProps> = ({
  isOpen,
  onClose,
  requestedTrackQuery,
  onClearRequestedQuery,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<StudyMusicTrack>(CURATED_STUDY_TRACKS[0]);
  const [volume, setVolume] = useState<number>(0.25);
  const [isMuted, setIsMuted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [customSongs, setCustomSongs] = useState<StudyMusicTrack[]>([]);
  const [activeCategory, setActiveCategory] = useState<'all' | 'lofi' | 'ambient' | 'classical' | 'nature' | 'custom'>('all');

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize or handle track request
  useEffect(() => {
    if (requestedTrackQuery && requestedTrackQuery.trim()) {
      const q = requestedTrackQuery.trim();
      const existing = CURATED_STUDY_TRACKS.find(
        (t) => t.title.toLowerCase().includes(q.toLowerCase()) || t.artist.toLowerCase().includes(q.toLowerCase())
      );
      if (existing) {
        handlePlayTrack(existing);
      } else {
        const newTrack: StudyMusicTrack = {
          id: 'custom_' + Date.now(),
          title: q,
          artist: 'Música Escolhida',
          category: 'custom',
          youtubeQuery: q,
          spotifyQuery: q,
        };
        setCustomSongs((prev) => [newTrack, ...prev]);
        setCurrentTrack(newTrack);
        setIsPlaying(true);
      }
      onClearRequestedQuery?.();
    }
  }, [requestedTrackQuery]);

  // Audio control
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }
    const audio = audioRef.current;
    audio.volume = isMuted ? 0 : volume;

    if (currentTrack.audioUrl) {
      if (audio.src !== currentTrack.audioUrl) {
        audio.src = currentTrack.audioUrl;
        if (isPlaying) {
          audio.play().catch(() => setIsPlaying(false));
        }
      } else if (isPlaying && audio.paused) {
        audio.play().catch(() => setIsPlaying(false));
      } else if (!isPlaying && !audio.paused) {
        audio.pause();
      }
    } else {
      audio.pause();
    }
  }, [currentTrack, isPlaying, volume, isMuted]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayTrack = (track: StudyMusicTrack) => {
    sfx.select();
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    sfx.tap();
    setIsPlaying((prev) => !prev);
  };

  const handleOpenSpotify = (track: StudyMusicTrack) => {
    sfx.action();
    const query = encodeURIComponent(track.spotifyQuery || `${track.title} ${track.artist}`);
    window.open(`https://open.spotify.com/search/${query}`, '_blank', 'noopener,noreferrer');
  };

  const handleOpenYoutube = (track: StudyMusicTrack) => {
    sfx.action();
    const query = encodeURIComponent(track.youtubeQuery || `${track.title} ${track.artist}`);
    window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank', 'noopener,noreferrer');
  };

  const handleAddCustomSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    sfx.magic();
    const newTrack: StudyMusicTrack = {
      id: 'custom_' + Date.now(),
      title: q,
      artist: 'Pesquisa do Usuário',
      category: 'custom',
      youtubeQuery: q,
      spotifyQuery: q,
    };
    setCustomSongs((prev) => [newTrack, ...prev]);
    setCurrentTrack(newTrack);
    setIsPlaying(true);
    setSearchQuery('');
  };

  const allTracks = [...customSongs, ...CURATED_STUDY_TRACKS];
  const filteredTracks = allTracks.filter((t) => {
    if (activeCategory !== 'all' && t.category !== activeCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q);
    }
    return true;
  });

  if (!isOpen) return null;

  // Minimized Floating Player at bottom-right corner
  if (isMinimized) {
    return (
      <div className="fixed bottom-20 right-4 z-50 flex items-center gap-2 bg-neutral-900/95 border border-emerald-500/40 backdrop-blur-lg px-3 py-2 rounded-2xl shadow-2xl animate-fade-in">
        <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
          <Music className={`w-4 h-4 ${isPlaying ? 'animate-bounce' : ''}`} />
        </div>
        <div className="max-w-[120px] sm:max-w-[180px] truncate text-left">
          <div className="text-xs font-bold text-white truncate">{currentTrack.title}</div>
          <div className="text-[10px] text-neutral-400 truncate">{currentTrack.artist}</div>
        </div>
        <button
          type="button"
          onClick={handleTogglePlay}
          className="p-1.5 rounded-lg bg-emerald-400 text-black hover:bg-emerald-300 transition"
          title={isPlaying ? 'Pausar' : 'Tocar'}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
        </button>
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white transition"
          title="Expandir tocador de música"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white transition"
          title="Fechar"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="tonics-modal-pop bg-[#0D1117] border border-neutral-800 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-neutral-800 flex items-center justify-between gap-3 bg-neutral-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                Músicas para Estudo · Não Interrompe o Tonics
              </div>
              <h2 className="text-base sm:text-lg font-black font-display text-white">
                Música de Foco &amp; Playlists
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white transition"
              title="Minimizar para cantinho da tela enquanto estuda"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white transition"
              title="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Custom Song Input */}
        <div className="p-4 border-b border-neutral-800/80 bg-neutral-900/50 space-y-3">
          <form onSubmit={handleAddCustomSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Digite nome da música, artista ou playlist..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-bold text-xs flex items-center gap-1.5 shrink-0 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Achar &amp; Tocar</span>
            </button>
          </form>

          {/* Quick Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {[
              { id: 'all', label: 'Todas' },
              { id: 'lofi', label: '☕ Lo-Fi Beats' },
              { id: 'ambient', label: '🧠 Ondas Alfa' },
              { id: 'classical', label: '🎻 Clássico' },
              { id: 'nature', label: '🌧️ Chuva & Café' },
              { id: 'custom', label: '⭐ Minhas Músicas' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  activeCategory === cat.id
                    ? 'bg-neutral-200 text-black'
                    : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Track List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredTracks.map((track) => {
            const isSelected = currentTrack.id === track.id;
            return (
              <div
                key={track.id}
                className={`p-3 rounded-2xl border transition flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-emerald-950/30 border-emerald-500/50 text-white'
                    : 'bg-neutral-900/60 border-neutral-800/80 text-neutral-300 hover:bg-neutral-900'
                }`}
              >
                <div
                  className="flex items-center gap-3 min-w-0 cursor-pointer flex-1"
                  onClick={() => handlePlayTrack(track)}
                >
                  <button
                    type="button"
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                      isSelected && isPlaying
                        ? 'bg-emerald-400 text-black'
                        : 'bg-neutral-800 text-neutral-300 hover:text-white'
                    }`}
                  >
                    {isSelected && isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate flex items-center gap-1.5">
                      <span>{track.title}</span>
                      {isSelected && (
                        <span className="text-[10px] text-emerald-400 font-normal">
                          (Tocando)
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-neutral-400 truncate">
                      {track.artist}
                    </div>
                  </div>
                </div>

                {/* Spotify & YouTube Navigation Buttons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenSpotify(track)}
                    className="p-1.5 rounded-lg bg-[#1DB954]/15 border border-[#1DB954]/40 text-[#1DB954] hover:bg-[#1DB954]/30 text-[11px] font-bold flex items-center gap-1 transition"
                    title="Ouvir no Spotify"
                  >
                    <span>Spotify</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenYoutube(track)}
                    className="p-1.5 rounded-lg bg-red-600/15 border border-red-500/40 text-red-400 hover:bg-red-600/30 text-[11px] font-bold flex items-center gap-1 transition"
                    title="Ouvir no YouTube"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Current Player Bar */}
        <div className="p-4 border-t border-neutral-800 bg-neutral-950 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="w-11 h-11 rounded-2xl bg-emerald-400 text-black flex items-center justify-center hover:bg-emerald-300 transition shrink-0"
              title={isPlaying ? 'Pausar' : 'Tocar'}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
            </button>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate max-w-[200px]">
                {currentTrack.title}
              </div>
              <div className="text-[11px] text-neutral-400 truncate max-w-[200px]">
                {currentTrack.artist}
              </div>
            </div>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              className="text-neutral-400 hover:text-white transition"
              title={isMuted ? 'Desmutar' : 'Mutar música'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-red-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(parseFloat(e.target.value));
                if (isMuted) setIsMuted(false);
              }}
              className="w-24 sm:w-32 accent-emerald-400 h-1.5 rounded-lg bg-neutral-800"
              title="Volume da música de fundo (ideal 20% para não atrapalhar o estudo)"
            />
            <span className="text-[10px] text-neutral-400 tabular-nums w-8">
              {Math.round((isMuted ? 0 : volume) * 100)}%
            </span>

            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="ml-2 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-700 hover:border-emerald-400 text-xs font-bold text-white transition flex items-center gap-1"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Estudar com Música</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
