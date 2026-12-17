// Harmonic Web Audio API synthesizer giving every button & action in Tonics its own distinct, pleasant sound

let sharedAudioCtx: AudioContext | null = null;
let appSoundEnabled = true;
let lastSfxTimestamp = 0;
let globalSfxInstalled = false;

export function setAppSoundEnabled(enabled: boolean): void {
  appSoundEnabled = enabled;
}

export function isAppSoundEnabled(): boolean {
  return appSoundEnabled;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freqs: number[],
  options: {
    type?: OscillatorType;
    duration?: number;
    stepDelay?: number;
    volume?: number;
    slideTo?: number;
  } = {}
) {
  if (!appSoundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const {
    type = 'sine',
    duration = 0.11,
    stepDelay = 0.045,
    volume = 0.11,
    slideTo,
  } = options;

  const baseNow = ctx.currentTime;
  freqs.forEach((freq, idx) => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = baseNow + idx * stepDelay;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo && idx === freqs.length - 1) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
      }

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch {
      // ignore audio node errors
    }
  });
}

function markSfxFired() {
  lastSfxTimestamp = performance.now();
}

export type SfxKind =
  | 'nav'
  | 'menu'
  | 'select'
  | 'action'
  | 'success'
  | 'error'
  | 'magic'
  | 'send'
  | 'camera'
  | 'voice';

export const sfx = {
  /** Soft crystalline chime for back / screen navigation */
  nav() {
    markSfxFired();
    playTone([587.33, 783.99], { type: 'sine', duration: 0.12, stepDelay: 0.04, volume: 0.095 });
  },
  /** Airy rising triad for opening Menu / drawers / modals */
  menu() {
    markSfxFired();
    playTone([440, 554.37, 659.25], { type: 'triangle', duration: 0.11, stepDelay: 0.036, volume: 0.095 });
  },
  /** Tactile crisp glass tap for selecting options, tabs, toggles, voices */
  select() {
    markSfxFired();
    playTone([698.46], { type: 'sine', duration: 0.075, volume: 0.085, slideTo: 820 });
  },
  /** Warm energetic confirmation for primary CTAs & tasks */
  action() {
    markSfxFired();
    playTone([523.25, 783.99], { type: 'triangle', duration: 0.13, stepDelay: 0.045, volume: 0.11 });
  },
  /** Joyful bright arpeggio for wins & achievements */
  success() {
    markSfxFired();
    playTone([523.25, 659.25, 783.99, 1046.5], {
      type: 'triangle',
      duration: 0.15,
      stepDelay: 0.055,
      volume: 0.13,
    });
  },
  correct() {
    this.success();
  },
  click() {
    this.select();
  },
  /** Gentle warm low double-pulse for mistakes */
  error() {
    markSfxFired();
    playTone([220, 174.61], { type: 'triangle', duration: 0.16, stepDelay: 0.075, volume: 0.12 });
  },
  /** Shimmering sparkle chime for "Tonics você não lembra" & "Coisas que você não sabia" */
  magic() {
    markSfxFired();
    playTone([659.25, 880, 1174.66, 1567.98], {
      type: 'sine',
      duration: 0.16,
      stepDelay: 0.045,
      volume: 0.105,
    });
  },
  /** Crisp ascending pop for sending messages / prompts */
  send() {
    markSfxFired();
    playTone([493.88, 739.99], { type: 'sine', duration: 0.09, stepDelay: 0.03, volume: 0.095 });
  },
  /** Quick lens shutter chime */
  camera() {
    markSfxFired();
    playTone([987.77, 1318.51], { type: 'sine', duration: 0.07, stepDelay: 0.025, volume: 0.08 });
  },
  /** Warm mic ready tone */
  voice() {
    markSfxFired();
    playTone([440, 659.25], { type: 'sine', duration: 0.14, stepDelay: 0.045, volume: 0.11 });
  },
  /** Tactile physical touch / hit sensor feedback (0ms response) */
  touchImpact(intensity: 'suave' | 'insistente' | 'agressivo' = 'suave') {
    markSfxFired();
    if (intensity === 'agressivo') {
      playTone([155, 110, 290], { type: 'sawtooth', duration: 0.14, stepDelay: 0.025, volume: 0.15, slideTo: 95 });
    } else if (intensity === 'insistente') {
      playTone([520, 740], { type: 'triangle', duration: 0.09, stepDelay: 0.025, volume: 0.11 });
    } else {
      playTone([680, 920], { type: 'sine', duration: 0.08, stepDelay: 0.025, volume: 0.09 });
    }
  },
  pop() {
    this.select();
  },
  /** Ascending musical combo chime based on current streak */
  combo(streak = 1) {
    markSfxFired();
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51];
    const baseIdx = Math.min(scale.length - 2, Math.max(0, streak - 1));
    playTone([scale[baseIdx], scale[baseIdx + 1], scale[Math.min(scale.length - 1, baseIdx + 2)]], {
      type: 'triangle',
      duration: 0.14,
      stepDelay: 0.04,
      volume: 0.125,
    });
  },
  /** Triumphant rising level-up fanfare */
  levelUp() {
    markSfxFired();
    playTone([523.25, 659.25, 783.99, 1046.5, 1318.51], {
      type: 'triangle',
      duration: 0.16,
      stepDelay: 0.05,
      volume: 0.135,
    });
  },
  /** Mystery chest shimmer sound */
  mysteryReveal() {
    markSfxFired();
    playTone([587.33, 739.99, 880, 1174.66, 1479.98], {
      type: 'sine',
      duration: 0.18,
      stepDelay: 0.048,
      volume: 0.115,
    });
  },
  /** Crisp tactile card flip sound */
  cardFlip() {
    markSfxFired();
    playTone([420, 630], { type: 'sine', duration: 0.06, stepDelay: 0.02, volume: 0.08 });
  },
  /** Bright twin harmonic snap for matching a pair */
  pairMatch() {
    markSfxFired();
    playTone([659.25, 987.77, 1318.51], { type: 'sine', duration: 0.13, stepDelay: 0.035, volume: 0.115 });
  },
  /** Retro low thud when losing one of 5 lives */
  lifeLost() {
    markSfxFired();
    playTone([261.63, 196, 146.83], { type: 'sawtooth', duration: 0.18, stepDelay: 0.06, volume: 0.105 });
  },
};

