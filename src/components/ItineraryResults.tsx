import { useState } from 'react';
import { MapPin, Navigation, Clock, Phone, ExternalLink, Route, CircleDot, AlertCircle, UtensilsCrossed, Stamp, X, ChevronRight, Sun, Timer, AlertTriangle, ArrowRight, Share2, Check } from 'lucide-react';
import { ItineraryResponse, Producer, DayItinerary } from '../types';
import { ProducerLogo } from './ProducerLogo';
import { ReadMore } from './ReadMore';
import { useIsMobile } from '../hooks/useBreakpoint';
import { supabase } from '../lib/supabase';

interface ItineraryResultsProps {
  data: ItineraryResponse;
  onReset: () => void;
}

function getGoogleMapsUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

function buildItineraryMapsUrl(producers: Producer[]): string {
  if (producers.length === 0) return '';
  if (producers.length === 1) return getGoogleMapsUrl(producers[0].address);
  const origin = encodeURIComponent(producers[0].address);
  const destination = encodeURIComponent(producers[producers.length - 1].address);
  const waypoints = producers.slice(1, -1).map(p => encodeURIComponent(p.address)).join('|');
  let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
  if (waypoints) url += `&waypoints=${waypoints}`;
  url += '&travelmode=driving';
  return url;
}



function formatDate(dateString: string) {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' });
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
}

function OpenStatusBadge({ producer }: { producer: Producer }) {
  if (producer.isOpenNow === true) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold border border-emerald-200">
        <CircleDot className="w-3 h-3" />
        Ouvert
      </span>
    );
  }
  if (producer.isOpenNow === false) return null;
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-medium border border-gray-200">
      <AlertCircle className="w-3 h-3" />
      Horaires non disponibles
    </span>
  );
}

