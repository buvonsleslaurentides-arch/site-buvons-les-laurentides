import { useEffect, useRef, useState } from 'react';
import { Producer } from '../types';

const PRODUCER_TYPE_LABELS: Record<string, string> = {
  microbrasserie: 'Microbrasserie',
  vignoble: 'Vignoble',
  cidrerie: 'Cidrerie',
  distillerie: 'Distillerie',
  alcool_miel: 'Alcool de miel',
  autre: 'Autre',
};

// Laurentides region center
const DEFAULT_CENTER = { lat: 46.05, lng: -74.35 };
const DEFAULT_ZOOM = 9;

interface Props {
  producers: Producer[];
  onProducerClick?: (producer: Producer) => void;
  centerOnUser?: boolean;
}

declare global {
  interface Window {
    google: typeof google;
    initGoogleMap?: () => void;
  }
}

let scriptLoaded = false;
let scriptLoading = false;
const callbacks: Array<() => void> = [];

function loadGoogleMaps(apiKey: string): Promise<void> {
  return new Promise((resolve) => {
    if (scriptLoaded && window.google?.maps) {
      resolve();
      return;
    }
    callbacks.push(resolve);
    if (scriptLoading) return;
    scriptLoading = true;
    window.initGoogleMap = () => {
      scriptLoaded = true;
      callbacks.forEach(cb => cb());
      callbacks.length = 0;
    };
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initGoogleMap&libraries=marker`;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  });
}

const TYPE_COLORS: Record<string, string> = {
  microbrasserie: '#CF9163',
  vignoble: '#6B9299',
  cidrerie: '#536A58',
  distillerie: '#4B5A43',
  alcool_miel: '#9C4614',
  autre: '#8A9781',
};

function getMarkerColor(types: string[]): string {
  if (types && types.length > 0) {
    return TYPE_COLORS[types[0]] || TYPE_COLORS.autre;
  }
  return TYPE_COLORS.autre;
}

export function ProducersMap({ producers, onProducerClick, centerOnUser }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const apiKey = ((import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '').trim().replace(/^=+/, '').replace(/^["']|["']$/g, '');

  useEffect(() => {
    if (!apiKey) { setLoadError(true); return; }
    loadGoogleMaps(apiKey)
      .then(() => setIsReady(true))
      .catch(() => setLoadError(true));
  }, [apiKey]);

  useEffect(() => {
    if (!isReady || !mapRef.current) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = new google.maps.Map(mapRef.current, {
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        mapId: 'buvons-laurentides',
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true,
        styles: [
          { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
        ],
      });
      infoWindowRef.current = new google.maps.InfoWindow();
    }

    // Clear existing markers
    markersRef.current.forEach(m => { m.map = null; });
    markersRef.current = [];

    const validProducers = producers.filter(
      p => p.latitude && p.longitude && !isNaN(p.latitude) && !isNaN(p.longitude)
    );

    if (validProducers.length === 0) return;

    const bounds = new google.maps.LatLngBounds();

    validProducers.forEach(producer => {
      const color = getMarkerColor(producer.producer_types || []);

      const pin = document.createElement('div');
      pin.style.cssText = `
        width: 36px; height: 36px;
        background: ${color};
        border: 3px solid white;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 2px 8px rgba(0,0,0,0.35);
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      `;
      pin.addEventListener('mouseenter', () => {
        pin.style.transform = 'rotate(-45deg) scale(1.2)';
        pin.style.boxShadow = '0 4px 16px rgba(0,0,0,0.45)';
      });
      pin.addEventListener('mouseleave', () => {
        pin.style.transform = 'rotate(-45deg) scale(1)';
        pin.style.boxShadow = '0 2px 8px rgba(0,0,0,0.35)';
      });

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map: mapInstanceRef.current!,
        position: { lat: producer.latitude, lng: producer.longitude },
        content: pin,
        title: producer.name,
      });

      const typeLabel = producer.producer_types?.length
        ? producer.producer_types.map(t => PRODUCER_TYPE_LABELS[t] || t).join(', ')
        : '';

      marker.addListener('click', () => {
        infoWindowRef.current?.setContent(`
          <div style="font-family: system-ui, sans-serif; padding: 4px; min-width: 180px; max-width: 240px;">
            <p style="margin: 0 0 4px; font-size: 15px; font-weight: 700; color: #536A58;">${producer.name}</p>
            ${typeLabel ? `<p style="margin: 0 0 6px; font-size: 12px; color: #8A9781;">${typeLabel}</p>` : ''}
            ${producer.city ? `<p style="margin: 0 0 6px; font-size: 12px; color: #8A9781;">📍 ${producer.city}</p>` : ''}
            <a href="/producteurs/${producer.slug}"
               style="display:inline-block; margin-top:6px; padding: 5px 12px; background:#536A58; color:white; border-radius:20px; text-decoration:none; font-size:12px; font-weight:600;">
              Voir la fiche
            </a>
          </div>
        `);
        infoWindowRef.current?.open(mapInstanceRef.current!, marker);
        onProducerClick?.(producer);
      });

      markersRef.current.push(marker);
      bounds.extend({ lat: producer.latitude, lng: producer.longitude });
    });

    if (validProducers.length === 1) {
      mapInstanceRef.current.setCenter({ lat: validProducers[0].latitude, lng: validProducers[0].longitude });
      mapInstanceRef.current.setZoom(13);
    } else {
      mapInstanceRef.current.fitBounds(bounds, { top: 40, right: 40, bottom: 40, left: 40 });
    }
  }, [isReady, producers]);

  useEffect(() => {
    if (!centerOnUser || !mapInstanceRef.current) return;
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        mapInstanceRef.current?.setCenter({ lat: latitude, lng: longitude });
        mapInstanceRef.current?.setZoom(12);
      },
      () => { /* silently fail */ },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [centerOnUser]);

  if (loadError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#F5EDE5] rounded-xl border border-[#E5DFD5]">
        <p className="text-[#8A9781] text-sm">Impossible de charger la carte.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#E5DFD5] shadow-sm">
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#F5EDE5] z-10">
          <div className="text-center">
            <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-[#536A58] border-r-transparent mb-3"></div>
            <p className="text-[#8A9781] text-sm font-medium">Chargement de la carte...</p>
          </div>
        </div>
      )}
      <div ref={mapRef} className="w-full h-full" />
      {/* Legend */}
      {isReady && (
        <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-md border border-[#E5DFD5] text-xs space-y-1.5">
          {Object.entries(PRODUCER_TYPE_LABELS).map(([key, label]) => (
            <div key={key} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: TYPE_COLORS[key] }} />
              <span className="text-[#536A58] font-medium">{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