// Light, upbeat procedural Web Audio music sequencer for Arcade mode
let musicLoopId: number | null = null;
let musicPlaying = false;
let musicStepIdx = 0;
let musicCurrentLevel = 1;

const MUSIC_BASS_NOTES = [130.81, 130.81, 164.81, 196.0, 174.61, 174.61, 196.0, 146.83];
const MUSIC_ARP_NOTES = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 783.99, 880.0, 783.99,
  659.25, 783.99, 1046.5, 783.99,
  587.33, 698.46, 880.0, 698.46,
];

export function setArcadeMusicLevel(lvl: number): void {
  musicCurrentLevel = Math.max(1, lvl);
}

export function isArcadeMusicPlaying(): boolean {
  return musicPlaying;
}

export function startArcadeMusic(): void {
  if (musicPlaying || typeof window === 'undefined') return;
  musicPlaying = true;
  musicStepIdx = 0;

  const scheduleStep = () => {
    if (!musicPlaying) return;
    if (appSoundEnabled) {
      const ctx = getAudioContext();
      if (ctx && ctx.state === 'running') {
        const now = ctx.currentTime;
        const step = musicStepIdx % 16;
        const shift = 1 + Math.min(0.18, Math.floor((musicCurrentLevel - 1) / 5) * 0.03);

        // Soft warm synth arpeggio note
        const arpFreq = MUSIC_ARP_NOTES[step] * shift;
        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(arpFreq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.022, now + 0.018);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.21);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.23);
        } catch {
          // ignore
        }

        // Subtle warm bass pulse on even beats
        if (step % 2 === 0) {
          const bassFreq = MUSIC_BASS_NOTES[(step / 2) % MUSIC_BASS_NOTES.length] * shift;
          try {
            const bOsc = ctx.createOscillator();
            const bGain = ctx.createGain();
            bOsc.type = 'triangle';
            bOsc.frequency.setValueAtTime(bassFreq, now);
            bGain.gain.setValueAtTime(0.001, now);
            bGain.gain.linearRampToValueAtTime(0.028, now + 0.02);
            bGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.3);
            bOsc.connect(bGain);
            bGain.connect(ctx.destination);
            bOsc.start(now);
            bOsc.stop(now + 0.32);
          } catch {
            // ignore
          }
        }
      }
    }
    musicStepIdx += 1;
    const stepMs = Math.max(210, 310 - Math.min(85, musicCurrentLevel * 5));
    musicLoopId = window.setTimeout(scheduleStep, stepMs);
  };

  scheduleStep();
}

export function stopArcadeMusic(): void {
  musicPlaying = false;
  if (musicLoopId !== null) {
    window.clearTimeout(musicLoopId);
    musicLoopId = null;
  }
}

function inferSfxForElement(el: HTMLElement): SfxKind {
  const explicit = el.getAttribute('data-sfx') as SfxKind | 'none' | null;
  if (explicit && explicit !== 'none' && explicit in sfx) {
    return explicit;
  }

  const label = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''} ${
    el.textContent || ''
  }`.toLowerCase();

  if (
    label.includes('não lembra') ||
    label.includes('nao lembra') ||
    label.includes('não sabia') ||
    label.includes('nao sabia') ||
    label.includes('surpreenda')
  ) {
    return 'magic';
  }
  if (label.includes('menu') || label.includes('bíblia') || label.includes('biblia') || label.includes('memória') || label.includes('memoria')) {
    return 'menu';
  }
  if (label.includes('voltar') || label.includes('fechar') || label.includes('sair') || label.includes('painel')) {
    return 'nav';
  }
  if (label.includes('enviar') || label.includes('perguntar')) {
    return 'send';
  }
  if (label.includes('câmera') || label.includes('camera')) {
    return 'camera';
  }
  if (label.includes('voz') || label.includes('falar') || label.includes('microfone') || label.includes('ouvir')) {
    return 'voice';
  }
  if (
    label.includes('jogar') ||
    label.includes('iniciar') ||
    label.includes('continuar') ||
    label.includes('ativar') ||
    label.includes('confirmar')
  ) {
    return 'action';
  }
  return 'select';
}

export function installGlobalButtonSfx(): () => void {
  if (typeof document === 'undefined' || globalSfxInstalled) {
    return () => {};
  }
  globalSfxInstalled = true;

  const handler = (ev: MouseEvent) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    const btn = target.closest('button, [role="button"]') as HTMLElement | null;
    if (!btn) return;
    if ((btn as HTMLButtonElement).disabled) return;
    if (btn.getAttribute('data-sfx') === 'none') return;

    // Avoid doubling when a specific action handler (success/error/magic/etc.) already triggered a sound
    const now = performance.now();
    if (now - lastSfxTimestamp < 75) return;

    const kind = inferSfxForElement(btn);
    sfx[kind]?.();
  };

  document.addEventListener('click', handler, { capture: false });
  return () => {
    document.removeEventListener('click', handler, { capture: false });
    globalSfxInstalled = false;
  };
}
