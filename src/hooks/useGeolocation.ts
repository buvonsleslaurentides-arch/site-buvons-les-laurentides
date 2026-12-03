import { useState, useCallback, useRef } from 'react';

export type PermissionState = 'prompt' | 'granted' | 'denied' | 'unavailable' | 'unknown';

export interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  isLoading: boolean;
  error: string | null;
  permissionState: PermissionState;
}

export interface GeolocationResult {
  lat: number;
  lng: number;
  city: string | null;
}

async function queryPermission(): Promise<PermissionState> {
  if (!navigator.geolocation) return 'unavailable';
  if (!navigator.permissions) return 'unknown';
  try {
    const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
    return result.state as PermissionState;
  } catch {
    return 'unknown';
  }
}

async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);
    const data = await response.json();
    if (data?.address) {
      return data.address.city || data.address.town || data.address.village || null;
    }
  } catch {
    // non-blocking
  }
  return null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    city: null,
    isLoading: false,
    error: null,
    permissionState: 'unknown',
  });

  const requestInFlight = useRef(false);

  const getCurrentPosition = useCallback(async (): Promise<GeolocationResult | null> => {
    if (requestInFlight.current) return null;

    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'La géolocalisation n\'est pas supportée par votre navigateur',
        permissionState: 'unavailable',
      }));
      return null;
    }

    const perm = await queryPermission();

    if (perm === 'denied') {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'L\'accès à votre position a été refusé. Veuillez l\'activer dans les paramètres de votre navigateur.',
        permissionState: 'denied',
      }));
      return null;
    }

    requestInFlight.current = true;
    setState(prev => ({ ...prev, isLoading: true, error: null, permissionState: perm }));

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        requestInFlight.current = false;
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: 'La demande de position a expiré. Vérifiez votre connexion et réessayez.',
          permissionState: prev.permissionState,
        }));
        resolve(null);
      }, 15000);

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          clearTimeout(timeout);
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const city = await reverseGeocode(lat, lng);

          requestInFlight.current = false;
          setState({
            latitude: lat,
            longitude: lng,
            city,
            isLoading: false,
            error: null,
            permissionState: 'granted',
          });
          resolve({ lat, lng, city });
        },
        (error) => {
          clearTimeout(timeout);
          requestInFlight.current = false;

          let errorMsg: string;
          let permState: PermissionState = state.permissionState;

          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMsg = 'L\'accès à votre position a été refusé. Veuillez l\'activer dans les paramètres de votre navigateur.';
              permState = 'denied';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMsg = 'Votre position est temporairement indisponible. Vérifiez que la localisation est activée sur votre appareil.';
              break;
            case error.TIMEOUT:
              errorMsg = 'La demande de position a expiré. Vérifiez votre connexion et réessayez.';
              break;
            default:
              errorMsg = 'Impossible d\'obtenir votre position.';
          }

          setState({
            latitude: null,
            longitude: null,
            city: null,
            isLoading: false,
            error: errorMsg,
            permissionState: permState,
          });
          resolve(null);
        },
        {
          enableHighAccuracy: false,
          timeout: 12000,
          maximumAge: 300000,
        }
      );
    });
  }, []);

  const reset = useCallback(() => {
    setState({
      latitude: null,
      longitude: null,
      city: null,
      isLoading: false,
      error: null,
      permissionState: 'unknown',
    });
  }, []);

  return {
    ...state,
    getCurrentPosition,
    reset,
  };
}
