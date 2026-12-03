import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Navigation, Clock, Route, Timer, ExternalLink, Phone, ArrowLeft, UtensilsCrossed, Stamp, Sun, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ItineraryResponse, Producer, DayItinerary } from '../types';
import { ProducerLogo } from '../components/ProducerLogo';
import { useIsMobile } from '../hooks/useBreakpoint';
import { SiteHeader } from '../components/SiteHeader';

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

function MapView({ producers, height = 320 }: { producers: Producer[]; height?: number }) {
  const apiKey = ((import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '').trim().replace(/^=+/, '').replace(/^["']|["']$/g, '');
  if (!apiKey) return null;

  const valid = producers.filter(p => p.latitude && p.longitude);
  if (valid.length === 0) return null;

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

function SharedDaySection({ day, isMobile }: { day: DayItinerary; isMobile: boolean }) {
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
              <SharedProducerCard key={producer.id} producer={producer} index={index} />
            ))}
          </div>
        )}
      </div>

      {/* Map */}
      {day.producers.length > 0 && (
        <div className="px-5 pb-5 lg:px-8 lg:pb-8">
          <div className="overflow-hidden rounded-2xl border border-[#E5DFD5] shadow-inner">
            <MapView producers={day.producers} height={isMobile ? 240 : 320} />
          </div>
        </div>
      )}
    </div>
  );
}

function SharedProducerCard({ producer, index }: { producer: Producer; index: number }) {
  return (
    <div className="border-2 border-[#536A58]/8 rounded-2xl p-5 bg-white">
      <div className="flex items-center gap-4">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#CF9163] to-[#9C4614] text-white font-bold text-sm flex items-center justify-center flex-shrink-0 shadow-md">
          {index + 1}
        </div>
        <ProducerLogo logoUrl={producer.logo_url} producerName={producer.name} size="small" className="rounded-xl" />
        <div className="flex-1 min-w-0">
          <p className="font-extrabold text-[#536A58] text-base truncate">{producer.name}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {producer.isMealStop && (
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
        </div>
      </div>
      <div className="mt-3 space-y-2 text-sm">
        <div className="flex items-start gap-2 text-gray-500">
          <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-[#CF9163]" />
          <span>{producer.address}</span>
        </div>
        {producer.phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 flex-shrink-0 text-[#CF9163]" />
            <a href={`tel:${producer.phone}`} className="text-[#536A58] font-semibold hover:text-[#CF9163] transition-colors">{producer.phone}</a>
          </div>
        )}
        {index > 0 && producer.distanceFromPrevious !== undefined && (
          <div className="flex items-center gap-2 text-gray-400">
            <Navigation className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{Math.round(producer.distanceFromPrevious * 10) / 10} km depuis l'arrêt précédent</span>
          </div>
        )}
      </div>
      <div className="mt-3">
        <a
          href={getGoogleMapsUrl(producer.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#536A58] hover:text-[#CF9163] transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
          Itinéraire
          <ExternalLink className="w-3 h-3 opacity-60" />
        </a>
      </div>
    </div>
  );
}

export function SharedItinerary() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<ItineraryResponse | null>(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    async function fetchItinerary() {
      if (!id) {
        setError('Identifiant de parcours manquant');
        setLoading(false);
        return;
      }

      const { data: row, error: dbError } = await supabase
        .from('shared_itineraries')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (dbError) {
        setError('Erreur lors du chargement du parcours');
        setLoading(false);
        return;
      }

      if (!row) {
        setError('Ce parcours n\'existe pas ou a été supprimé');
        setLoading(false);
        return;
      }

      setTitle(row.title);
      setData(row.itinerary_data as ItineraryResponse);
      setLoading(false);
    }

    fetchItinerary();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F5EDE5' }}>
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#536A58] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#536A58] font-bold text-lg">Chargement du parcours...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F5EDE5' }}>
        <div className="text-center max-w-md mx-auto px-4">
          <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h1 className="text-2xl font-extrabold text-[#536A58] mb-2">Parcours introuvable</h1>
          <p className="text-gray-500 mb-6">{error}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#536A58] text-white rounded-2xl font-bold hover:bg-[#4B5A43] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Créer mon parcours
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F5EDE5', backgroundImage: 'url(/Backgrounditineraire.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}>
      <SiteHeader />

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8 lg:py-14">
        <div className="space-y-6 lg:space-y-10">
          {/* Title */}
          <div className="text-center">
            <p className="text-2xl lg:text-3xl text-white font-extrabold drop-shadow-lg">
              {title || 'Parcours gourmand partagé'}
            </p>
          </div>

          {/* Summary card */}
          <div className="bg-white rounded-3xl shadow-2xl p-6 lg:p-10 border border-[#536A58]/8">
            <h2 className="text-2xl lg:text-4xl font-extrabold text-[#536A58] mb-6 lg:mb-10">
              Votre parcours gourmand
            </h2>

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
          </div>

          {/* Day sections */}
          {data.itinerary.map((day, dayIndex) => (
            <SharedDaySection key={dayIndex} day={day} isMobile={isMobile} />
          ))}

          {/* CTA to create own itinerary */}
          <div className="bg-white rounded-3xl shadow-2xl border border-[#536A58]/8 p-8 lg:p-10 text-center">
            <h3 className="text-xl lg:text-2xl font-extrabold text-[#536A58] mb-2">
              Envie de créer votre propre parcours ?
            </h3>
            <p className="text-gray-500 mb-6">
              Personnalisez votre itinéraire selon vos goûts et votre temps disponible.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-7 py-4 bg-[#536A58] hover:bg-[#4B5A43] text-white font-bold text-base rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Créer mon parcours
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#536A58] mt-16 lg:mt-24">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10 lg:py-14">
          <div className="text-center mb-8">
            <p className="text-white/90 text-lg lg:text-xl font-medium mb-2">
              Découvrez les meilleurs producteurs des Laurentides
            </p>
            <p className="text-[#CF9163] font-bold text-base lg:text-lg">
              Bière · Vin · Cidre · Spiritueux · Hydromels
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 py-6 border-t border-white/10">
            <span className="text-white/60 text-sm font-bold">Réalisé grâce au soutien de</span>
            <a href="https://www.laurentides.com/" target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-70">
              <img src="/Logo_LaurentidesFR_Noir.png" alt="Tourisme Laurentides" className="h-7 lg:h-9 brightness-0 invert opacity-80" />
            </a>
          </div>
          <p className="text-sm text-center text-white/40 mt-4 font-medium">
            Les horaires affichés sont indicatifs. Contactez les producteurs pour confirmer.
          </p>
        </div>
      </footer>
    </div>
  );
}