function ProducerDetailPanel({ producer, index, onClose }: { producer: Producer; index: number; onClose: () => void }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-3 p-6 border-b border-gray-100">
        <div className="flex items-center gap-3 min-w-0">
          <ProducerLogo logoUrl={producer.logo_url} producerName={producer.name} size="small" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#CF9163] to-[#9C4614] text-white font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-md">
                {index + 1}
              </div>
              <h3 className="text-lg font-extrabold text-[#536A58] line-clamp-3">
                {producer.name}
              </h3>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-100 transition flex-shrink-0"
          aria-label="Fermer"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          <OpenStatusBadge producer={producer} />
          {producer.isMealStop && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 text-amber-800 text-xs font-bold rounded-full border border-amber-200">
              <UtensilsCrossed className="w-3 h-3" />
              Repas sur place
            </span>
          )}
          {producer.passeport_buvons && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#6B9299]/15 text-[#6B9299] text-xs font-bold rounded-full border border-[#6B9299]/30">
              <Stamp className="w-3 h-3" />
              Passeport
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {producer.producer_types.map(type => (
            <span key={type} className="px-3 py-1.5 bg-[#536A58] text-white text-xs font-bold rounded-full uppercase tracking-wide">
              {type}
            </span>
          ))}
        </div>

        {producer.description && (
          <ReadMore text={producer.description} maxLength={200} className="text-gray-600 text-sm leading-relaxed" />
        )}

        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3 text-gray-600">
            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#CF9163]" />
            <span>{producer.address}</span>
          </div>
          {producer.phone && (
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 flex-shrink-0 text-[#CF9163]" />
              <a href={`tel:${producer.phone}`} className="text-[#536A58] font-semibold hover:text-[#CF9163] transition-colors">{producer.phone}</a>
            </div>
          )}
          {producer.website && (
            <div className="flex items-center gap-3">
              <ExternalLink className="w-4 h-4 flex-shrink-0 text-[#CF9163]" />
              <a href={producer.website} target="_blank" rel="noopener noreferrer" className="text-[#536A58] font-semibold hover:text-[#CF9163] transition-colors">
                Visiter le site web
              </a>
            </div>
          )}
          {index > 0 && producer.distanceFromPrevious !== undefined && (
            <div className="flex items-center gap-3 text-gray-500 pt-3 border-t border-gray-100">
              <Navigation className="w-4 h-4 flex-shrink-0 text-[#CF9163]" />
              <span>{Math.round(producer.distanceFromPrevious * 10) / 10} km depuis l'arrêt précédent</span>
            </div>
          )}
        </div>

        {producer.isMealStop && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-sm">
            <div className="flex items-center gap-2 mb-2">
              <UtensilsCrossed className="w-4 h-4 text-amber-600" />
              <span className="font-bold text-amber-900">Service de repas</span>
            </div>
            {producer.type_repas && (
              <p className="text-amber-800">
                <span className="font-semibold">Type :</span>{' '}
                {producer.type_repas === 'dejeuner' ? 'Repas du midi' : producer.type_repas === 'diner' ? 'Repas du soir' : 'Midi et soir'}
              </p>
            )}
            {producer.jours_service && (
              <p className="text-amber-800 mt-1">
                <span className="font-semibold">Jours :</span> {producer.jours_service}
              </p>
            )}
            {producer.commentaire_repas && (
              <p className="text-amber-800 mt-1">{producer.commentaire_repas}</p>
            )}
          </div>
        )}
      </div>

      <div className="p-6 border-t border-gray-100">
        <a
          href={getGoogleMapsUrl(producer.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-[#536A58] to-[#4B5A43] text-white rounded-2xl font-bold text-base shadow-lg hover:shadow-xl hover:from-[#536A58] hover:to-[#3C3C3C] transition-all duration-200 btn-primary"
        >
          <Navigation className="w-5 h-5" />
          Ouvrir dans Google Maps
        </a>
      </div>
    </div>
  );
}

function MobileBottomSheet({ producer, index, onClose }: { producer: Producer; index: number; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
        </div>
        <ProducerDetailPanel producer={producer} index={index} onClose={onClose} />
      </div>
    </>
  );
}

function DesktopModal({ producer, index, onClose }: { producer: Producer; index: number; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none">
        <div className="pointer-events-auto bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden">
          <ProducerDetailPanel producer={producer} index={index} onClose={onClose} />
        </div>
      </div>
    </>
  );
}

function MapView({ producers, height = 320 }: { producers: Producer[]; height?: number }) {
  const apiKey = ((import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '').trim().replace(/^=+/, '').replace(/^["']|["']$/g, '');
  if (!apiKey) return null;

  const valid = producers.filter(p => p.latitude && p.longitude);
  if (valid.length === 0) {
    return (
      <div className="w-full flex items-center justify-center bg-[#F5EDE5] rounded-2xl" style={{ height }}>
        <p className="text-gray-500 text-sm font-medium">Coordonnées non disponibles</p>
      </div>
    );
  }

  const markers = valid.map((p, i) =>
    `markers=color:0x4B5A43%7Clabel:${i + 1}%7C${p.latitude},${p.longitude}`
  ).join('&');
  const center = valid[0];
  const zoom = valid.length === 1 ? 13 : 10;
  const src = `https://maps.googleapis.com/maps/api/staticmap?center=${center.latitude},${center.longitude}&zoom=${zoom}&size=800x${height}&maptype=roadmap&${markers}&key=${apiKey}`;

  return (
    <img
      src={src}
      alt="Carte de l'itinéraire"
      className="w-full object-cover rounded-2xl"
      style={{ height }}
      loading="lazy"
    />
  );
}

function TimeBudgetBar({ day }: { day: DayItinerary }) {
  const totalBudget = day.availableHours * 60;
  const visitPct = Math.min((day.estimatedVisitTime / totalBudget) * 100, 100);
  const drivePct = Math.min((day.estimatedDriveTime / totalBudget) * 100, 100 - visitPct);

  return (
    <div className="mt-5 space-y-2.5">
      <div className="flex items-center justify-between text-sm text-white/80 font-medium">
        <span>Répartition du temps</span>
        <span className="tabular-nums">{formatMinutes(day.estimatedTotalTime)} / {formatMinutes(totalBudget)}</span>
      </div>
      <div className="h-3 bg-white/15 rounded-full overflow-hidden flex">
        <div className="h-full bg-[#CF9163] rounded-l-full transition-all duration-500" style={{ width: `${visitPct}%` }} />
        <div className="h-full bg-white/40 transition-all duration-500" style={{ width: `${drivePct}%` }} />
      </div>
      <div className="flex items-center gap-5 text-sm text-white/70 font-medium">
        <span className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-md bg-[#CF9163]" />
          Visites : {formatMinutes(day.estimatedVisitTime)}
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-md bg-white/40" />
          Déplacements : {formatMinutes(day.estimatedDriveTime)}
        </span>
      </div>
    </div>
  );
}

function ProducerCard({
  producer,
  index,
  onClick,
}: {
  producer: Producer;
  index: number;
  onClick: () => void;
}) {
  return (
    <div
      className="border-2 border-[#536A58]/8 rounded-2xl p-5 bg-white hover:border-[#CF9163] hover:shadow-xl active:bg-[#F5EDE5] transition-all duration-200 cursor-pointer group card-hover"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onClick()}
    >
      <div className="flex items-center gap-4">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#CF9163] to-[#9C4614] text-white font-bold text-sm flex items-center justify-center flex-shrink-0 shadow-md">
          {index + 1}
        </div>

        <ProducerLogo logoUrl={producer.logo_url} producerName={producer.name} size="small" className="rounded-xl" />

        <div className="flex-1 min-w-0">
          <p className="font-extrabold text-[#536A58] text-base line-clamp-3 group-hover:text-[#CF9163] transition-colors">
            {producer.name}
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {producer.producer_types && producer.producer_types.length > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#536A58]/10 text-[#536A58] rounded-full text-xs font-bold">
                {producer.producer_types[0]}
              </span>
            )}
            {producer.repas_sur_place && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold">
                <UtensilsCrossed className="w-3 h-3" />
                Repas
              </span>
            )}
            {producer.passeport_buvons && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#6B9299]/15 text-[#6B9299] rounded-full text-xs font-bold">
                <Stamp className="w-3 h-3" />
                Passeport
              </span>
            )}
          </div>
          {index > 0 && producer.distanceFromPrevious !== undefined && (
            <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1.5 font-medium">
              <Navigation className="w-3 h-3 flex-shrink-0" />
              {Math.round(producer.distanceFromPrevious * 10) / 10} km
            </p>
          )}
        </div>
        <ChevronRight className="w-5 h-5 text-[#CF9163] flex-shrink-0 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
      </div>
    </div>
  );
}

function TourismeCTA() {
  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-[#536A58]/8 overflow-hidden">
      <div className="flex flex-col md:flex-row items-center gap-6 p-8 lg:p-10">
        <div className="flex-shrink-0">
          <img
            src="/logo-tourisme-laurentides-cendres.png"
            alt="Tourisme Laurentides"
            className="h-14 lg:h-16 w-auto"
          />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h3 className="text-xl lg:text-2xl font-extrabold text-[#536A58]">
            Continue ton exploration des Laurentides
          </h3>
          <p className="text-gray-500 text-base mt-1.5">
            Découvre les attraits, activités et hébergements de la région
          </p>
        </div>
        <a
          href="https://www.laurentides.com/fr"
          target="_blank"
          rel="noopener noreferrer"
          className="flex-shrink-0 flex items-center gap-2 px-7 py-4 bg-[#536A58] hover:bg-[#4B5A43] text-white font-bold text-base rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl btn-primary"
        >
          Visiter Laurentides.com
          <ArrowRight className="w-5 h-5" />
        </a>
      </div>
    </div>
  );
}

function DaySection({ day, isMobile, data }: { day: DayItinerary; dayIndex: number; isMobile: boolean; data: ItineraryResponse }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selectedProducer = selectedIndex !== null ? day.producers[selectedIndex] : null;

  return (
    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#536A58]/8">
      {/* Day header */}
      <div className="bg-gradient-to-br from-[#536A58] via-[#4B5A43] to-[#3C3C3C] text-white p-6 lg:p-10">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-2xl lg:text-4xl font-extrabold capitalize">
              {formatDate(day.date)}
            </h3>
            <p className="text-white/70 mt-2 flex items-center gap-2 font-medium text-base">
              {day.duration === 'half'
                ? <Sun className="w-5 h-5 flex-shrink-0" />
                : <Clock className="w-5 h-5 flex-shrink-0" />}
              {day.duration === 'half' ? 'Demi-journée' : 'Journée complète'}
              <span className="text-white/40">·</span>
              <span>{day.availableHours}h disponibles</span>
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="text-5xl lg:text-6xl font-extrabold text-[#CF9163]">{day.availableCount}</div>
            <div className="text-sm text-white/70 uppercase tracking-wider font-bold">arrêts</div>
          </div>
        </div>

        {day.availableCount > 0 && <TimeBudgetBar day={day} />}

        {day.producers.length > 0 && (
          <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
            <a
              href={buildItineraryMapsUrl(day.producers)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-white rounded-xl font-bold transition-all text-sm backdrop-blur-sm"
            >
              <Navigation className="w-4 h-4 text-[#CF9163]" />
              Google Maps
              <ExternalLink className="w-3.5 h-3.5 opacity-60" />
            </a>
            <ShareButton data={data} />
          </div>
        )}

        {!day.feasible && (
          <div className="mt-5 flex items-start gap-3 px-4 py-3.5 bg-amber-500/20 border border-amber-400/40 rounded-2xl text-sm text-amber-100 font-medium">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>Aucun arrêt réalisable avec ce temps disponible. Essayez la journée complète.</span>
          </div>
        )}
      </div>

      {/* Producer list */}
      <div className="p-5 lg:p-8">
        {day.producers.length === 0 ? (
          <p className="text-center text-gray-500 py-10 text-base font-medium">
            Aucun producteur disponible pour cette journée.
          </p>
        ) : (
          <div className={isMobile ? 'space-y-3' : 'grid grid-cols-2 gap-4'}>
            {day.producers.map((producer, index) => (
              <ProducerCard
                key={producer.id}
                producer={producer}
                index={index}
                onClick={() => setSelectedIndex(index)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Map at the bottom */}
      {day.producers.length > 0 && (
        <div className="px-5 pb-5 lg:px-8 lg:pb-8">
          <div className="overflow-hidden rounded-2xl border border-[#E5DFD5] shadow-inner">
            <MapView producers={day.producers} height={isMobile ? 240 : 320} />
          </div>
        </div>
      )}

      {selectedProducer && isMobile && (
        <MobileBottomSheet
          producer={selectedProducer}
          index={selectedIndex!}
          onClose={() => setSelectedIndex(null)}
        />
      )}
      {selectedProducer && !isMobile && (
        <DesktopModal
          producer={selectedProducer}
          index={selectedIndex!}
          onClose={() => setSelectedIndex(null)}
        />
      )}
    </div>
  );
}

function ShareButton({ data }: { data: ItineraryResponse }) {
  const [sharing, setSharing] = useState(false);
  const [shared, setShared] = useState(false);

  async function handleShare() {
    if (sharing) return;
    setSharing(true);

    try {
      const allProducers = data.itinerary.flatMap(d => d.producers);
      const producerNames = allProducers.slice(0, 3).map(p => p.name).join(', ');
      const title = `Parcours gourmand — ${data.stats.totalProducers} producteurs${producerNames ? ` (${producerNames}${allProducers.length > 3 ? '...' : ''})` : ''}`;

      const { data: row, error } = await supabase
        .from('shared_itineraries')
        .insert({
          title,
          itinerary_data: data,
          stats: data.stats,
        })
        .select('id')
        .single();

      if (error || !row) throw new Error('Erreur lors de la sauvegarde');

      const shareUrl = `${window.location.origin}/parcours/${row.id}`;

      if (navigator.share) {
        await navigator.share({
          title: 'Mon parcours gourmand — Buvons Les Laurentides',
          text: `Découvre mon parcours : ${data.stats.totalProducers} producteurs, ${data.stats.totalDistance} km`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShared(true);
        setTimeout(() => setShared(false), 3000);
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Share error:', err);
      }
    } finally {
      setSharing(false);
    }
  }

  return (
    <button
      onClick={handleShare}
      disabled={sharing}
      className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all backdrop-blur-sm ${
        shared
          ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200'
          : 'bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-white'
      } ${sharing ? 'opacity-70 cursor-wait' : ''}`}
    >
      {shared ? (
        <>
          <Check className="w-4 h-4" />
          Lien copié !
        </>
      ) : (
        <>
          <Share2 className="w-4 h-4 text-[#CF9163]" />
          Partager/Sauvegarder mon itinéraire
        </>
      )}
    </button>
  );
}

export function ItineraryResults({ data, onReset }: ItineraryResultsProps) {
  const isMobile = useIsMobile();

  return (
    <div className="space-y-6 lg:space-y-10">
      {/* Summary card */}
      <div className="bg-white rounded-3xl shadow-2xl p-6 lg:p-10 border border-[#536A58]/8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 lg:mb-10">
          <h2 className="text-2xl lg:text-4xl font-extrabold text-[#536A58]">
            Votre parcours gourmand
          </h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onReset}
              className="px-6 py-3 text-[#536A58] hover:bg-[#F5EDE5] rounded-2xl font-bold transition-all border-2 border-[#536A58]/15 hover:border-[#CF9163] text-sm"
            >
              Nouvelle recherche
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 p-5 lg:p-10 bg-gradient-to-br from-[#536A58] via-[#4B5A43] to-[#3C3C3C] rounded-2xl lg:rounded-3xl shadow-xl">
          <div className="text-center">
            <div className="text-4xl lg:text-6xl font-extrabold text-[#CF9163] mb-1">{data.stats.totalProducers}</div>
            <div className="text-xs lg:text-sm text-white/70 font-bold uppercase tracking-wider">Producteurs</div>
          </div>
          <div className="text-center">
            <div className="text-4xl lg:text-6xl font-extrabold text-[#CF9163] mb-1">
              {data.stats.totalDistance}<span className="text-xl lg:text-2xl ml-0.5">km</span>
            </div>
            <div className="text-xs lg:text-sm text-white/70 font-bold uppercase tracking-wider">Distance</div>
          </div>
          <div className="text-center">
            <div className="text-3xl lg:text-6xl font-extrabold text-[#CF9163] mb-1 flex items-center justify-center gap-1.5">
              <Timer className="w-6 h-6 lg:w-8 lg:h-8" />
              <span>{data.stats.totalVisitTime >= 60 ? `${Math.floor(data.stats.totalVisitTime / 60)}h` : `${data.stats.totalVisitTime}m`}</span>
            </div>
            <div className="text-xs lg:text-sm text-white/70 font-bold uppercase tracking-wider">Visites</div>
          </div>
          <div className="text-center">
            <div className="text-3xl lg:text-6xl font-extrabold text-[#CF9163] mb-1 flex items-center justify-center gap-1.5">
              <Route className="w-6 h-6 lg:w-8 lg:h-8" />
              <span>{data.stats.totalDriveTime >= 60 ? `${Math.floor(data.stats.totalDriveTime / 60)}h` : `${data.stats.totalDriveTime}m`}</span>
            </div>
            <div className="text-xs lg:text-sm text-white/70 font-bold uppercase tracking-wider">Route</div>
          </div>
        </div>

        {data.stats.totalProducers === 0 && (
          <div className="text-center py-14 bg-[#F5EDE5] rounded-2xl mt-6">
            <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <p className="text-2xl text-[#536A58] font-bold mb-2">
              Aucun itinéraire réalisable
            </p>
            <p className="text-gray-500 text-base max-w-sm mx-auto">{data.message}</p>
            <p className="text-gray-400 text-sm mt-3">
              Essayez de choisir une journée complète ou de sélectionner d'autres types de producteurs.
            </p>
          </div>
        )}
      </div>

      {/* Day sections */}
      {data.itinerary.map((day, dayIndex) => (
        <DaySection key={dayIndex} day={day} dayIndex={dayIndex} isMobile={isMobile} data={data} />
      ))}

      {/* Tourisme Laurentides CTA */}
      <TourismeCTA />

      {/* Closing note */}
      <div className="bg-white rounded-2xl shadow-xl border border-[#536A58]/8 p-6 lg:p-8 text-center">
        <p className="text-[#536A58] text-base lg:text-lg font-medium">
          Contactez les producteurs à l'avance pour confirmer leurs horaires et réserver votre visite pour une expérience optimale.
        </p>
      </div>
    </div>
  );
}
