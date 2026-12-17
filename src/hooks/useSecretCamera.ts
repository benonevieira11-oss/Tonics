import React, { useEffect, useRef, useState, useCallback } from 'react';

export type CameraFacing = 'user' | 'environment';

interface UseSecretCameraOptions {
  enabled: boolean;
  facing: CameraFacing;
  streamFpsMs?: number;
  onFrame?: (base64Jpeg: string, motionScore: number) => void;
}

export function useSecretCamera({
  enabled,
  facing,
  streamFpsMs = 1150,
  onFrame,
}: UseSecretCameraOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const motionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevLumaRef = useRef<Uint8Array | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onFrameRef = useRef(onFrame);
  const [isActive, setIsActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [motionScore, setMotionScore] = useState(0);

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    prevLumaRef.current = null;
    setMotionScore(0);
    setIsActive(false);
  }, []);

  const computeMotionScore = useCallback((video: HTMLVideoElement): number => {
    if (!motionCanvasRef.current) {
      motionCanvasRef.current = document.createElement('canvas');
      motionCanvasRef.current.width = 48;
      motionCanvasRef.current.height = 36;
    }
    const mc = motionCanvasRef.current;
    const mctx = mc.getContext('2d', { willReadFrequently: true });
    if (!mctx) return 0;

    mctx.drawImage(video, 0, 0, mc.width, mc.height);
    const data = mctx.getImageData(0, 0, mc.width, mc.height).data;
    const len = mc.width * mc.height;
    const curr = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      const idx = i * 4;
      curr[i] = (data[idx] * 3 + data[idx + 1] * 6 + data[idx + 2]) / 10;
    }

    let score = 0;
    if (prevLumaRef.current && prevLumaRef.current.length === len) {
      let diffSum = 0;
      for (let i = 0; i < len; i++) {
        diffSum += Math.abs(curr[i] - prevLumaRef.current[i]);
      }
      score = Math.min(1, diffSum / (len * 45));
    }
    prevLumaRef.current = curr;
    return Number(score.toFixed(3));
  }, []);

  const captureFrameBase64 = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || video.videoWidth === 0) return null;

    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
    }
    const canvas = canvasRef.current;
    const maxW = 320;
    const scale = Math.min(1, maxW / video.videoWidth);
    canvas.width = Math.max(160, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(120, Math.round(video.videoHeight * scale));

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.55);
    const commaIdx = dataUrl.indexOf(',');
    return commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : null;
  }, []);

  useEffect(() => {
    if (!enabled) {
      stopCamera();
      setCameraError(null);
      return;
    }

    let cancelled = false;

    async function initCamera() {
      stopCamera();
      setCameraError(null);
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Câmera não suportada neste navegador.');
        }

        let mediaStream: MediaStream;
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: facing },
              width: { ideal: 640 },
              height: { ideal: 480 },
            },
            audio: false,
          });
        } catch {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        if (cancelled) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = mediaStream;
        const videoEl = videoRef.current;
        if (videoEl) {
          videoEl.srcObject = mediaStream;
          await videoEl.play().catch(() => {});
        }
        setIsActive(true);
      } catch (err: any) {
        if (!cancelled) {
          setIsActive(false);
          setCameraError(
            err?.name === 'NotAllowedError'
              ? 'Permissão da câmera negada.'
              : err?.message || 'Câmera indisponível.'
          );
        }
      }
    }

    initCamera();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [enabled, facing, stopCamera]);

  // Background interval streaming + frame motion delta
  useEffect(() => {
    if (!enabled || !isActive) return;

    const timer = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;
      const mScore = computeMotionScore(video);
      setMotionScore(mScore);

      if (onFrameRef.current) {
        const b64 = captureFrameBase64();
        if (b64) {
          onFrameRef.current(b64, mScore);
        }
      }
    }, Math.max(1050, streamFpsMs));

    return () => window.clearInterval(timer);
  }, [enabled, isActive, streamFpsMs, captureFrameBase64, computeMotionScore]);

  const HiddenCameraElement = React.createElement('video', {
    ref: videoRef,
    playsInline: true,
    muted: true,
    autoPlay: true,
    'aria-hidden': true,
    className:
      'fixed -top-[9999px] -left-[9999px] w-1 h-1 opacity-0 pointer-events-none',
  });

  return {
    isActive,
    cameraError,
    motionScore,
    captureFrameBase64,
    HiddenCameraElement,
  };
}
