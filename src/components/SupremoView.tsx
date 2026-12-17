import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ChevronLeft,
  Eye,
  Volume2,
  Mic,
  MicOff,
  SwitchCamera,
  ZoomIn,
  ZoomOut,
  Wrench,
  Send,
  AlertTriangle,
  ShieldAlert,
  RotateCcw,
  Radio,
  CheckCircle2,
  Layers,
  Crosshair,
  Hand,
} from 'lucide-react';
import { Language, Personality } from '../data/i18n';
import { CameraFacing } from '../hooks/useSecretCamera';
import { useVoiceInput } from '../hooks/useVoiceInput';
import {
  speakWithGeminiHumanVoice,
  stopStandaloneGeminiSpeech,
} from '../utils/geminiTts';
import { sfx } from '../utils/soundEffects';

export interface SupremoPartBlueprint {
  name: string;
  shape: 'box' | 'cylinder' | 'torus' | 'sphere' | 'cone';
  colorHex: string;
  pos: [number, number, number];
  scale: [number, number, number];
  rot: [number, number, number];
  isFault: boolean;
}

export interface SupremoDiagnosis {
  isInterruptionWarning: boolean;
  objectIdentified: string;
  isRealEvidenceClear: boolean;
  diagnosisSummary: string;
  spokenReply: string;
  visualReading: {
    eyeFocus: string;
    motionAndWritingDetected: string;
  };
  audioDiagnostic: {
    soundDetected: string;
    faultCorrelation: string;
  };
  zoomRegion: {
    x: number;
    y: number;
    w: number;
    h: number;
    zoomScale: number;
    targetLabel: string;
  };
  toolsNeeded: string[];
  repairSteps: Array<{
    step: number;
    title: string;
    instruction: string;
    safetyTip: string;
  }>;
  model3dBlueprint: {
    archetype: string;
    title: string;
    faultPartName: string;
    faultDescription: string;
    parts: SupremoPartBlueprint[];
  };
}

interface SupremoViewProps {
  targetLanguage: Language;
  explanationLanguage: Language;
  personality: Personality;
  gender: 'M' | 'F';
  voiceName: string;
  soundEnabled: boolean;
  initialCameraFacing: CameraFacing;
  bibleContext: string;
  onBack: () => void;
  onRecordAction: (detail: string, isCorrect: boolean) => void;
}

const DEFAULT_DIAGNOSIS: SupremoDiagnosis = {
  isInterruptionWarning: false,
  objectIdentified: 'Aguardando leitura pela câmera ou som real',
  isRealEvidenceClear: false,
  diagnosisSummary:
    'Aponte a câmera para o que está com defeito (ou para seus olhos/mão escrevendo) ou grave 4 segundos do barulho estranho para eu diagnosticar de verdade sem inventar nada.',
  spokenReply:
    'Modo Supremo ativado. Pode apontar a câmera ou gravar o som do problema que eu identifico onde está e mostro o conserto em 3D.',
  visualReading: {
    eyeFocus: 'Pronto para acompanhar sua puxada de olho',
    motionAndWritingDetected: 'Pronto para ler escrita e movimento da mão',
  },
  audioDiagnostic: {
    soundDetected: 'Nenhum ruído de defeito gravado ainda',
    faultCorrelation: 'Toque em Ouvir Som do Defeito para análise acústica real',
  },
  zoomRegion: {
    x: 50,
    y: 50,
    w: 44,
    h: 44,
    zoomScale: 1.0,
    targetLabel: 'Área de inspeção',
  },
  toolsNeeded: ['Chave Philips / Fenda isolada', 'Lanterna de inspeção', 'Pano limpo seco'],
  repairSteps: [
    {
      step: 1,
      title: 'Inspeção Visual & Acústica Real',
      instruction:
        'Aproxime a câmera da área suspeita ou grave o barulho do equipamento funcionando para travar o zoom no defeito real.',
      safetyTip: 'Desligue da tomada antes de abrir qualquer tampa metálica ou circuito.',
    },
    {
      step: 2,
      title: 'Localização da Peça em 3D',
      instruction:
        'Gire o modelo 3D ao lado e use a Vista Explodida para ver exatamente qual componente está destacado em vermelho.',
      safetyTip: 'Guarde parafusos em ordem para remontar sem sobrar peça.',
    },
  ],
  model3dBlueprint: {
    archetype: 'engine_motor',
    title: 'Conjunto Técnico de Inspeção Supremo',
    faultPartName: 'Rolamento / Conector Principal',
    faultDescription:
      'Zona central aguardando captura real pela câmera ou microfone para confirmar desgaste ou folga.',
    parts: [
      {
        name: 'Base Estrutural',
        shape: 'box',
        colorHex: '#2c3440',
        pos: [0, -0.7, 0],
        scale: [2.1, 0.28, 1.5],
        rot: [0, 0, 0],
        isFault: false,
      },
      {
        name: 'Carcaça Cilíndrica',
        shape: 'cylinder',
        colorHex: '#4b5563',
        pos: [0, 0.05, 0],
        scale: [0.75, 1.05, 0.75],
        rot: [0, 0, 1.57],
        isFault: false,
      },
      {
        name: 'Bobina / Núcleo de Cobre',
        shape: 'torus',
        colorHex: '#b87333',
        pos: [-0.35, 0.05, 0],
        scale: [0.58, 0.58, 0.48],
        rot: [0, 1.57, 0],
        isFault: false,
      },
      {
        name: 'Eixo & Rolamento Crítico',
        shape: 'cylinder',
        colorHex: '#ef4444',
        pos: [0.68, 0.05, 0],
        scale: [0.24, 0.65, 0.24],
        rot: [0, 0, 1.57],
        isFault: true,
      },
      {
        name: 'Ventoinha / Tampa Traseira',
        shape: 'cone',
        colorHex: '#64748b',
        pos: [-0.95, 0.05, 0],
        scale: [0.55, 0.4, 0.55],
        rot: [0, 0, 1.57],
        isFault: false,
      },
      {
        name: 'Caixa de Terminais',
        shape: 'box',
        colorHex: '#1e293b',
        pos: [0, 0.72, 0],
        scale: [0.68, 0.34, 0.58],
        rot: [0, 0, 0],
        isFault: false,
      },
    ],
  },
};

