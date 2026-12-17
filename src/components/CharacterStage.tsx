import React, { useState, useRef, useEffect } from 'react';
import { Personality, LANGUAGE_OPTIONS, Language } from '../data/i18n';
import {
  AvatarCustomization,
  DEFAULT_AVATAR_CUSTOMIZATION,
  findAura,
  findEyeAccessory,
  findHeadAccessory,
} from '../data/avatarCatalog';
import {
  EyeAccessorySvg,
  HeadAccessorySvg,
} from './AvatarAccessorySvg';

export type CharacterMood =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'happy'
  | 'celebrate'
  | 'angry'
  | 'surprised'
  | 'tease'
  | 'gazeShift'
  | 'empathy'
  | 'grimace';

export type CharacterPose =
  | 'idle'
  | 'grimace'
  | 'angry_glare'
  | 'point_arm'
  | 'wave_arm'
  | 'facepalm'
  | 'peek_glasses'
  | 'celebrate'
  | 'surprised'
  | 'approach'
  | 'reach_out'
  | 'recoil_hit';

export type TouchBodyZone = 'rosto' | 'ombro' | 'mao' | 'corpo' | 'tela';
export type TouchIntensity = 'suave' | 'insistente' | 'agressivo';

export interface TouchTapInfo {
  zone: TouchBodyZone;
  nx: number;
  ny: number;
  tapStreak: number;
  intensity?: TouchIntensity;
  isAggressive?: boolean;
  pressure?: number;
  intervalMs?: number;
}

interface CharacterStageProps {
  gender: 'M' | 'F';
  personality: Personality;
  mood: CharacterMood;
  pose?: CharacterPose;
  isSpeaking?: boolean;
  audioLevel?: number;
  userSpeaking?: boolean;
  userAudioLevel?: number;
  cameraWatching?: boolean;
  reactionCue?: string | null;
  speechBubble?: string | null;
  size?: 'sm' | 'md' | 'lg';
  showGreetingBubbles?: boolean;
  onSelectTargetLang?: (lang: Language) => void;
  selectedTargetLang?: Language;
  avatarCustomization?: AvatarCustomization;
  onTap?: () => void;
  onTapWithZone?: (info: TouchTapInfo) => void;
}

const MALE_IMAGE = '/assets/aistudio/37481af170f009ccee971207d4561035_7ba91e2a.jpg';
const FEMALE_IMAGE = '/assets/aistudio/0d649c3d1d1454cae1c3a4c64d330e9c_05158d18.jpg';

const BUBBLE_POSITIONS = [
  'top-0 left-0 sm:-left-6',
  'top-3 right-0 sm:-right-6',
  'bottom-14 -left-2 sm:-left-10',
  'bottom-10 -right-2 sm:-right-10',
  '-top-6 left-1/2 -translate-x-1/2',
];

interface KinState {
  bodyX: number;
  bodyY: number;
  bodyRotZ: number;
  bodyRotY: number;
  bodyRotX: number;
  bodyScaleX: number;
  bodyScaleY: number;
  approachScale: number;
  headY: number;
  headRotZ: number;
  headRotY: number;
  leftArmRot: number;
  leftArmX: number;
  leftArmY: number;
  rightArmRot: number;
  rightArmX: number;
  rightArmY: number;
  hairRot: number;
  hairY: number;
  eyeX: number;
  eyeY: number;
  blink: number;
  mouthOpen: number;
  shadesDrop: number;
  speakLevel: number;
  listenLevel: number;
  touchWarmth: number;
}

const INITIAL_KIN: KinState = {
  bodyX: 0,
  bodyY: 0,
  bodyRotZ: 0,
  bodyRotY: 0,
  bodyRotX: 0,
  bodyScaleX: 1,
  bodyScaleY: 1,
  approachScale: 1,
  headY: 0,
  headRotZ: 0,
  headRotY: 0,
  leftArmRot: 0,
  leftArmX: 0,
  leftArmY: 0,
  rightArmRot: 0,
  rightArmX: 0,
  rightArmY: 0,
  hairRot: 0,
  hairY: 0,
  eyeX: 0,
  eyeY: 0,
  blink: 0,
  mouthOpen: 0,
  shadesDrop: 0,
  speakLevel: 0,
  listenLevel: 0,
  touchWarmth: 0,
};

function lerp(curr: number, target: number, alpha: number): number {
  return curr + (target - curr) * alpha;
}

