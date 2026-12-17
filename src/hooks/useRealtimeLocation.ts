import { useState, useEffect, useRef, useCallback } from 'react';

export interface RealtimeLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timezone: string;
  updatedAt: number;
}

export type LocationStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'error';

export function useRealtimeLocation(enabledPref: boolean) {
  const [location, setLocation] = useState<RealtimeLocation | null>(null);
  const [status, setStatus] = useState<LocationStatus>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const timezone =
    typeof Intl !== 'undefined'
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo'
      : 'America/Sao_Paulo';

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const startWatching = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('error');
      setErrorMsg('Geolocalização não suportada neste navegador.');
      return;
    }

    stopWatching();
    setStatus('requesting');
    setErrorMsg(null);

    const onSuccess = (pos: GeolocationPosition) => {
      setLocation({
        latitude: Number(pos.coords.latitude.toFixed(5)),
        longitude: Number(pos.coords.longitude.toFixed(5)),
        accuracy: Math.round(pos.coords.accuracy),
        timezone,
        updatedAt: Date.now(),
      });
      setStatus('active');
      setErrorMsg(null);
    };

    const onError = (err: GeolocationPositionError) => {
      if (err.code === err.PERMISSION_DENIED) {
        setStatus('denied');
        setErrorMsg('Permissão de localização negada.');
      } else {
        setStatus('error');
        setErrorMsg(err.message || 'Não foi possível obter sua localização.');
      }
    };

    navigator.geolocation.getCurrentPosition(onSuccess, onError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 30000,
    });

    watchIdRef.current = navigator.geolocation.watchPosition(onSuccess, () => {}, {
      enableHighAccuracy: false,
      maximumAge: 60000,
      timeout: 15000,
    });
  }, [stopWatching, timezone]);

  useEffect(() => {
    if (!enabledPref) {
      stopWatching();
      setLocation(null);
      setStatus('idle');
      return;
    }
    startWatching();
    return () => stopWatching();
  }, [enabledPref, startWatching, stopWatching]);

  // Auto-sync if browser permission was already granted previously
  useEffect(() => {
    if (enabledPref) return;
    if (navigator.permissions && typeof navigator.permissions.query === 'function') {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((res) => {
          if (res.state === 'granted') {
            startWatching();
          }
        })
        .catch(() => {});
    }
  }, [enabledPref, startWatching]);

  return {
    location,
    timezone,
    status,
    errorMsg,
    requestLocation: startWatching,
    stopLocation: stopWatching,
  };
}