const INTERRUPT_PHRASES_REGEX =
  /\b(n[aã]o d[aá] certo|n[aã]o funciona|para de falar|t[aá] errado isso|mentira|imposs[ií]vel|n[aã]o tem como|espera a[ií]|pera[ií]|calma|n[aã]o vai dar)\b/i;

export const SupremoView: React.FC<SupremoViewProps> = ({
  targetLanguage,
  explanationLanguage,
  personality,
  gender,
  voiceName,
  soundEnabled,
  initialCameraFacing,
  bibleContext,
  onBack,
  onRecordAction,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasCaptureRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const threeMountRef = useRef<HTMLDivElement | null>(null);
  const blueprintRef = useRef(DEFAULT_DIAGNOSIS.model3dBlueprint);
  const explodeFactorRef = useRef(0);
  const autoRotateRef = useRef(true);

  const [cameraFacing, setCameraFacing] = useState<CameraFacing>(initialCameraFacing || 'environment');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [autoZoomEnabled, setAutoZoomEnabled] = useState(true);

  const [diagnosis, setDiagnosis] = useState<SupremoDiagnosis>(DEFAULT_DIAGNOSIS);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRecordingNoise, setIsRecordingNoise] = useState(false);
  const [recordingCountdown, setRecordingCountdown] = useState(0);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [autoRotate3D, setAutoRotate3D] = useState(true);
  const [selected3DPart, setSelected3DPart] = useState<string | null>(null);

  const [isTonyExplaining, setIsTonyExplaining] = useState(false);
  const explainingTimerRef = useRef<number | null>(null);
  const [interruptionBanner, setInterruptionBanner] = useState<string | null>(null);

  const [questionInput, setQuestionInput] = useState('');
  const [techHistory, setTechHistory] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: 'Comando Supremo pronto. Aponte a câmera para o problema ou grave o barulho real — eu analiso sem inventar nada e mostro o conserto em 3D.',
    },
  ]);

  // Keep refs synchronized for WebGL animation loop
  useEffect(() => {
    explodeFactorRef.current = explodeFactor;
  }, [explodeFactor]);

  useEffect(() => {
    autoRotateRef.current = autoRotate3D;
  }, [autoRotate3D]);

  const speakTechnicianLine = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      if (explainingTimerRef.current) {
        window.clearTimeout(explainingTimerRef.current);
      }
      setIsTonyExplaining(true);
      const estimatedMs = Math.min(18000, Math.max(3200, text.length * 68));
      explainingTimerRef.current = window.setTimeout(() => {
        setIsTonyExplaining(false);
      }, estimatedMs);

      void speakWithGeminiHumanVoice({
        text,
        voiceName,
        language: explanationLanguage,
        personality,
        gender,
        playbackRate: 1.06,
        soundEnabled,
      });
    },
    [voiceName, explanationLanguage, personality, gender, soundEnabled]
  );

  // Stop speech cleanly on unmount
  useEffect(() => {
    return () => {
      if (explainingTimerRef.current) window.clearTimeout(explainingTimerRef.current);
      stopStandaloneGeminiSpeech();
    };
  }, []);

  // Camera lifecycle (supports switching between Front for eyes/face & Back for objects/writing)
  useEffect(() => {
    let active = true;
    const startCam = async () => {
      setCameraError(null);
      setCameraReady(false);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Câmera não disponível neste navegador.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: cameraFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setCameraReady(true);
        }
      } catch {
        if (active) {
          setCameraError('Sem permissão de câmera no momento (você ainda pode gravar som ou digitar).');
        }
      }
    };
    void startCam();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [cameraFacing]);

  const captureCameraFrameBase64 = (): string | undefined => {
    const video = videoRef.current;
    if (!video || video.videoWidth < 20 || video.videoHeight < 20) return undefined;
    if (!canvasCaptureRef.current) {
      canvasCaptureRef.current = document.createElement('canvas');
    }
    const canvas = canvasCaptureRef.current;
    const w = 640;
    const h = Math.round((video.videoHeight / video.videoWidth) * w) || 360;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    return dataUrl.split(',')[1];
  };

  // Three.js Scene Builder & Lifecycle (rebuilds composite 3D group whenever blueprint changes)
  const rebuildModelFnRef = useRef<((bp: SupremoDiagnosis['model3dBlueprint']) => void) | null>(null);

  useEffect(() => {
    const container = threeMountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let controls: OrbitControls;
    let pmremGenerator: THREE.PMREMGenerator | null = null;
    let envRT: THREE.WebGLRenderTarget | null = null;
    let modelGroup = new THREE.Group();
    let faultMarkerRing: THREE.Mesh;
    let faultMarkerPos = new THREE.Vector3(0, 0, 0);
    const partMeta: Array<{
      mesh: THREE.Object3D;
      basePos: THREE.Vector3;
      explodeDir: THREE.Vector3;
      isFault: boolean;
      mat: THREE.MeshStandardMaterial;
      name: string;
    }> = [];

    const glProbe = document.createElement('canvas').getContext('webgl2');
    const glRendererInfo = glProbe
      ? (() => {
          const dbg = glProbe.getExtension('WEBGL_debug_renderer_info');
          return dbg ? String(glProbe.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
        })()
      : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(glRendererInfo);

    renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 400, container.clientHeight || 360);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color('#06090e');

    camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || 400) / (container.clientHeight || 360),
      0.1,
      50
    );
    camera.position.set(2.9, 2.0, 3.3);

    try {
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRT = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
    } catch {
      // Fallback lighting handles environments where PMREM fails
    }

    const ambient = new THREE.AmbientLight(0xdbeafe, 0.65);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(4, 6, 4);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-4, 2, -4);
    scene.add(rimLight);
    const faultPointLight = new THREE.PointLight(0xef4444, 2.2, 5);
    scene.add(faultPointLight);

    // Subtle CAD inspection pedestal grid
    const grid = new THREE.GridHelper(4.4, 16, 0x1e293b, 0x0f172a);
    grid.position.y = -1.15;
    scene.add(grid);

    // Pulsating fault locator torus ring
    const ringGeo = new THREE.TorusGeometry(0.45, 0.025, 16, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    faultMarkerRing = new THREE.Mesh(ringGeo, ringMat);
    scene.add(faultMarkerRing);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.6;
    controls.maxDistance = 8.5;

    const clearCurrentModel = () => {
      partMeta.forEach((p) => {
        if ((p.mesh as THREE.Mesh).geometry) {
          (p.mesh as THREE.Mesh).geometry.dispose();
        }
        p.mat.dispose();
      });
      partMeta.length = 0;
      scene.remove(modelGroup);
      modelGroup = new THREE.Group();
      scene.add(modelGroup);
    };

    const buildModelFromBlueprint = (bp: SupremoDiagnosis['model3dBlueprint']) => {
      clearCurrentModel();
      faultMarkerPos.set(0, 0, 0);
      let foundFault = false;

      const safeParts = Array.isArray(bp?.parts) && bp.parts.length > 0 ? bp.parts : DEFAULT_DIAGNOSIS.model3dBlueprint.parts;

      safeParts.forEach((part, idx) => {
        let geo: THREE.BufferGeometry;
        const sx = Math.max(0.12, Math.min(2.4, Number(part.scale?.[0] ?? 0.6)));
        const sy = Math.max(0.12, Math.min(2.4, Number(part.scale?.[1] ?? 0.6)));
        const sz = Math.max(0.12, Math.min(2.4, Number(part.scale?.[2] ?? 0.6)));

        switch (part.shape) {
          case 'cylinder':
            geo = new THREE.CylinderGeometry(sx * 0.5, sx * 0.5, sy, 28);
            break;
          case 'torus':
            geo = new THREE.TorusGeometry(sx * 0.5, Math.max(0.06, sz * 0.18), 16, 40);
            break;
          case 'sphere':
            geo = new THREE.SphereGeometry(sx * 0.5, 24, 18);
            break;
          case 'cone':
            geo = new THREE.ConeGeometry(sx * 0.5, sy, 24);
            break;
          default:
            geo = new THREE.BoxGeometry(sx, sy, sz);
            break;
        }

        const isFault = Boolean(part.isFault);
        const color = new THREE.Color(part.colorHex || (isFault ? '#ef4444' : '#475569'));
        const mat = new THREE.MeshStandardMaterial({
          color,
          roughness: isFault ? 0.28 : 0.42 + (idx % 3) * 0.12,
          metalness: isFault ? 0.55 : idx % 2 === 0 ? 0.72 : 0.25,
          emissive: isFault ? new THREE.Color(0xef4444) : new THREE.Color(0x000000),
          emissiveIntensity: isFault ? 0.75 : 0,
        });

        const mesh = new THREE.Mesh(geo, mat);
        const px = Math.max(-1.8, Math.min(1.8, Number(part.pos?.[0] ?? 0)));
        const py = Math.max(-1.4, Math.min(1.6, Number(part.pos?.[1] ?? 0)));
        const pz = Math.max(-1.8, Math.min(1.8, Number(part.pos?.[2] ?? 0)));
        mesh.position.set(px, py, pz);

        const rx = Number(part.rot?.[0] ?? 0);
        const ry = Number(part.rot?.[1] ?? 0);
        const rz = Number(part.rot?.[2] ?? 0);
        mesh.rotation.set(rx, ry, rz);
        mesh.userData.partName = part.name;

        const dir = new THREE.Vector3(px, py, pz);
        if (dir.lengthSq() < 0.01) dir.set(0, 1, 0);
        dir.normalize();

        if (isFault && !foundFault) {
          faultMarkerPos.set(px, py, pz);
          foundFault = true;
        }

        modelGroup.add(mesh);
        partMeta.push({
          mesh,
          basePos: new THREE.Vector3(px, py, pz),
          explodeDir: dir,
          isFault,
          mat,
          name: part.name || `Peça ${idx + 1}`,
        });
      });

      faultPointLight.position.copy(faultMarkerPos);
      faultMarkerRing.position.copy(faultMarkerPos);
      faultMarkerRing.visible = foundFault;
    };

    rebuildModelFnRef.current = buildModelFromBlueprint;
    buildModelFromBlueprint(blueprintRef.current);

    // Raycaster for tapping individual 3D parts
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;

    const handleControlStart = () => {
      dragging = false;
    };
    const handleControlChange = () => {
      dragging = true;
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    const handleCanvasClick = (ev: MouseEvent) => {
      if (dragging) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(modelGroup.children, true);
      if (hits.length > 0) {
        const hitName = hits[0].object.userData?.partName;
        if (hitName) {
          sfx.select();
          setSelected3DPart(String(hitName));
        }
      }
    };
    renderer.domElement.addEventListener('click', handleCanvasClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    let animId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (autoRotateRef.current) {
        modelGroup.rotation.y += 0.0045;
      }

      const exp = explodeFactorRef.current;
      let activeFaultWorldPos = faultMarkerPos;
      for (const item of partMeta) {
        item.mesh.position
          .copy(item.basePos)
          .addScaledVector(item.explodeDir, exp * 0.85);
        if (item.isFault) {
          const pulse = 0.55 + Math.sin(elapsed * 5.2) * 0.45;
          item.mat.emissiveIntensity = 0.45 + pulse * 0.9;
          activeFaultWorldPos = item.mesh.position.clone().applyMatrix4(modelGroup.matrixWorld);
        }
      }

      if (faultMarkerRing.visible) {
        faultMarkerRing.position.copy(activeFaultWorldPos);
        faultMarkerRing.rotation.x = Math.sin(elapsed * 2.1) * 0.6 + 0.8;
        faultMarkerRing.rotation.y = elapsed * 1.4;
        const s = 1 + Math.sin(elapsed * 4.5) * 0.12;
        faultMarkerRing.scale.set(s, s, s);
        faultPointLight.position.copy(activeFaultWorldPos);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      clearCurrentModel();
      ringGeo.dispose();
      ringMat.dispose();
      grid.dispose();
      controls.dispose();
      if (envRT) envRT.dispose();
      if (pmremGenerator) pmremGenerator.dispose();
      renderer.dispose();
    };
  }, []);

  // Update 3D model cleanly whenever diagnosis updates
  useEffect(() => {
    blueprintRef.current = diagnosis.model3dBlueprint;
    if (rebuildModelFnRef.current) {
      rebuildModelFnRef.current(diagnosis.model3dBlueprint);
    }
    setSelected3DPart(diagnosis.model3dBlueprint?.faultPartName || null);
  }, [diagnosis.model3dBlueprint]);

  const runSupremoAnalysis = async (opts: {
    question?: string;
    audioBase64?: string;
    audioMimeType?: string;
    forceInterrupt?: boolean;
  }) => {
    const rawQ = (opts.question || '').trim();
    const isInterrupting =
      Boolean(opts.forceInterrupt) ||
      (isTonyExplaining && (!rawQ || INTERRUPT_PHRASES_REGEX.test(rawQ)));

    if (isInterrupting) {
      stopStandaloneGeminiSpeech();
      sfx.error();
      setInterruptionBanner(
        'Psiu! Fica quieto e presta atenção! Eu estou explicando agora — escuta primeiro!'
      );
    } else {
      setInterruptionBanner(null);
    }

    setIsAnalyzing(true);
    const frameB64 = captureCameraFrameBase64();

    if (rawQ) {
      setTechHistory((prev) => [...prev.slice(-8), { role: 'user', text: rawQ }]);
    }

    try {
      const resp = await fetch('/api/supremo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: frameB64,
          audioBase64: opts.audioBase64,
          audioMimeType: opts.audioMimeType,
          userQuestion:
            rawQ ||
            (opts.audioBase64
              ? 'Ouça este barulho real e veja a imagem da câmera. Onde está o problema de verdade e como consertar em 3D?'
              : 'Leia minha puxada de olho, o que estou fazendo/escrevendo pelo movimento e identifique qualquer falha real.'),
          targetLanguage,
          explanationLanguage,
          personality,
          isInterrupting,
          technicianHistory: techHistory.slice(-6),
          bibleContext: bibleContext.slice(0, 1200),
          cameraFacing,
        }),
      });
      const data: SupremoDiagnosis = await resp.json();
      if (!resp.ok || !data?.model3dBlueprint) {
        throw new Error((data as any)?.error || 'Falha na análise Supremo');
      }

      setDiagnosis(data);
      setAutoZoomEnabled(true);
      sfx.magic();

      if (data.isInterruptionWarning) {
        setInterruptionBanner(
          'Tony Técnico: Fica quieto e presta atenção na explicação!'
        );
      }

      const replyLine = data.spokenReply || data.diagnosisSummary;
      setTechHistory((prev) => [...prev.slice(-8), { role: 'assistant', text: replyLine }]);
      speakTechnicianLine(replyLine);
      onRecordAction(
        `Supremo: ${data.objectIdentified} (${data.isRealEvidenceClear ? 'Diagnóstico Real' : 'Inspeção'})`,
        true
      );
    } catch {
      const errReply =
        'Não consegui conectar com o laboratório Supremo agora. Tente aproximar a câmera ou gravar o som novamente.';
      setTechHistory((prev) => [...prev.slice(-8), { role: 'assistant', text: errReply }]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Record 4 seconds of real ambient/broken equipment sound via MediaRecorder
  const handleRecordBrokenSound = async () => {
    if (isRecordingNoise || isAnalyzing) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      void runSupremoAnalysis({
        question:
          'Meu dispositivo não suporta gravador direto; analise pela câmera o que estou mostrando.',
      });
      return;
    }

    stopStandaloneGeminiSpeech();
    setIsTonyExplaining(false);
    sfx.voice();

    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';
      const recorder = new MediaRecorder(audioStream, { mimeType });
      const chunks: Blob[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        audioStream.getTracks().forEach((t) => t.stop());
        setIsRecordingNoise(false);
        setRecordingCountdown(0);
        const blob = new Blob(chunks, { type: mimeType });
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = String(reader.result || '');
          const b64 = result.split(',')[1];
          void runSupremoAnalysis({
            audioBase64: b64,
            audioMimeType: mimeType,
            question:
              questionInput.trim() ||
              'Escute atentamente este áudio do barulho real e combine com o que vê na câmera. Onde está o defeito sem inventar?',
          });
        };
        reader.readAsDataURL(blob);
      };

      setIsRecordingNoise(true);
      setRecordingCountdown(4);
      recorder.start();

      const intervalId = window.setInterval(() => {
        setRecordingCountdown((c) => {
          if (c <= 1) {
            window.clearInterval(intervalId);
            return 0;
          }
          return c - 1;
        });
      }, 1000);

      window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, 4000);
    } catch {
      setIsRecordingNoise(false);
      setRecordingCountdown(0);
    }
  };

  const voice = useVoiceInput({
    language: explanationLanguage,
    onFinalTranscript: (spoken) => {
      setQuestionInput(spoken);
      void runSupremoAnalysis({ question: spoken });
    },
  });

  const handleSendText = () => {
    const clean = questionInput.trim();
    if (!clean || isAnalyzing) return;
    setQuestionInput('');
    void runSupremoAnalysis({ question: clean });
  };

  const zx = Math.max(15, Math.min(85, diagnosis.zoomRegion?.x ?? 50));
  const zy = Math.max(15, Math.min(85, diagnosis.zoomRegion?.y ?? 50));
  const zw = Math.max(20, Math.min(70, diagnosis.zoomRegion?.w ?? 42));
  const zh = Math.max(20, Math.min(70, diagnosis.zoomRegion?.h ?? 42));
  const zScale = autoZoomEnabled
    ? Math.max(1, Math.min(2.8, diagnosis.zoomRegion?.zoomScale ?? 1.8))
    : 1;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopStandaloneGeminiSpeech();
              onBack();
            }}
            className="min-h-[40px] px-3 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white flex items-center gap-1 text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black font-display text-white">
                Supremo
              </h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-200">
                3D + Olho + Som Real
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Puxada de olho, leitura pelo movimento, diagnóstico acústico real, zoom automático e reparo 3D
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setCameraFacing((prev) => (prev === 'environment' ? 'user' : 'environment'))
            }
            className="px-3.5 py-2 rounded-full bg-neutral-900 border border-neutral-700 hover:border-cyan-400 text-xs font-semibold text-neutral-200 flex items-center gap-1.5"
          >
            <SwitchCamera className="w-4 h-4 text-cyan-400" />
            <span>{cameraFacing === 'environment' ? 'Câmera Traseira' : 'Câmera Frontal'}</span>
          </button>

          {isTonyExplaining && (
            <button
              type="button"
              onClick={() =>
                void runSupremoAnalysis({
                  question: 'Não, isso aí não dá certo não!',
                  forceInterrupt: true,
                })
              }
              className="px-3.5 py-2 rounded-full bg-amber-500/20 border border-amber-400 text-amber-200 text-xs font-bold flex items-center gap-1.5 animate-pulse"
              title="Testar resposta firme se interromper o Tony explicando"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Interromper Tony</span>
            </button>
          )}
        </div>
      </div>

      {/* Interruption Authority Banner */}
      {interruptionBanner && (
        <div className="rounded-2xl bg-red-950/70 border border-red-500/70 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-red-100 text-xs sm:text-sm font-bold">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            <span>{interruptionBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setInterruptionBanner(null)}
            className="text-xs text-red-300 hover:text-white font-semibold shrink-0"
          >
            Entendi
          </button>
        </div>
      )}

      {/* Main Split Grid: Left (Camera + Gaze + Acoustic Scan) | Right (Interactive Three.js 3D Repair) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Camera Optical Auto-Zoom + Gaze & Sound Controls */}
        <div className="lg:col-span-6 bg-neutral-900/80 border border-neutral-800 rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
              <Crosshair className="w-4 h-4" />
              <span>Visão Supremo & Zoom Automático</span>
            </div>
            <button
              type="button"
              onClick={() => setAutoZoomEnabled((z) => !z)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 ${
                autoZoomEnabled
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-400'
              }`}
            >
              {autoZoomEnabled ? <ZoomIn className="w-3.5 h-3.5" /> : <ZoomOut className="w-3.5 h-3.5" />}
              <span>{autoZoomEnabled ? `Zoom ${zScale.toFixed(1)}x ON` : 'Zoom 1.0x'}</span>
            </button>
          </div>

          {/* Camera Feed Container with Smooth Auto-Zoom on Fault Region */}
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-neutral-800">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover transition-transform duration-700 ease-out"
              style={{
                transformOrigin: `${zx}% ${zy}%`,
                transform: `scale(${zScale})`,
              }}
            />

            {!cameraReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-neutral-950/90 text-neutral-400 text-xs gap-2">
                <Eye className="w-6 h-6 text-cyan-400" />
                <span>{cameraError || 'Ligando câmera do Supremo...'}</span>
              </div>
            )}

            {/* Target Reticle positioned over exact detected problem coordinates */}
            {cameraReady && (
              <div
                className="pointer-events-none absolute border-2 border-red-400 rounded-xl shadow-[0_0_20px_rgba(239,68,68,0.45)] transition-all duration-500"
                style={{
                  left: `${Math.max(4, zx - zw / 2)}%`,
                  top: `${Math.max(4, zy - zh / 2)}%`,
                  width: `${zw}%`,
                  height: `${zh}%`,
                }}
              >
                <span className="absolute -top-6 left-0 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-extrabold whitespace-nowrap">
                  {diagnosis.zoomRegion?.targetLabel || 'Alvo Supremo'}
                </span>
              </div>
            )}
          </div>

          {/* Action Scan Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isAnalyzing || isRecordingNoise}
              onClick={() => void runSupremoAnalysis({})}
              className="py-3 px-4 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              <Eye className="w-4 h-4" />
              <span>
                {isAnalyzing ? 'Analisando Real...' : 'Ler Olho / Movimento / Câmera'}
              </span>
            </button>

            <button
              type="button"
              disabled={isAnalyzing || isRecordingNoise}
              onClick={handleRecordBrokenSound}
              className={`py-3 px-4 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 border transition ${
                isRecordingNoise
                  ? 'bg-red-600 border-red-400 text-white animate-pulse'
                  : 'bg-neutral-950 border-amber-400/60 hover:border-amber-300 text-amber-200'
              } disabled:opacity-60`}
            >
              <Radio className="w-4 h-4" />
              <span>
                {isRecordingNoise
                  ? `Ouvindo Som (${recordingCountdown}s)...`
                  : 'Ouvir Barulho do Defeito (4s)'}
              </span>
            </button>
          </div>

          {/* Eye Pull, Hand Writing Motion & Audio Telemetry */}
          <div className="grid grid-cols-1 gap-2 text-xs">
            <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-start gap-2.5">
              <Eye className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-bold text-cyan-300">Puxada de Olho</div>
                <div className="text-neutral-300">{diagnosis.visualReading?.eyeFocus}</div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-start gap-2.5">
              <Hand className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-bold text-emerald-300">
                  Leitura de Escrita & Movimento (sem ver a folha)
                </div>
                <div className="text-neutral-300">
                  {diagnosis.visualReading?.motionAndWritingDetected}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-start gap-2.5">
              <Volume2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-bold text-amber-300">
                  Som Captado ({diagnosis.audioDiagnostic?.soundDetected})
                </div>
                <div className="text-neutral-300">
                  {diagnosis.audioDiagnostic?.faultCorrelation}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Three.js 3D Fault & Repair Visualizer (Zero overlay over WebGL) */}
        <div className="lg:col-span-6 bg-neutral-900/80 border border-neutral-800 rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                <Wrench className="w-4 h-4" />
                <span>Modelo 3D do Conserto</span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                {diagnosis.model3dBlueprint?.title || 'Estrutura 3D'}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setAutoRotate3D((r) => !r)}
              className="px-2.5 py-1 rounded-lg bg-neutral-950 border border-neutral-800 hover:border-neutral-600 text-[11px] font-semibold text-neutral-300 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{autoRotate3D ? 'Girando' : 'Parado'}</span>
            </button>
          </div>

          {/* Pure isolated WebGL mount — zero backdrop-blur overlays on top of canvas */}
          <div
            ref={threeMountRef}
            className="w-full h-[310px] sm:h-[360px] rounded-2xl overflow-hidden border border-neutral-800 bg-[#06090e] cursor-grab active:cursor-grabbing"
          />

          {/* Compact Dock Controls BELOW WebGL canvas */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 rounded-2xl bg-neutral-950 border border-neutral-800 text-xs">
            <div className="flex items-center gap-2 min-w-[180px] flex-1">
              <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="text-neutral-400 font-semibold whitespace-nowrap">
                Vista Explodida
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={explodeFactor}
                onChange={(e) => setExplodeFactor(Number(e.target.value))}
                className="flex-1 accent-cyan-400 cursor-pointer"
              />
              <span className="tabular-nums text-cyan-300 font-bold w-9 text-right">
                {Math.round(explodeFactor * 100)}%
              </span>
            </div>

            <div className="text-[11px] text-neutral-300">
              Peça:{' '}
              <span className="font-bold text-red-300">
                {selected3DPart || diagnosis.model3dBlueprint?.faultPartName}
              </span>
            </div>
          </div>

          {/* Highlighted Fault Callout */}
          <div className="p-3.5 rounded-2xl bg-red-950/30 border border-red-500/40 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-red-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Ponto Exato do Problema: {diagnosis.model3dBlueprint?.faultPartName}</span>
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  diagnosis.isRealEvidenceClear
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-200'
                }`}
              >
                {diagnosis.isRealEvidenceClear ? 'Evidência Real' : 'Aguardando foco'}
              </span>
            </div>
            <p className="text-xs text-neutral-200 leading-relaxed">
              {diagnosis.model3dBlueprint?.faultDescription}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Real Honest Diagnosis + Repair Steps | Conversational Technician Dialogue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Diagnosis, Required Tools & Step-by-Step Repair */}
        <div className="lg:col-span-7 bg-neutral-900/80 border border-neutral-800 rounded-3xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Diagnóstico Real Identificado (Sem Invenção)
              </div>
              <h3 className="text-lg font-extrabold font-display text-white">
                {diagnosis.objectIdentified}
              </h3>
            </div>
            <button
              type="button"
              onClick={() =>
                speakTechnicianLine(
                  `${diagnosis.diagnosisSummary} Passos para consertar: ${diagnosis.repairSteps
                    .map((s) => `${s.step}: ${s.instruction}`)
                    .join(' ')}`
                )
              }
              className="px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center gap-1.5 shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Ouvir Técnico</span>
            </button>
          </div>

          <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed bg-neutral-950 border border-neutral-800 rounded-2xl p-3.5">
            {diagnosis.diagnosisSummary}
          </p>

          {/* Tools / Parts Needed */}
          {diagnosis.toolsNeeded?.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-neutral-300">O que você vai precisar:</div>
              <div className="flex flex-wrap gap-2">
                {diagnosis.toolsNeeded.map((tool, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-cyan-200 font-semibold"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Step-by-step repair instructions */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-neutral-300">Como Consertar Passo a Passo:</div>
            {diagnosis.repairSteps?.map((step) => (
              <div
                key={step.step}
                className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-xs font-extrabold text-white">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    Passo {step.step}: {step.title}
                  </span>
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">{step.instruction}</p>
                {step.safetyTip && (
                  <p className="text-[11px] text-amber-300/90">Atenção: {step.safetyTip}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Conversational Technician Chat (Talk normally with Tony + Interrupt test) */}
        <div className="lg:col-span-5 bg-neutral-900/80 border border-neutral-800 rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold font-display text-white">
                Conversa de Técnico com o Tony
              </h3>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  isTonyExplaining
                    ? 'bg-emerald-500/20 text-emerald-300 animate-pulse'
                    : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                {isTonyExplaining ? 'Tony Explicando...' : 'Pronto p/ Conversar'}
              </span>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {techHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-cyan-500/15 border border-cyan-400/35 text-cyan-100 ml-6'
                      : 'bg-neutral-950 border border-neutral-800 text-neutral-200 mr-6'
                  }`}
                >
                  <div className="text-[10px] font-bold opacity-70 mb-0.5">
                    {msg.role === 'user' ? 'Você' : 'Tony Técnico Supremo'}
                  </div>
                  {msg.text}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-neutral-800">
            <div className="flex gap-2">
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendText();
                }}
                placeholder="Converse como técnico (ou questione o passo)..."
                className="flex-1 bg-neutral-950 border border-neutral-800 rounded-2xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => voice.toggleListening()}
                className={`px-3 rounded-2xl border flex items-center justify-center ${
                  voice.isListening
                    ? 'bg-red-600 border-red-400 text-white animate-pulse'
                    : 'bg-neutral-950 border-neutral-700 text-cyan-300 hover:border-cyan-400'
                }`}
                title="Falar com o Tony Técnico"
              >
                {voice.isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={handleSendText}
                className="px-3.5 rounded-2xl bg-white hover:bg-neutral-200 text-black font-bold text-xs flex items-center gap-1 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[10px] text-neutral-500">
              Dica: Se interromper enquanto o Tony explica dizendo que não dá certo, ele manda você ficar quieto e prestar atenção!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