export const CharacterStage: React.FC<CharacterStageProps> = ({
  gender,
  personality,
  mood,
  pose = 'idle',
  isSpeaking = false,
  audioLevel = 0,
  userSpeaking = false,
  userAudioLevel = 0,
  cameraWatching = false,
  reactionCue = null,
  speechBubble = null,
  size = 'lg',
  showGreetingBubbles = false,
  onSelectTargetLang,
  selectedTargetLang,
  avatarCustomization,
  onTap,
  onTapWithZone,
}) => {
  const [storedAvatar, setStoredAvatar] = useState<AvatarCustomization>(() => {
    try {
      const raw = localStorage.getItem('tonics_avatar_v1');
      if (raw) return { ...DEFAULT_AVATAR_CUSTOMIZATION, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
    return DEFAULT_AVATAR_CUSTOMIZATION;
  });

  useEffect(() => {
    const syncAvatar = () => {
      try {
        const raw = localStorage.getItem('tonics_avatar_v1');
        if (raw) setStoredAvatar({ ...DEFAULT_AVATAR_CUSTOMIZATION, ...JSON.parse(raw) });
      } catch {
        // ignore
      }
    };
    window.addEventListener('tonics-avatar-changed', syncAvatar);
    return () => window.removeEventListener('tonics-avatar-changed', syncAvatar);
  }, []);

  const activeAvatar = avatarCustomization || storedAvatar;
  const equippedEye = findEyeAccessory(activeAvatar.eyeAccessoryId);
  const equippedHead = findHeadAccessory(activeAvatar.headAccessoryId);
  const equippedAura = findAura(activeAvatar.auraId);
  const [pointerTarget, setPointerTarget] = useState<{ rx: number; ry: number; nx: number; ny: number }>({
    rx: 0,
    ry: 0,
    nx: 0,
    ny: 0,
  });
  const [pokeImpulse, setPokeImpulse] = useState(0);
  const [internalTapCue, setInternalTapCue] = useState<string | null>(null);
  const [touchRipple, setTouchRipple] = useState<{
    xPct: number;
    yPct: number;
    id: number;
    intensity: TouchIntensity;
  } | null>(null);
  const [kin, setKin] = useState<KinState>(INITIAL_KIN);

  const frameRef = useRef<HTMLDivElement>(null);
  const kinRef = useRef<KinState>(INITIAL_KIN);
  const physRef = useRef({
    px: 0,
    py: 0,
    vx: 0,
    vy: 0,
    rotZ: 0,
    vrotZ: 0,
    rotY: 0,
    vrotY: 0,
    rotX: 0,
    vrotX: 0,
    squash: 0,
    vsquash: 0,
    armL: 0,
    varmL: 0,
    armR: 0,
    varmR: 0,
    hair: 0,
    vhair: 0,
    approach: 0,
    vapproach: 0,
    touchWarmth: 0,
    tapStreak: 0,
    lastTapAt: 0,
    approachUntil: 0,
    impactUntil: 0,
    lastMoveNx: 0,
    lastMoveNy: 0,
    lastMoveAt: 0,
  });
  const usedTapCueRef = useRef<Set<string>>(new Set());
  const lastTapCueRef = useRef<string>('');
  const internalCueTimerRef = useRef<number | null>(null);
  const rippleTimerRef = useRef<number | null>(null);
  const blinkMetaRef = useRef<{ nextAt: number; startAt: number; doublePending: boolean }>({
    nextAt: performance.now() + 1800,
    startAt: 0,
    doublePending: false,
  });

  const STAGE_TAP_WORDS = [
    '✨ Brilho!',
    '🚀 Decola!',
    '🎯 Foco!',
    '🌟 Genial!',
    '🔥 Mandou!',
    '💡 Ideia!',
    '🎧 Ligado!',
    '🌈 Criativo!',
    '🦁 Coragem!',
    '🎵 Ritmo!',
    '👏 Incrível!',
    '🏆 Campeão!',
    '📚 Sábio!',
    '⚡ Energia!',
    '💎 Precisão!',
    '😜 Careta!',
    '🎉 Festa!',
    '🦋 Leveza!',
    '🌍 Mundo!',
    '🥳 Show!',
    '💪 Força!',
    '😎 Estilo!',
  ];

  const isDurona = personality === 'durona';
  const isMale = gender === 'M';
  const imgSrc = isMale ? MALE_IMAGE : FEMALE_IMAGE;
  const altText = isMale
    ? 'Personagem 3D masculino do Tonics com cabelo branco e terno preto'
    : 'Personagem 3D feminina da Tonics com maria-chiquinhas e botas verdes';

  const sizeClass =
    size === 'sm'
      ? 'w-[72px] h-[94px]'
      : size === 'md'
        ? 'w-32 h-[170px] sm:w-36 sm:h-[192px]'
        : 'w-40 h-[212px] sm:w-44 sm:h-[234px]';

  const clampedAiAudio = Math.min(1, Math.max(0, audioLevel));
  const clampedUserAudio = Math.min(1, Math.max(0, userAudioLevel));
  const isUserActive = userSpeaking || clampedUserAudio > 0.04;

  const effectiveMood: CharacterMood =
    pose === 'grimace'
      ? 'grimace'
      : isSpeaking
        ? mood === 'angry'
          ? 'angry'
          : mood === 'grimace'
            ? 'grimace'
            : mood === 'gazeShift'
              ? 'gazeShift'
              : 'speaking'
        : isUserActive && (mood === 'idle' || mood === 'listening')
          ? 'listening'
          : mood;

  // Store latest reactive props in a ref so the continuous 60fps loop never restarts/stutters!
  const latestPropsRef = useRef({
    isMale,
    isDurona,
    isSpeaking,
    isUserActive,
    cameraWatching,
    clampedAiAudio,
    clampedUserAudio,
    effectiveMood,
    pose,
    pointerTarget,
    pokeImpulse,
  });

  latestPropsRef.current = {
    isMale,
    isDurona,
    isSpeaking,
    isUserActive,
    cameraWatching,
    clampedAiAudio,
    clampedUserAudio,
    effectiveMood,
    pose,
    pointerTarget,
    pokeImpulse,
  };

  // Continuous 60fps organic spring-interpolated human animation engine (ZERO cuts!)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      const t = (now - startTime) / 1000;
      const p = latestPropsRef.current;

      // Fast smooth interpolation rates (no discrete keyframe cuts!)
      const bodyAlpha = 1 - Math.exp(-dt * 8.5);
      const fastAlpha = 1 - Math.exp(-dt * 20);
      const eyeAlpha = 1 - Math.exp(-dt * 12);
      const armAlpha = 1 - Math.exp(-dt * 10);

      // Continuous hyper-agile multi-harmonic motion so the avatar NEVER freezes or stays still!
      const breath = Math.sin(t * 2.05);
      const swaySlow = Math.sin(t * 1.32);
      const swayAgile = Math.sin(t * 2.7 + 0.45) * 0.6 + Math.cos(t * 3.9) * 0.4;
      const microHead = Math.sin(t * 1.85 + 0.7) + Math.sin(t * 3.3) * 0.35;
      const weightShift = Math.sin(t * 0.95) * Math.cos(t * 0.47);
      const quickAlertPulse = Math.pow(Math.max(0, Math.sin(t * 1.18)), 8);

      // Integrate 2D/3D spring-damper physical sensitivity (reacts to taps, pokes & swipes)
      const ph = physRef.current;
      const springK = 165;
      const damp = 10.5;
      ph.vx += (-springK * ph.px - damp * ph.vx) * dt;
      ph.px += ph.vx * dt;
      ph.vy += (-springK * ph.py - damp * ph.vy) * dt;
      ph.py += ph.vy * dt;

      ph.vrotZ += (-185 * ph.rotZ - 11 * ph.vrotZ) * dt;
      ph.rotZ += ph.vrotZ * dt;
      ph.vrotY += (-170 * ph.rotY - 10.5 * ph.vrotY) * dt;
      ph.rotY += ph.vrotY * dt;
      ph.vrotX += (-170 * ph.rotX - 10.5 * ph.vrotX) * dt;
      ph.rotX += ph.vrotX * dt;

      ph.vsquash += (-210 * ph.squash - 12 * ph.vsquash) * dt;
      ph.squash += ph.vsquash * dt;

      ph.varmL += (-145 * ph.armL - 9.5 * ph.varmL) * dt;
      ph.armL += ph.varmL * dt;
      ph.varmR += (-145 * ph.armR - 9.5 * ph.varmR) * dt;
      ph.armR += ph.varmR * dt;
      ph.vhair += (-130 * ph.hair - 8.5 * ph.vhair) * dt;
      ph.hair += ph.vhair * dt;
      ph.vapproach += (-120 * ph.approach - 10 * ph.vapproach) * dt;
      ph.approach += ph.vapproach * dt;

      ph.touchWarmth = Math.max(0, ph.touchWarmth - dt * 0.22);
      if (now - ph.lastTapAt > 3600) {
        ph.tapStreak = 0;
      }

      const touchImpacting = now < ph.impactUntil;
      const approachingScreen =
        p.pose === 'approach' || p.pose === 'reach_out' || now < ph.approachUntil;

      // Speech & Listening continuous envelopes
      const rawSpeakWave = p.isSpeaking
        ? 0.34 +
          Math.abs(Math.sin(t * (p.isDurona ? 14.0 : 10.2))) * 0.4 +
          Math.abs(Math.sin(t * 21.5)) * 0.16
        : 0;
      const targetSpeak = p.isSpeaking
        ? p.clampedAiAudio > 0.03
          ? Math.min(1, p.clampedAiAudio * 0.82 + rawSpeakWave * 0.34)
          : rawSpeakWave
        : 0;

      const targetListen =
        p.isUserActive && !p.isSpeaking
          ? p.clampedUserAudio > 0.03
            ? Math.min(1, p.clampedUserAudio * 0.95)
            : 0.3 + Math.abs(Math.sin(t * 6.0)) * 0.22
          : 0;

      // Organic randomized human blinking (every 2.2 - 4.2s, occasional natural double-blink)
      const bm = blinkMetaRef.current;
      let targetBlink = 0;
      if (now >= bm.nextAt && bm.startAt === 0) {
        bm.startAt = now;
      }
      if (bm.startAt > 0) {
        const elapsed = now - bm.startAt;
        if (elapsed < 140) {
          targetBlink = Math.sin((elapsed / 140) * Math.PI);
        } else {
          bm.startAt = 0;
          if (!bm.doublePending && Math.random() < 0.25) {
            bm.doublePending = true;
            bm.nextAt = now + 85;
          } else {
            bm.doublePending = false;
            bm.nextAt = now + 2200 + Math.random() * 2000;
          }
        }
      }

      // Compute continuous agile target posture (alive, fluid, responsive in every state)
      let tBodyX = swaySlow * 3.1 + weightShift * 2.8 + ph.px;
      let tBodyY = breath * -3.4 - quickAlertPulse * 3.2 + Math.abs(swayAgile) * -1.4 + ph.py;
      let tBodyRotZ = swaySlow * 2.4 + swayAgile * 1.5 + ph.rotZ;
      let tBodyRotY = Math.sin(t * 0.92) * 5.2 + Math.cos(t * 1.65) * 2.0 + p.pointerTarget.ry * 0.95 + ph.rotY;
      let tBodyRotX = breath * 1.6 + quickAlertPulse * 2.2 + p.pointerTarget.rx * 0.9 + ph.rotX;
      let tBodyScaleX = 1 - breath * 0.008 + ph.squash * 0.085;
      let tBodyScaleY = 1 + breath * 0.018 - ph.squash * 0.085;

      let tHeadY = breath * -1.9 - quickAlertPulse * 1.8 + ph.py * 0.45;
      let tHeadRotZ = microHead * 2.8 + ph.rotZ * 0.75;
      let tHeadRotY = Math.sin(t * 0.88) * 5.0 + Math.sin(t * 2.1) * 1.8 + ph.rotY * 0.65;

      let tLeftArmRot = swaySlow * -4.2 - quickAlertPulse * 6.5 + Math.sin(t * 2.4) * 2.6 + ph.armL;
      let tLeftArmX = Math.sin(t * 1.4) * -1.8 + ph.px * 0.35;
      let tLeftArmY = breath * -2.4 - quickAlertPulse * 3.0 + ph.py * 0.35;
      let tRightArmRot = swaySlow * 4.2 + quickAlertPulse * 7.2 + Math.cos(t * 2.5) * 2.8 + ph.armR;
      let tRightArmX = Math.sin(t * 1.4 + 1.0) * 1.8 + ph.px * 0.35;
      let tRightArmY = breath * -2.4 - quickAlertPulse * 3.2 + ph.py * 0.35;

      // Agile active eye tracking (scans naturally even during idle, snaps to touch)
      let tEyeX =
        p.pointerTarget.nx * 4.2 +
        Math.sin(t * 1.45) * 1.8 +
        Math.sin(t * 3.4) * 0.6 +
        ph.px * 0.25;
      let tEyeY =
        p.pointerTarget.ny * 2.8 +
        Math.cos(t * 1.1) * 0.9 +
        ph.py * 0.15;

      if (p.cameraWatching && !p.isSpeaking && p.effectiveMood === 'idle') {
        tEyeX += Math.sin(t * 1.6) * 1.5;
        tHeadRotZ += Math.sin(t * 1.35) * 2.2;
      }

      if (p.isSpeaking) {
        const energy = 0.45 + targetSpeak;
        const speed = p.isDurona ? 1.35 : p.isMale ? 0.95 : 1.15;
        tBodyX += Math.sin(t * 5.2 * speed) * 2.2 * energy;
        tBodyY += -targetSpeak * (p.isMale ? 5.5 : 8.0) + Math.sin(t * 8.4 * speed) * 1.8;
        tBodyRotZ += Math.sin(t * 6.4 * speed) * (p.isMale ? 2.4 : 3.2) * energy;
        tBodyRotY += Math.cos(t * 3.5 * speed) * 4.0 * energy;
        tBodyRotX += targetSpeak * (p.isDurona ? 5.0 : 2.5);
        tBodyScaleY += targetSpeak * (p.isMale ? 0.028 : 0.042);
        tBodyScaleX -= targetSpeak * (p.isMale ? 0.012 : 0.02);

        tHeadY += -targetSpeak * (p.isMale ? 3.5 : 4.8);
        tHeadRotZ += Math.cos(t * 6.0 * speed) * (p.isMale ? 3.2 : 4.6) * energy;
        tHeadRotY += Math.sin(t * 4.1 * speed) * 3.8;

        // Expressive alternating conversational arms
        tLeftArmRot += Math.sin(t * 5.6 * speed) * (7.5 + targetSpeak * 7);
        tLeftArmY += -Math.max(0, Math.sin(t * 5.6 * speed)) * 5.5 * energy;
        tLeftArmX += Math.sin(t * 5.6 * speed) * -2.0;
        tRightArmRot += Math.sin(t * 5.6 * speed + Math.PI * 0.75) * (8.5 + targetSpeak * 7);
        tRightArmY += -Math.max(0, Math.sin(t * 5.6 * speed + Math.PI * 0.75)) * 6.0 * energy;
        tRightArmX += Math.sin(t * 5.6 * speed + Math.PI * 0.75) * 2.2;
      } else if (p.isUserActive || p.effectiveMood === 'listening') {
        // Attentive leaning forward + sympathetic nodding + focused eyes
        tBodyRotX += 4.5 + targetListen * 3.5;
        tBodyY += -2.5 + Math.sin(t * 7.2) * (1.8 + targetListen * 3.0);
        tBodyRotZ += (p.isMale ? 2.2 : -2.6) + Math.sin(t * 3.8) * targetListen * 2.8;
        tBodyScaleY += targetListen * 0.024;

        tHeadY += targetListen * 2.5 + Math.sin(t * 7.8) * 1.8;
        tHeadRotZ += (p.isMale ? -3.4 : 3.6) * (0.5 + targetListen * 0.5);
        tEyeX = p.pointerTarget.nx * 1.5;
        tEyeY = -0.6;

        tRightArmRot += 4 + targetListen * 6;
        tRightArmY += -3 - targetListen * 3;
        tLeftArmRot += -3 - targetListen * 4;
      }

      // Emotion & Camera Pose overlays (blended smoothly with ZERO snaps!)
      if (p.effectiveMood === 'celebrate' || p.effectiveMood === 'happy' || p.pose === 'celebrate') {
        tBodyY += -7 + Math.sin(t * 7.5) * 4.5;
        tBodyRotZ += Math.sin(t * 4.5) * 3.2;
        tBodyScaleY += 0.035;
        tRightArmRot += 14 + Math.sin(t * 9.0) * 6;
        tRightArmY += -7;
        tRightArmX += 3;
        tLeftArmRot -= 10 + Math.cos(t * 9.0) * 5;
        tLeftArmY += -5;
      } else if (p.effectiveMood === 'angry' || p.pose === 'angry_glare') {
        tBodyRotX += 6;
        tBodyScaleX += 0.025;
        tBodyX += Math.sin(t * 18) * 2.2;
        tHeadRotZ += -3.5;
        tLeftArmRot -= 9;
        tLeftArmX -= 3;
        tRightArmRot += 9;
        tRightArmX += 3;
      } else if (p.effectiveMood === 'surprised' || p.pose === 'surprised') {
        tBodyY += -8;
        tBodyRotX -= 4;
        tBodyScaleY += 0.05;
        tHeadY -= 3;
        tLeftArmRot -= 10;
        tLeftArmY -= 5;
        tRightArmRot += 10;
        tRightArmY -= 5;
      } else if (p.effectiveMood === 'gazeShift') {
        tBodyRotY += Math.sin(t * 2.6) * 10;
        tHeadRotY += Math.sin(t * 2.6) * 6;
        tEyeX = Math.sin(t * 2.8) * 4.2;
        tEyeY = -0.8;
      } else if (p.effectiveMood === 'thinking') {
        tBodyRotZ -= 3;
        tHeadRotZ += 4.5;
        tEyeX = 3.2;
        tEyeY = -2.2;
        tRightArmRot += 8;
        tRightArmY -= 4;
      } else if (p.effectiveMood === 'empathy') {
        tBodyRotX += 5;
        tHeadRotZ += 3.5;
        tHeadY += 2;
      } else if (p.effectiveMood === 'tease' || p.effectiveMood === 'grimace' || p.pose === 'grimace') {
        tBodyRotZ += Math.sin(t * 9.5) * 4.0;
        tHeadRotZ += Math.cos(t * 9.5) * 5.0;
        tLeftArmRot -= 7;
        tRightArmRot += 7;
      }

      // Specific arm gesture & screen-approach overrides blended cleanly
      if (p.pose === 'wave_arm') {
        tRightArmRot = 18 + Math.sin(t * 10.5) * 10;
        tRightArmX = 6;
        tRightArmY = -10;
      } else if (p.pose === 'point_arm') {
        tLeftArmRot = -16 + Math.sin(t * 6.0) * 3;
        tLeftArmX = -6;
        tLeftArmY = -8;
      } else if (p.pose === 'facepalm') {
        tLeftArmRot = -16;
        tLeftArmX = -2;
        tLeftArmY = -9;
        tHeadRotZ += Math.sin(t * 5.0) * 3;
      } else if (p.pose === 'approach' || p.pose === 'reach_out') {
        // Frees both hands, moves forward and gets right up close to the screen to talk face-to-face!
        tLeftArmRot = -22 + Math.sin(t * 7.2) * 8;
        tLeftArmX = -9;
        tLeftArmY = -12;
        tRightArmRot = 24 + Math.cos(t * 7.2) * 9;
        tRightArmX = 9;
        tRightArmY = -13;
        tBodyY -= 6;
        tBodyRotX += 6;
        tHeadRotZ += Math.sin(t * 3.8) * 3.5;
      } else if (p.pose === 'recoil_hit') {
        // Defensive physical recoil when hit/aggressively tapped!
        tBodyY += 7;
        tBodyX += Math.sin(t * 26) * 4.5;
        tBodyRotX -= 11;
        tBodyRotZ += -9;
        tBodyScaleX += 0.04;
        tBodyScaleY -= 0.05;
        tHeadY += 5;
        tHeadRotZ -= 10;
        tLeftArmRot = 22;
        tLeftArmX = 9;
        tLeftArmY = -11;
        tRightArmRot = -22;
        tRightArmX = -9;
        tRightArmY = -11;
      }

      if (p.pokeImpulse > 0 || touchImpacting) {
        tBodyY -= p.pose === 'recoil_hit' ? -4 : 5;
        tBodyScaleY += 0.03;
      }

      // Dynamic screen-approach scale (moves physically closer when touched, talking intently or reaching out)
      const targetApproachScale =
        1 +
        (approachingScreen ? 0.13 : 0) +
        (p.isSpeaking ? 0.035 + targetSpeak * 0.045 : 0) +
        ph.touchWarmth * 0.06 +
        Math.max(-0.04, Math.min(0.09, ph.approach));

      const showShadesPeek =
        p.isMale &&
        (p.pose === 'peek_glasses' ||
          p.pose === 'angry_glare' ||
          p.pose === 'point_arm' ||
          p.pose === 'approach' ||
          p.pose === 'reach_out' ||
          p.cameraWatching ||
          touchImpacting ||
          p.effectiveMood === 'surprised' ||
          p.effectiveMood === 'gazeShift' ||
          p.effectiveMood === 'angry' ||
          p.effectiveMood === 'grimace' ||
          p.effectiveMood === 'listening');

      const tShadesDrop = showShadesPeek ? 4.8 : 0;
      const tHairY =
        (p.isSpeaking ? -targetSpeak * 4.2 : p.effectiveMood === 'surprised' ? -3.5 : Math.sin(t * 2.6) * 0.8) +
        ph.py * 0.45;
      const tHairRot =
        (p.isSpeaking || p.isUserActive
          ? Math.sin(t * 7.6) * (3.0 + (targetSpeak + targetListen) * 5.6)
          : Math.sin(t * 2.2) * 2.1) + ph.hair;

      const tMouthOpen =
        p.effectiveMood === 'grimace' || p.pose === 'grimace'
          ? 0.95
          : p.isSpeaking
            ? Math.min(1, 0.25 + targetSpeak * (p.isDurona ? 0.95 : 0.78))
            : touchImpacting
              ? 0.62
              : p.effectiveMood === 'surprised'
                ? 0.65
                : p.effectiveMood === 'celebrate' || p.effectiveMood === 'happy'
                  ? 0.35
                  : Math.max(0, Math.sin(t * 1.9) * 0.08);

      const prev = kinRef.current;
      const next: KinState = {
        bodyX: lerp(prev.bodyX, tBodyX, bodyAlpha),
        bodyY: lerp(prev.bodyY, tBodyY, bodyAlpha),
        bodyRotZ: lerp(prev.bodyRotZ, tBodyRotZ, bodyAlpha),
        bodyRotY: lerp(prev.bodyRotY, tBodyRotY, bodyAlpha),
        bodyRotX: lerp(prev.bodyRotX, tBodyRotX, bodyAlpha),
        bodyScaleX: lerp(prev.bodyScaleX, tBodyScaleX, bodyAlpha),
        bodyScaleY: lerp(prev.bodyScaleY, tBodyScaleY, bodyAlpha),
        approachScale: lerp(prev.approachScale, targetApproachScale, bodyAlpha),
        headY: lerp(prev.headY, tHeadY, bodyAlpha),
        headRotZ: lerp(prev.headRotZ, tHeadRotZ, bodyAlpha),
        headRotY: lerp(prev.headRotY, tHeadRotY, bodyAlpha),
        leftArmRot: lerp(prev.leftArmRot, tLeftArmRot, armAlpha),
        leftArmX: lerp(prev.leftArmX, tLeftArmX, armAlpha),
        leftArmY: lerp(prev.leftArmY, tLeftArmY, armAlpha),
        rightArmRot: lerp(prev.rightArmRot, tRightArmRot, armAlpha),
        rightArmX: lerp(prev.rightArmX, tRightArmX, armAlpha),
        rightArmY: lerp(prev.rightArmY, tRightArmY, armAlpha),
        hairRot: lerp(prev.hairRot, tHairRot, armAlpha),
        hairY: lerp(prev.hairY, tHairY, armAlpha),
        eyeX: lerp(prev.eyeX, tEyeX, eyeAlpha),
        eyeY: lerp(prev.eyeY, tEyeY, eyeAlpha),
        blink: lerp(prev.blink, targetBlink, fastAlpha),
        mouthOpen: lerp(prev.mouthOpen, tMouthOpen, fastAlpha),
        shadesDrop: lerp(prev.shadesDrop, tShadesDrop, bodyAlpha),
        speakLevel: lerp(prev.speakLevel, targetSpeak, fastAlpha),
        listenLevel: lerp(prev.listenLevel, targetListen, fastAlpha),
        touchWarmth: lerp(prev.touchWarmth, ph.touchWarmth, fastAlpha),
      };

      kinRef.current = next;
      setKin(next);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const detectTouchZone = (nx: number, ny: number): TouchBodyZone => {
    if (ny < -0.1) return 'rosto';
    if (Math.abs(nx) > 0.22 && ny >= -0.1 && ny <= 0.14) return 'ombro';
    if (Math.abs(nx) > 0.18 && ny > 0.14) return 'mao';
    return 'corpo';
  };

  const triggerPhysicalImpulse = (nx: number, ny: number, strength = 1) => {
    const ph = physRef.current;
    const clampedNx = Math.max(-0.5, Math.min(0.5, nx));
    const clampedNy = Math.max(-0.5, Math.min(0.5, ny));

    // Directional physical recoil + freeing hands + approaching the screen on touch
    ph.vx += -clampedNx * 195 * strength + (Math.random() - 0.5) * 45 * strength;
    ph.vy += (clampedNy < -0.1 ? 130 : -125) * strength;
    ph.vrotZ += -clampedNx * 210 * strength;
    ph.vrotY += clampedNx * 260 * strength;
    ph.vrotX += clampedNy * 165 * strength;
    ph.vsquash += (clampedNy < 0 ? 1.8 : -1.3) * strength;
    ph.varmL += (clampedNx <= 0.15 ? -360 : -170) * strength;
    ph.varmR += (clampedNx >= -0.15 ? 360 : 170) * strength;
    ph.vhair += (clampedNx >= 0 ? -190 : 190) * strength;
    ph.vapproach += 1.9 * strength;
    ph.touchWarmth = Math.min(1, ph.touchWarmth + 0.34);
    ph.impactUntil = performance.now() + 480;
    ph.approachUntil = performance.now() + 1850;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    const ph = physRef.current;
    const now = performance.now();
    if (now - ph.lastMoveAt < 120) {
      const dx = nx - ph.lastMoveNx;
      const dy = ny - ph.lastMoveNy;
      const speed = Math.hypot(dx, dy);
      if (speed > 0.015) {
        // Tactile stroke/swipe physical sensitivity while moving over the avatar
        ph.vx += dx * 260;
        ph.vy += dy * 150;
        ph.vrotZ += dx * 180;
        ph.vrotY += dx * 230;
        ph.varmL -= speed * 120;
        ph.varmR += speed * 120;
        ph.vhair += dx * 160;
        ph.touchWarmth = Math.min(1, ph.touchWarmth + speed * 0.45);
      }
    }
    ph.lastMoveNx = nx;
    ph.lastMoveNy = ny;
    ph.lastMoveAt = now;

    setPointerTarget({
      rx: Number((-ny * 18).toFixed(2)),
      ry: Number((nx * 20).toFixed(2)),
      nx,
      ny,
    });
  };

  const lastPressureRef = useRef<number>(0.45);
  const lastIntervalRef = useRef<number>(2000);

  const classifyTouchIntensity = (
    streak: number,
    intervalMs: number,
    pressure: number
  ): TouchIntensity => {
    if ((streak >= 3 && intervalMs < 460) || streak >= 5 || pressure >= 0.68) {
      return 'agressivo';
    }
    if (streak >= 2 || intervalMs < 720 || pressure >= 0.52) {
      return 'insistente';
    }
    return 'suave';
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const ph = physRef.current;
    const now = performance.now();
    const intervalMs = ph.lastTapAt > 0 ? Math.round(now - ph.lastTapAt) : 2000;
    const pressure = typeof e.pressure === 'number' && e.pressure > 0 ? e.pressure : 0.45;
    lastPressureRef.current = pressure;
    lastIntervalRef.current = intervalMs;
    const predictedStreak = now - ph.lastTapAt < 3200 ? ph.tapStreak + 1 : 1;
    const intensity = classifyTouchIntensity(predictedStreak, intervalMs, pressure);

    triggerPhysicalImpulse(
      nx,
      ny,
      intensity === 'agressivo' ? 1.95 : intensity === 'insistente' ? 1.35 : 1.1
    );
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    setTouchRipple({ xPct, yPct, id: Date.now(), intensity });
    if (rippleTimerRef.current) window.clearTimeout(rippleTimerRef.current);
    rippleTimerRef.current = window.setTimeout(() => setTouchRipple(null), 540);
    setPointerTarget({
      rx: Number((-ny * 20).toFixed(2)),
      ry: Number((nx * 22).toFixed(2)),
      nx,
      ny,
    });
  };

  const handlePointerLeave = () => {
    setPointerTarget({ rx: 0, ry: 0, nx: 0, ny: 0 });
  };

  const handleTapCharacter = (e?: React.MouseEvent<HTMLDivElement>) => {
    let nx = (Math.random() - 0.5) * 0.5;
    let ny = -0.15;
    const ph = physRef.current;
    const now = performance.now();
    const intervalMs = ph.lastTapAt > 0 ? Math.round(now - ph.lastTapAt) : 2000;
    if (now - ph.lastTapAt < 3200) {
      ph.tapStreak += 1;
    } else {
      ph.tapStreak = 1;
    }
    ph.lastTapAt = now;

    const intensity = classifyTouchIntensity(
      ph.tapStreak,
      intervalMs,
      lastPressureRef.current
    );
    const isAggressive = intensity === 'agressivo';

    if (e && frameRef.current) {
      const rect = frameRef.current.getBoundingClientRect();
      nx = (e.clientX - rect.left) / rect.width - 0.5;
      ny = (e.clientY - rect.top) / rect.height - 0.5;
      triggerPhysicalImpulse(nx, ny, isAggressive ? 1.75 : 1.05);
    } else {
      triggerPhysicalImpulse(nx, ny, isAggressive ? 1.75 : 1.15);
    }

    const zone = detectTouchZone(nx, ny);

    setPokeImpulse((c) => c + 1);
    window.setTimeout(() => setPokeImpulse(0), 260);
    if (!onTap && !onTapWithZone) {
      let pool = STAGE_TAP_WORDS.filter(
        (w) => !usedTapCueRef.current.has(w) && w !== lastTapCueRef.current
      );
      if (pool.length === 0) {
        usedTapCueRef.current.clear();
        pool = STAGE_TAP_WORDS.filter((w) => w !== lastTapCueRef.current);
      }
      const nextWord = isAggressive
        ? '🛡️ Ei, calma!'
        : pool[Math.floor(Math.random() * pool.length)] || '✨ Oi!';
      usedTapCueRef.current.add(nextWord);
      lastTapCueRef.current = nextWord;
      setInternalTapCue(nextWord);
      if (internalCueTimerRef.current) window.clearTimeout(internalCueTimerRef.current);
      internalCueTimerRef.current = window.setTimeout(() => setInternalTapCue(null), 2300);
    }
    onTapWithZone?.({
      zone,
      nx,
      ny,
      tapStreak: ph.tapStreak,
      intensity,
      isAggressive,
      pressure: lastPressureRef.current,
      intervalMs,
    });
    onTap?.();
  };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {showGreetingBubbles && (
        <div className="relative w-full max-w-[340px] sm:max-w-[380px] h-64 sm:h-72 flex items-center justify-center">
          {LANGUAGE_OPTIONS.slice(0, 5).map((lang, idx) => {
            const isSelected = selectedTargetLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onSelectTargetLang?.(lang.code)}
                style={{ animationDelay: `${idx * 0.25}s` }}
                className={`absolute z-20 animate-float-bubble px-3 py-1.5 rounded-2xl border text-xs sm:text-sm font-semibold shadow-xl backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5 min-h-[36px] ${
                  BUBBLE_POSITIONS[idx]
                } ${
                  isSelected
                    ? isDurona
                      ? 'bg-orange-600/90 border-orange-300 text-white scale-105'
                      : 'bg-emerald-500/90 border-emerald-200 text-black scale-105'
                    : 'bg-neutral-900/90 border-neutral-700/80 text-white hover:border-neutral-500'
                }`}
              >
                <span>{lang.flag}</span>
                <span>{lang.greeting}</span>
              </button>
            );
          })}

          {renderPortraitFrame()}
        </div>
      )}

      {!showGreetingBubbles && renderPortraitFrame()}

      {speechBubble && size !== 'sm' && (
        <div
          key={speechBubble}
          className={`mt-2.5 max-w-[290px] sm:max-w-[340px] animate-cue-pop px-3.5 py-2 rounded-2xl border text-xs font-medium text-center shadow-xl backdrop-blur-md leading-snug ${
            isDurona
              ? 'bg-red-950/90 border-orange-500/50 text-orange-50'
              : 'bg-neutral-900/90 border-emerald-400/40 text-neutral-100'
          }`}
        >
          {speechBubble}
        </div>
      )}
    </div>
  );

  function renderPortraitFrame() {
    const activeLevel = isSpeaking ? kin.speakLevel : kin.listenLevel;
    const barHeights = [
      Math.max(4, Math.round(5 + activeLevel * 14)),
      Math.max(5, Math.round(8 + activeLevel * 18)),
      Math.max(4, Math.round(5 + activeLevel * 13)),
      Math.max(6, Math.round(7 + activeLevel * 17)),
      Math.max(4, Math.round(5 + activeLevel * 12)),
    ];

    const headMaskGradient = isMale
      ? 'linear-gradient(to bottom, black 0%, black 43%, transparent 50%)'
      : 'linear-gradient(to bottom, black 0%, black 32%, transparent 39%)';
    const neckOrigin = isMale ? '50% 47%' : '50% 36%';

    const isGrimace = effectiveMood === 'grimace' || pose === 'grimace';

    const femaleMouthHeight =
      kin.mouthOpen > 0.04
        ? Math.max(2, Math.round(kin.mouthOpen * (isDurona ? 11.5 : 9.5)))
        : 0;
    const femaleMouthWidth = isGrimace
      ? 15
      : Math.round(9 + kin.mouthOpen * 6.5);

    const maleMouthHeight =
      kin.mouthOpen > 0.04
        ? Math.max(2, Math.round(kin.mouthOpen * (isDurona ? 8.5 : 6.5)))
        : 0;

    return (
      <div
        ref={frameRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleTapCharacter}
        title="Toque no Tonics para interagir!"
        className={`relative flex items-center justify-center cursor-pointer touch-manipulation ${sizeClass}`}
      >
        {(isSpeaking || isUserActive) && (
          <div
            style={{
              transform: `scale(${1 + activeLevel * 0.08})`,
            }}
            className={`pointer-events-none absolute -inset-3 rounded-[2.4rem] border-2 animate-aura-ring transition-transform duration-75 ${
              isDurona
                ? 'border-orange-500/70'
                : isUserActive && !isSpeaking
                  ? 'border-sky-400/70'
                  : 'border-emerald-400/65'
            }`}
          />
        )}

        <div
          style={{
            transform: `scale(${isSpeaking || isUserActive ? 1.06 + activeLevel * 0.16 : 1})`,
          }}
          className={`absolute -inset-4 rounded-full blur-2xl transition-transform duration-100 ${
            isDurona
              ? 'bg-gradient-to-tr from-red-600/75 via-orange-500/65 to-amber-500/45 opacity-95'
              : isUserActive && !isSpeaking
                ? 'bg-gradient-to-tr from-sky-500/60 via-cyan-400/45 to-emerald-400/30 opacity-90'
                : effectiveMood === 'empathy'
                  ? 'bg-gradient-to-tr from-sky-500/55 via-teal-400/40 to-emerald-300/25 opacity-85'
                  : 'bg-gradient-to-tr from-emerald-500/55 via-teal-400/40 to-emerald-300/25 opacity-85'
          }`}
        />

        {(reactionCue || internalTapCue) && (
          <div
            key={reactionCue || internalTapCue || ''}
            className={`pointer-events-none absolute z-30 animate-cue-pop rounded-2xl font-bold shadow-lg border backdrop-blur-md whitespace-nowrap ${
              size === 'sm'
                ? '-top-3 -right-2 px-2 py-0.5 text-[10px]'
                : '-top-4 -right-3 px-2.5 py-1 text-[11px]'
            } ${
              isDurona
                ? 'bg-red-950/90 border-orange-500/70 text-orange-100'
                : 'bg-neutral-900/90 border-emerald-400/60 text-emerald-100'
            }`}
          >
            {reactionCue || internalTapCue}
          </div>
        )}

        {/* Unified 60fps Interpolated Character Container (ZERO CSS loop snaps!) */}
        <div
          style={{
            transform: `perspective(700px) translate3d(${kin.bodyX.toFixed(2)}px, ${kin.bodyY.toFixed(2)}px, 0) rotateX(${kin.bodyRotX.toFixed(2)}deg) rotateY(${kin.bodyRotY.toFixed(2)}deg) rotateZ(${kin.bodyRotZ.toFixed(2)}deg) scaleX(${(kin.bodyScaleX * kin.approachScale).toFixed(3)}) scaleY(${(kin.bodyScaleY * kin.approachScale).toFixed(3)})`,
            transformOrigin: '50% 92%',
            willChange: 'transform',
          }}
          className="relative z-10 w-full h-full"
        >
          <div
            style={
              equippedAura.id !== 'aura_none'
                ? { boxShadow: `0 0 28px ${equippedAura.glowColor}` }
                : undefined
            }
            className={`relative w-full h-full rounded-[2rem] overflow-hidden border-2 transition-colors duration-300 shadow-2xl ${
              equippedAura.id !== 'aura_none'
                ? equippedAura.ringClass
                : isDurona
                  ? 'border-orange-500/85 shadow-orange-950/75'
                  : isUserActive && !isSpeaking
                    ? 'border-sky-400/85 shadow-sky-950/65'
                    : 'border-emerald-400/75 shadow-emerald-950/65'
            }`}
          >
            {touchRipple && (
              <div
                key={touchRipple.id}
                style={{
                  left: `${touchRipple.xPct}%`,
                  top: `${touchRipple.yPct}%`,
                }}
                className={`pointer-events-none absolute z-40 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-2 animate-ping ${
                  touchRipple.intensity === 'agressivo'
                    ? 'border-red-400 bg-red-500/45 scale-125'
                    : touchRipple.intensity === 'insistente'
                      ? 'border-amber-300 bg-amber-400/35'
                      : isDurona
                        ? 'border-orange-300 bg-orange-400/30'
                        : 'border-emerald-300 bg-emerald-400/30'
                }`}
              />
            )}
            {kin.touchWarmth > 0.08 && (
              <div
                style={{ opacity: Math.min(0.45, kin.touchWarmth * 0.45) }}
                className={`pointer-events-none absolute inset-0 z-20 ${
                  isDurona
                    ? 'bg-gradient-to-t from-orange-500/35 via-transparent to-rose-400/20'
                    : 'bg-gradient-to-t from-emerald-400/30 via-transparent to-cyan-300/20'
                }`}
              />
            )}
            {/* 1. Base Full-Body Layer */}
            <img
              src={imgSrc}
              alt={altText}
              referrerPolicy="no-referrer"
              style={{ imageRendering: 'high-quality' as any }}
              className={`w-full h-full object-cover object-center scale-[1.03] transition-all duration-200 ${
                isDurona
                  ? 'contrast-125 saturate-120 brightness-105'
                  : 'contrast-125 saturate-110 brightness-110'
              }`}
            />



            {/* 2. Articulated Smooth Human Arms (feathered masks + 60fps continuous kinematics) */}
            <div
              style={{
                transformOrigin: isMale ? '44% 56%' : '39% 44%',
                transform: `translate3d(${kin.leftArmX.toFixed(2)}px, ${kin.leftArmY.toFixed(2)}px, 0) rotateZ(${kin.leftArmRot.toFixed(2)}deg)`,
                willChange: 'transform',
              }}
              className="pointer-events-none absolute inset-0"
            >
              <img
                src={imgSrc}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                style={{
                  WebkitMaskImage: isMale
                    ? 'radial-gradient(ellipse 20% 24% at 38% 55%, black 35%, transparent 94%)'
                    : 'radial-gradient(ellipse 19% 22% at 34% 49%, black 38%, transparent 94%)',
                  maskImage: isMale
                    ? 'radial-gradient(ellipse 20% 24% at 38% 55%, black 35%, transparent 94%)'
                    : 'radial-gradient(ellipse 19% 22% at 34% 49%, black 38%, transparent 94%)',
                }}
                className={`w-full h-full object-cover object-center scale-[1.06] ${
                  isDurona ? 'contrast-110 saturate-125 brightness-95' : 'brightness-105'
                }`}
              />
            </div>

            <div
              style={{
                transformOrigin: isMale ? '58% 50%' : '61% 44%',
                transform: `translate3d(${kin.rightArmX.toFixed(2)}px, ${kin.rightArmY.toFixed(2)}px, 0) rotateZ(${kin.rightArmRot.toFixed(2)}deg)`,
                willChange: 'transform',
              }}
              className="pointer-events-none absolute inset-0"
            >
              <img
                src={imgSrc}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                style={{
                  WebkitMaskImage: isMale
                    ? 'radial-gradient(ellipse 20% 25% at 64% 58%, black 35%, transparent 94%)'
                    : 'radial-gradient(ellipse 21% 22% at 67% 49%, black 38%, transparent 94%)',
                  maskImage: isMale
                    ? 'radial-gradient(ellipse 20% 25% at 64% 58%, black 35%, transparent 94%)'
                    : 'radial-gradient(ellipse 21% 22% at 67% 49%, black 38%, transparent 94%)',
                }}
                className={`w-full h-full object-cover object-center scale-[1.06] ${
                  isDurona ? 'contrast-110 saturate-125 brightness-95' : 'brightness-105'
                }`}
              />
            </div>

            {/* 3. Articulated Feathered Head Layer + Dynamic Eyes, Blinking & Lip-Sync */}
            <div
              style={{
                transformOrigin: neckOrigin,
                transform: `translate3d(0, ${kin.headY.toFixed(2)}px, 0) rotateY(${kin.headRotY.toFixed(2)}deg) rotateZ(${kin.headRotZ.toFixed(2)}deg)`,
                willChange: 'transform',
              }}
              className="pointer-events-none absolute inset-0"
            >
              <img
                src={imgSrc}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                style={{
                  WebkitMaskImage: headMaskGradient,
                  maskImage: headMaskGradient,
                }}
                className={`w-full h-full object-cover object-center scale-[1.06] ${
                  isDurona
                    ? 'contrast-110 saturate-125 brightness-95'
                    : 'brightness-105'
                }`}
              />

              {/* Articulated Hair Motion */}
              {isMale ? (
                <div
                  style={{
                    transformOrigin: '50% 34%',
                    transform: `translate3d(0, ${kin.hairY.toFixed(2)}px, 0) rotateZ(${(kin.hairRot * 0.45).toFixed(2)}deg)`,
                  }}
                  className="pointer-events-none absolute inset-0"
                >
                  <img
                    src={imgSrc}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    style={{
                      WebkitMaskImage:
                        'radial-gradient(ellipse 46% 28% at 50% 24%, black 55%, transparent 96%)',
                      maskImage:
                        'radial-gradient(ellipse 46% 28% at 50% 24%, black 55%, transparent 96%)',
                    }}
                    className="w-full h-full object-cover object-center scale-[1.06]"
                  />
                </div>
              ) : (
                <>
                  <div
                    style={{
                      transformOrigin: '39% 28%',
                      transform: `rotateZ(${(kin.hairRot * 1.1).toFixed(2)}deg)`,
                    }}
                    className="pointer-events-none absolute inset-0"
                  >
                    <img
                      src={imgSrc}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      style={{
                        WebkitMaskImage:
                          'radial-gradient(ellipse 11% 14% at 37% 37%, black 55%, transparent 96%)',
                        maskImage:
                          'radial-gradient(ellipse 11% 14% at 37% 37%, black 55%, transparent 96%)',
                      }}
                      className="w-full h-full object-cover object-center scale-[1.06]"
                    />
                  </div>
                  <div
                    style={{
                      transformOrigin: '61% 28%',
                      transform: `rotateZ(${(-kin.hairRot * 1.1).toFixed(2)}deg)`,
                    }}
                    className="pointer-events-none absolute inset-0"
                  >
                    <img
                      src={imgSrc}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      style={{
                        WebkitMaskImage:
                          'radial-gradient(ellipse 11% 14% at 63% 37%, black 55%, transparent 96%)',
                        maskImage:
                          'radial-gradient(ellipse 11% 14% at 63% 37%, black 55%, transparent 96%)',
                      }}
                      className="w-full h-full object-cover object-center scale-[1.06]"
                    />
                  </div>
                </>
              )}

              {/* FEMALE-SPECIFIC REALISTIC EYE TRACKING, ORGANIC BLINK & LIP-SYNC */}
              {!isMale && (
                <>
                  {/* Subtle Eye Gaze Pupils/Glints that track user & camera */}
                  {!isGrimace && size !== 'sm' && (
                    <div
                      style={{
                        transform: `translate3d(${kin.eyeX.toFixed(2)}px, ${kin.eyeY.toFixed(2)}px, 0)`,
                      }}
                      className="pointer-events-none absolute inset-0"
                    >
                      <div
                        style={{ top: '27.4%', left: '42.6%' }}
                        className="absolute w-1.5 h-1.5 rounded-full bg-white/90 shadow-[0_0_5px_rgba(255,255,255,0.9)]"
                      />
                      <div
                        style={{ top: '27.4%', left: '57.2%' }}
                        className="absolute w-1.5 h-1.5 rounded-full bg-white/90 shadow-[0_0_5px_rgba(255,255,255,0.9)]"
                      />
                    </div>
                  )}

                  {/* Smooth Organic Eyelid Blink (60fps scaleY) */}
                  {!isGrimace && (
                    <>
                      <div
                        style={{
                          top: '26.6%',
                          left: '42.4%',
                          transform: `translateX(-50%) scaleY(${kin.blink.toFixed(3)})`,
                          opacity: kin.blink > 0.05 ? 0.88 : 0,
                        }}
                        className="absolute w-[10.5%] h-[4.8%] rounded-full bg-[#ebc5b2] origin-top"
                      />
                      <div
                        style={{
                          top: '26.6%',
                          left: '57.6%',
                          transform: `translateX(-50%) scaleY(${kin.blink.toFixed(3)})`,
                          opacity: kin.blink > 0.05 ? 0.88 : 0,
                        }}
                        className="absolute w-[10.5%] h-[4.8%] rounded-full bg-[#ebc5b2] origin-top"
                      />
                    </>
                  )}

                  {/* Fierce Slanted Eyebrows */}
                  {(effectiveMood === 'angry' || pose === 'angry_glare' || isDurona) &&
                    size !== 'sm' && (
                      <>
                        <div
                          style={{ top: '23.4%', left: '42.5%', transform: 'translate(-50%,-50%) rotate(18deg)' }}
                          className="absolute w-[10%] h-[2.5px] rounded-full bg-neutral-950/90"
                        />
                        <div
                          style={{ top: '23.4%', left: '57.5%', transform: 'translate(-50%,-50%) rotate(-18deg)' }}
                          className="absolute w-[10%] h-[2.5px] rounded-full bg-neutral-950/90"
                        />
                      </>
                    )}

                  {/* Grimace Squint Eyes (> <) */}
                  {isGrimace && size !== 'sm' && (
                    <>
                      <div
                        style={{ top: '27.2%', left: '43%', transform: 'translate(-50%,-50%)' }}
                        className="absolute text-[11px] font-black text-neutral-950 leading-none bg-[#efd3c3]/80 px-1 rounded-full"
                      >
                        &gt;
                      </div>
                      <div
                        style={{ top: '27.2%', left: '57%', transform: 'translate(-50%,-50%)' }}
                        className="absolute text-[11px] font-black text-neutral-950 leading-none bg-[#efd3c3]/80 px-1 rounded-full"
                      >
                        &lt;
                      </div>
                    </>
                  )}

                  {/* Cheek Glow / Blush */}
                  {(isSpeaking ||
                    isUserActive ||
                    effectiveMood === 'happy' ||
                    effectiveMood === 'celebrate' ||
                    effectiveMood === 'tease' ||
                    isGrimace ||
                    isDurona) && (
                    <>
                      <div
                        style={{
                          top: '30.8%',
                          left: '40.5%',
                          opacity: isDurona ? 0.55 : isGrimace ? 0.72 : 0.3 + activeLevel * 0.4,
                        }}
                        className={`absolute w-[9%] h-[3.2%] -translate-x-1/2 rounded-full blur-[3px] transition-opacity duration-150 ${
                          isDurona ? 'bg-orange-500' : 'bg-rose-400'
                        }`}
                      />
                      <div
                        style={{
                          top: '30.8%',
                          left: '59.5%',
                          opacity: isDurona ? 0.55 : isGrimace ? 0.72 : 0.3 + activeLevel * 0.4,
                        }}
                        className={`absolute w-[9%] h-[3.2%] -translate-x-1/2 rounded-full blur-[3px] transition-opacity duration-150 ${
                          isDurona ? 'bg-orange-500' : 'bg-rose-400'
                        }`}
                      />
                    </>
                  )}

                  {/* Smooth 60fps Lip-Sync Mouth */}
                  {femaleMouthHeight > 0 && size !== 'sm' && (
                    <div
                      style={{
                        top: '33.8%',
                        left: '50.2%',
                        width: `${femaleMouthWidth}px`,
                        height: `${femaleMouthHeight}px`,
                        transform: isGrimace
                          ? 'translate(-50%, -50%) rotate(-8deg) skewX(8deg)'
                          : 'translate(-50%, -50%)',
                      }}
                      className={`absolute rounded-full border border-rose-950/60 shadow-inner flex items-end justify-center overflow-visible ${
                        isDurona ? 'bg-[#5c1218]' : 'bg-[#6e1c26]'
                      }`}
                    >
                      <div className="w-[70%] h-[45%] rounded-t-full bg-rose-400/75" />
                      {isGrimace && (
                        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-b-full bg-rose-400 border border-rose-800/50" />
                      )}
                    </div>
                  )}
                </>
              )}

              {/* MALE-SPECIFIC REALISTIC EYE PEEK, SMOOTH GLASSES TILT & LIP-SYNC */}
              {isMale && (
                <>
                  {/* Peeking Expressive Real Eyes with smooth 60fps pupil tracking + blink */}
                  {kin.shadesDrop > 1.2 && size !== 'sm' && (
                    <div
                      style={{
                        top: '38.2%',
                        left: '50%',
                        transform: `translate(-50%, -50%) scaleY(${Math.max(0.15, 1 - kin.blink * 0.85).toFixed(3)})`,
                        opacity: Math.min(1, (kin.shadesDrop - 1.2) / 2.2),
                      }}
                      className="absolute flex items-center gap-3.5 px-2 py-0.5 rounded-full bg-[#e8c6b5]/90"
                    >
                      <span
                        style={{
                          transform: `translate3d(${(kin.eyeX * 0.45).toFixed(2)}px, ${(kin.eyeY * 0.4).toFixed(2)}px, 0)`,
                        }}
                        className="w-2 h-2 rounded-full bg-neutral-950 flex items-center justify-center"
                      >
                        <span className="w-0.5 h-0.5 rounded-full bg-white translate-x-[0.5px] -translate-y-[0.5px]" />
                      </span>
                      <span
                        style={{
                          transform: `translate3d(${(kin.eyeX * 0.45).toFixed(2)}px, ${(kin.eyeY * 0.4).toFixed(2)}px, 0)`,
                        }}
                        className="w-2 h-2 rounded-full bg-neutral-950 flex items-center justify-center"
                      >
                        <span className="w-0.5 h-0.5 rounded-full bg-white translate-x-[0.5px] -translate-y-[0.5px]" />
                      </span>
                    </div>
                  )}

                  {/* Feathered Articulated Sunglasses */}
                  <div
                    style={{
                      transformOrigin: '50% 41%',
                      transform: `translate3d(0, ${kin.shadesDrop.toFixed(2)}px, 0) rotateZ(${(-kin.shadesDrop * 1.25).toFixed(2)}deg)`,
                    }}
                    className="pointer-events-none absolute inset-0"
                  >
                    <img
                      src={imgSrc}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      style={{
                        WebkitMaskImage:
                          'radial-gradient(ellipse 20% 7.5% at 49.5% 41.2%, black 60%, transparent 98%)',
                        maskImage:
                          'radial-gradient(ellipse 20% 7.5% at 49.5% 41.2%, black 60%, transparent 98%)',
                      }}
                      className="w-full h-full object-cover object-center scale-[1.06]"
                    />
                  </div>

                  {/* Animated Sunglasses Glint Sweep */}
                  <div
                    style={{ top: '39.5%', left: '34%', width: '32%', height: '6%' }}
                    className="absolute overflow-hidden rounded-lg opacity-85"
                  >
                    <div
                      className={`w-1/2 h-full animate-sunglasses-sweep ${
                        isDurona
                          ? 'bg-gradient-to-r from-transparent via-orange-400/80 to-transparent'
                          : isUserActive
                            ? 'bg-gradient-to-r from-transparent via-sky-300/80 to-transparent'
                            : 'bg-gradient-to-r from-transparent via-white/70 to-transparent'
                      }`}
                    />
                  </div>

                  {/* Smooth 60fps Lip-Sync Mouth */}
                  {maleMouthHeight > 0 && size !== 'sm' && (
                    <div
                      style={{
                        top: '45.2%',
                        left: '50.8%',
                        width: `${Math.round((isGrimace ? 10 : 7.5) + kin.mouthOpen * 4.5)}px`,
                        height: `${maleMouthHeight}px`,
                        transform: isGrimace
                          ? 'translate(-50%, -50%) rotate(8deg)'
                          : 'translate(-50%, -50%)',
                      }}
                      className="absolute rounded-full bg-[#472524]/90 border border-black/35 shadow-sm overflow-visible flex items-end justify-center"
                    >
                      {isGrimace && (
                        <div className="w-2 h-2 -mb-1 rounded-b-full bg-rose-400 border border-rose-900/40" />
                      )}
                    </div>
                  )}
                </>
              )}

              {/* CUSTOM EQUIPPED EYE ACCESSORY (540+ choices, synced with head & tilt) */}
              {equippedEye && (
                <div
                  style={{
                    top: isMale ? '40.5%' : '28%',
                    left: '50%',
                    width: isMale ? '35%' : '33%',
                    height: isMale ? '11%' : '10.5%',
                    transform: `translate(-50%, -50%) translate3d(${(kin.eyeX * 0.25).toFixed(2)}px, ${((isMale ? kin.shadesDrop * 0.45 : 0) + kin.eyeY * 0.2).toFixed(2)}px, 0)`,
                  }}
                  className="pointer-events-none absolute z-20"
                >
                  <EyeAccessorySvg item={equippedEye} className="w-full h-full" />
                </div>
              )}

              {/* CUSTOM EQUIPPED HEAD ACCESSORY (Crown, Headset, Cap, Beret, Halo, Cat Ears...) */}
              {equippedHead && (
                <div
                  style={{
                    top: isMale ? '13.5%' : '8.5%',
                    left: '50%',
                    width: isMale ? '42%' : '40%',
                    height: isMale ? '21%' : '20%',
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="pointer-events-none absolute z-20"
                >
                  <HeadAccessorySvg item={equippedHead} className="w-full h-full" />
                </div>
              )}
            </div>

            {/* Grounded Dynamic Floor Shadow */}
            <div
              style={{
                transform: `translateX(-50%) scale(${Math.max(0.75, 1 - activeLevel * 0.22).toFixed(2)})`,
                opacity: Math.max(0.35, 0.7 - activeLevel * 0.25),
              }}
              className="pointer-events-none absolute bottom-2 left-1/2 w-[56%] h-3 rounded-full bg-black/75 blur-sm"
            />

            {/* Soft Bottom Blend Gradient */}
            <div
              className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                isDurona
                  ? 'bg-gradient-to-t from-red-950/65 via-transparent to-orange-500/20'
                  : isUserActive && !isSpeaking
                    ? 'bg-gradient-to-t from-sky-950/55 via-transparent to-sky-400/15'
                    : 'bg-gradient-to-t from-[#08090C]/75 via-transparent to-emerald-400/10'
              }`}
            />

            {/* Emotion Badges */}
            {isGrimace && (
              <div className="pointer-events-none absolute top-2 right-2 text-lg drop-shadow-md animate-bounce">
                😜
              </div>
            )}
            {!isGrimace && isDurona && (effectiveMood === 'angry' || isSpeaking) && (
              <div className="pointer-events-none absolute top-2 right-2 text-lg drop-shadow-md animate-bounce">
                💢
              </div>
            )}
            {!isGrimace && !isDurona && (effectiveMood === 'celebrate' || effectiveMood === 'happy') && (
              <div className="pointer-events-none absolute top-2 right-2 text-lg drop-shadow-md animate-bounce">
                ✨
              </div>
            )}
            {!isGrimace && effectiveMood === 'surprised' && (
              <div className="pointer-events-none absolute top-2 right-2 text-lg drop-shadow-md animate-ping">
                ❗
              </div>
            )}
            {!isGrimace && effectiveMood === 'tease' && (
              <div className="pointer-events-none absolute top-2 right-2 text-lg drop-shadow-md animate-bounce">
                😂
              </div>
            )}
            {!isGrimace && effectiveMood === 'gazeShift' && (
              <div className="pointer-events-none absolute top-2 right-2 text-lg drop-shadow-md animate-pulse">
                👀
              </div>
            )}
            {!isGrimace && effectiveMood === 'empathy' && (
              <div className="pointer-events-none absolute top-2 right-2 text-lg drop-shadow-md animate-pulse">
                🫂
              </div>
            )}
            {!isGrimace && effectiveMood === 'listening' && !isSpeaking && (
              <div className="pointer-events-none absolute top-2 right-2 text-base drop-shadow-md animate-pulse">
                👂
              </div>
            )}
            {!isGrimace && effectiveMood === 'thinking' && !isSpeaking && (
              <div className="pointer-events-none absolute top-2 right-2 text-base drop-shadow-md animate-pulse">
                💭
              </div>
            )}

            {/* Live Vocal Equalizer Indicator */}
            {(isSpeaking || isUserActive) && size !== 'sm' && (
              <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 flex items-end gap-1 px-2.5 py-1 rounded-full bg-black/75 border border-white/10 backdrop-blur-sm">
                {barHeights.map((h, i) => (
                  <span
                    key={i}
                    style={{
                      height: `${h}px`,
                    }}
                    className={`w-1 rounded-full ${
                      isDurona
                        ? i % 2 === 0
                          ? 'bg-orange-400'
                          : 'bg-red-400'
                        : isUserActive && !isSpeaking
                          ? i % 2 === 0
                            ? 'bg-sky-400'
                            : 'bg-cyan-300'
                          : i % 2 === 0
                            ? 'bg-emerald-400'
                            : 'bg-teal-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
};
