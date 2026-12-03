import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Calendar, MapPin, Download, ExternalLink, Navigation, Phone, AlertCircle, Clock, CalendarRange, Users, UtensilsCrossed, Stamp } from 'lucide-react';
import { useGeolocation } from '../hooks/useGeolocation';
import { ProducerLogo } from '../components/ProducerLogo';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../lib/supabase';

interface Producer {
  id: string;
  name: string;
  address: string;
  city: string | null;
  latitude: number;
  longitude: number;
  google_place_id: string | null;
  producer_types: string[];
  description: string | null;
  phone: string | null;
  website: string | null;
  logo_url: string | null;
  repas_sur_place?: boolean;
  type_repas?: string | null;
  jours_service?: string | null;
  commentaire_repas?: string | null;
  distanceFromPrevious?: number;
  weekdayText?: string[];
  isMealStop?: boolean;
  isPassportStop?: boolean;
  passeport_buvons?: boolean;
}

interface SuggestItineraryResponse {
  success: boolean;
  date?: string;
  dayOfWeek?: string;
  producers: Producer[];
  googleMapsUrl: string;
  kml: string;
  stats: {
    totalProducers: number;
    totalDistance: number;
    estimatedDriveTime: number;
  };
  message: string;
  error?: string;
}

const PRODUCER_TYPES = [
  { value: 'microbrasserie', label: 'Microbrasseries' },
  { value: 'vignoble', label: 'Vignobles' },
  { value: 'cidrerie', label: 'Cidreries' },
  { value: 'distillerie', label: 'Distilleries' },
  { value: 'alcool_miel', label: 'Alcools de miels' },
  { value: 'autre', label: 'Autres producteurs' },
];

export function SuggestItinerary() {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [includeRepas, setIncludeRepas] = useState(false);
  const [passeportBuvons, setPasseportBuvons] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SuggestItineraryResponse | null>(null);
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const [startingPoint, setStartingPoint] = useState({
    lat: 45.9636,
    lng: -74.0547,
    address: 'Saint-Jérôme, QC'
  });

  const geolocation = useGeolocation();
  const autoGeoAttempted = useRef(false);

  useEffect(() => {
    if (autoGeoAttempted.current) return;
    autoGeoAttempted.current = true;

    const checkPermission = async () => {
      if (!navigator.permissions) return;
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        if (result.state === 'granted' && !useCurrentLocation) {
          handleUseCurrentLocation();
        }
      } catch {
        // Permission API not supported
      }
    };

    checkPermission();
  }, []);

  const handleTypeToggle = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleUseCurrentLocation = async () => {
    const result = await geolocation.getCurrentPosition();
    if (result) {
      setStartingPoint({
        lat: result.lat,
        lng: result.lng,
        address: result.city || 'Ma position actuelle'
      });
      setUseCurrentLocation(true);
    }
  };

  const handleClearLocation = () => {
    setUseCurrentLocation(false);
    setStartingPoint({
      lat: 45.9636,
      lng: -74.0547,
      address: 'Saint-Jérôme, QC'
    });
    geolocation.reset();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const apiUrl = `${SUPABASE_URL}/functions/v1/suggest-itinerary`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date: selectedDate,
          startingPoint: startingPoint,
          producerTypes: selectedTypes.length > 0 ? selectedTypes : undefined,
          includeRepas,
          passeportBuvons,
          minProducers: 2,
          maxProducers: 5
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la génération de la suggestion');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadKML = () => {
    if (!result?.kml) return;

    const blob = new Blob([result.kml], { type: 'application/vnd.google-earth.kml+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `itineraire-${result.date}.kml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="min-h-screen bg-[#F5EDE5]">
      <header className="bg-[#536A58] shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-4">
              <img src="/HORIZONTAL_SABLE.svg" alt="Buvons Les Laurentides" className="h-16 w-auto" />
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: 'Quicksand, serif' }}>
                  Buvons Les Laurentides
                </h1>
                <p className="text-[#F5EDE5] mt-1 text-sm font-light">
                  Suggestion d'itinéraire par date
                </p>
              </div>
            </Link>
            <div className="flex items-center gap-3">
              <Link
                to="/multi-day"
                className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-full font-medium transition-all backdrop-blur-sm border border-white/20"
              >
                <CalendarRange className="w-4 h-4" />
                <span className="text-sm">Itinéraire multi-jours</span>
              </Link>
              <Link
                to="/producteurs"
                className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-full font-medium transition-all backdrop-blur-sm border border-white/20"
              >
                <Users className="w-4 h-4" />
                <span className="text-sm">Tous les producteurs</span>
              </Link>
              <Link
                to="/admin/login"
                className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-full font-medium transition-all backdrop-blur-sm border border-white/20"
              >
                <Lock className="w-4 h-4" />
                <span className="text-sm">Admin</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-16">
        {error && (
          <div className="mb-8 bg-red-50 border-l-4 border-red-600 rounded-r-lg p-5 shadow-sm">
            <strong className="text-red-900 font-semibold">Erreur :</strong>
            <span className="text-red-800 ml-2">{error}</span>
          </div>
        )}

        {!result ? (
          <div className="bg-white rounded-3xl shadow-2xl p-10 border border-[#536A58]/10">
            <div className="flex items-center gap-4 mb-8">
              <Calendar className="w-12 h-12 text-[#CF9163]" />
              <div>
                <h2 className="text-4xl font-bold text-[#536A58]" style={{ fontFamily: 'Quicksand, serif' }}>
                  Suggestion d'itinéraire
                </h2>
                <p className="text-gray-600 mt-2 font-light">
                  Choisissez une date et découvrez les producteurs ouverts ce jour-là
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block text-lg font-semibold text-[#536A58] mb-3">
                  Point de départ
                </label>
                {useCurrentLocation && geolocation.city ? (
                  <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-green-500 rounded-full p-2">
                          <Navigation className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-green-900">Position détectée</p>
                          <p className="text-sm text-green-700">{geolocation.city}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearLocation}
                        className="px-4 py-2 bg-green-100 hover:bg-green-200 text-green-800 rounded-lg font-medium transition"
                      >
                        Changer
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4">
                    <div className="flex items-center gap-3 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
                      <MapPin className="w-6 h-6 text-blue-600 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium text-blue-900">Point de départ : {startingPoint.address}</p>
                        <p className="text-sm text-blue-700 font-light">Utilisez votre position pour un itinéraire personnalisé</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleUseCurrentLocation}
                        disabled={geolocation.isLoading || geolocation.permissionState === 'denied'}
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {geolocation.isLoading ? (
                          <>
                            <Clock className="w-4 h-4 animate-spin" />
                            Détection...
                          </>
                        ) : (
                          <>
                            <Navigation className="w-4 h-4" />
                            Utiliser ma position
                          </>
                        )}
                      </button>
                    </div>
                    {geolocation.error && (
                      <div className="mt-2 bg-amber-50 p-3 rounded-lg border border-amber-200">
                        <p className="text-sm text-amber-600">{geolocation.error}</p>
                        {geolocation.permissionState === 'denied' && (
                          <p className="text-xs text-amber-500 mt-1">
                            L'itinéraire sera calculé depuis {startingPoint.address}.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="date" className="block text-lg font-semibold text-[#536A58] mb-3">
                  Sélectionnez une date
                </label>
                <input
                  type="date"
                  id="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={getTodayDate()}
                  required
                  className="w-full px-6 py-4 border-2 border-[#536A58]/20 rounded-xl focus:border-[#CF9163] focus:outline-none text-lg transition-all"
                />
                <p className="text-sm text-gray-500 mt-2 font-light">
                  Seuls les producteurs ouverts à cette date seront suggérés
                </p>
              </div>

              <div>
                <label className="block text-lg font-semibold text-[#536A58] mb-4">
                  Types de producteurs (optionnel)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {PRODUCER_TYPES.map(type => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => handleTypeToggle(type.value)}
                      className={`px-5 py-3 rounded-xl font-medium transition-all border-2 ${
                        selectedTypes.includes(type.value)
                          ? 'bg-[#536A58] text-white border-[#536A58]'
                          : 'bg-white text-[#536A58] border-[#536A58]/20 hover:border-[#CF9163]'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-3 font-light">
                  Laissez vide pour tous les types
                </p>
              </div>

              <div>
                <label className="block text-lg font-semibold text-[#536A58] mb-4">
                  Arrêt repas
                </label>
                <button
                  type="button"
                  onClick={() => setIncludeRepas(prev => !prev)}
                  className={`w-full flex items-center gap-4 p-5 rounded-xl border-2 font-medium transition-all text-left ${
                    includeRepas
                      ? 'bg-amber-50 border-amber-500 text-amber-900'
                      : 'bg-white border-[#536A58]/20 text-[#536A58] hover:border-[#CF9163]'
                  }`}
                >
                  <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    includeRepas ? 'bg-amber-500' : 'bg-[#536A58]/10'
                  }`}>
                    <UtensilsCrossed className={`w-6 h-6 ${includeRepas ? 'text-white' : 'text-[#536A58]'}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-base">
                      {includeRepas ? 'Oui, inclure un arrêt repas' : 'Souhaitez-vous faire un arrêt repas chez un membre ?'}
                    </p>
                    <p className={`text-sm font-light mt-0.5 ${includeRepas ? 'text-amber-700' : 'text-gray-500'}`}>
                      {includeRepas
                        ? 'L\'itinéraire inclura un producteur proposant des repas sur place'
                        : 'Cliquez pour inclure un producteur qui sert des repas sur place'}
                    </p>
                  </div>
                  <div className="ml-auto">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      includeRepas ? 'bg-amber-500 border-amber-500' : 'border-gray-300'
                    }`}>
                      {includeRepas && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                    </div>
                  </div>
                </button>
              </div>

              <div>
                <label className="block text-lg font-semibold text-[#536A58] mb-4">
                  Passeport Buvons les Laurentides
                </label>
                <button
                  type="button"
                  onClick={() => setPasseportBuvons(prev => !prev)}
                  className={`w-full flex items-center gap-4 p-5 rounded-xl border-2 font-medium transition-all text-left ${
                    passeportBuvons
                      ? 'bg-[#6B9299]/10 border-[#6B9299] text-[#6B9299]'
                      : 'bg-white border-[#536A58]/20 text-[#536A58] hover:border-[#CF9163]'
                  }`}
                >
                  <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    passeportBuvons ? 'bg-[#6B9299]' : 'bg-[#536A58]/10'
                  }`}>
                    <Stamp className={`w-6 h-6 ${passeportBuvons ? 'text-white' : 'text-[#536A58]'}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-base">
                      {passeportBuvons ? 'Oui, prioriser les membres du Passeport' : 'Souhaitez-vous arrêter chez des producteurs participants au Passeport Buvons les Laurentides ?'}
                    </p>
                    <p className={`text-sm font-light mt-0.5 ${passeportBuvons ? 'text-[#5A7F85]' : 'text-gray-500'}`}>
                      {passeportBuvons
                        ? 'L\'itinéraire priorisera les producteurs participants au passeport'
                        : 'Cliquez pour filtrer les producteurs participants au passeport'}
                    </p>
                  </div>
                  <div className="ml-auto">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      passeportBuvons ? 'bg-[#6B9299] border-[#6B9299]' : 'border-gray-300'
                    }`}>
                      {passeportBuvons && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                    </div>
                  </div>
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading || !selectedDate}
                className="w-full bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#CF9163] hover:to-[#9C4614] text-white px-8 py-5 rounded-xl font-bold text-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-xl"
              >
                {isLoading ? 'Génération en cours...' : 'Générer une suggestion d\'itinéraire'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="bg-white rounded-3xl shadow-2xl p-10 border border-[#536A58]/10">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-4xl font-bold text-[#536A58] capitalize" style={{ fontFamily: 'Quicksand, serif' }}>
                    {result.dayOfWeek && result.date ? (
                      <>
                        {result.dayOfWeek} {(() => {
                          const [year, month, day] = result.date.split('-').map(Number);
                          return new Date(year, month - 1, day).toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' });
                        })()}
                      </>
                    ) : 'Résultats de recherche'}
                  </h2>
                  <p className="text-gray-600 mt-2 font-light">{result.message}</p>
                </div>
                <button
                  onClick={handleReset}
                  className="px-6 py-3 text-[#536A58] hover:bg-[#F5EDE5] rounded-xl font-medium transition-all border-2 border-[#536A58]/20 hover:border-[#CF9163]"
                >
                  Nouvelle recherche
                </button>
              </div>

              {result.producers.length > 0 && (
                <>
                  <div className="grid md:grid-cols-3 gap-6 mb-8 p-8 bg-gradient-to-br from-[#536A58] to-[#4B5A43] rounded-2xl shadow-lg">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-[#CF9163] mb-2">
                        {result.stats.totalProducers}
                      </div>
                      <div className="text-sm text-white/90 font-light uppercase tracking-wider">Producteurs</div>
                    </div>
                    <div className="text-center">
                      <div className="text-5xl font-bold text-[#CF9163] mb-2">
                        {result.stats.totalDistance} km
                      </div>
                      <div className="text-sm text-white/90 font-light uppercase tracking-wider">Distance totale</div>
                    </div>
                    <div className="text-center">
                      <div className="text-5xl font-bold text-[#CF9163] mb-2">
                        {result.stats.estimatedDriveTime} min
                      </div>
                      <div className="text-sm text-white/90 font-light uppercase tracking-wider">Temps de route</div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-8">
                    <a
                      href={result.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#4B5A43] hover:to-[#3C3C3C] text-white rounded-xl font-bold transition-all transform hover:scale-105 shadow-lg"
                    >
                      <MapPin className="w-6 h-6" />
                      Ouvrir dans Google Maps
                      <ExternalLink className="w-5 h-5" />
                    </a>
                    <button
                      onClick={handleDownloadKML}
                      className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#CF9163] hover:to-[#9C4614] text-white rounded-xl font-bold transition-all transform hover:scale-105 shadow-lg"
                    >
                      <Download className="w-6 h-6" />
                      Télécharger KML
                    </button>
                  </div>
                </>
              )}
            </div>

            {result.producers.length > 0 && (
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#536A58]/10">
                <div className="bg-gradient-to-r from-[#536A58] to-[#4B5A43] text-white p-8">
                  <h3 className="text-3xl font-bold" style={{ fontFamily: 'Quicksand, serif' }}>
                    Votre itinéraire suggéré
                  </h3>
                </div>

                <div className="p-8 space-y-5 bg-gradient-to-b from-white to-[#F5EDE5]/30">
                  {result.producers.map((producer, index) => (
                    <div
                      key={producer.id}
                      className="border-2 border-[#536A58]/10 rounded-2xl p-6 hover:border-[#CF9163] hover:shadow-xl transition-all bg-white"
                    >
                      <div className="flex items-start justify-between gap-6">
                        <div className="flex items-start gap-4 flex-1">
                          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-[#CF9163] to-[#9C4614] text-white font-bold text-lg shadow-lg flex-shrink-0">
                            {index + 1}
                          </div>
                          <ProducerLogo
                            logoUrl={producer.logo_url}
                            producerName={producer.name}
                            size="medium"
                          />
                          <div className="flex-1">
                            <div className="mb-4">
                              <div className="flex items-center gap-3 flex-wrap">
                                <h4 className="text-2xl font-bold text-[#536A58]" style={{ fontFamily: 'Quicksand, serif' }}>
                                  {producer.name}
                                </h4>
                                {producer.isMealStop && (
                                  <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-800 text-xs font-semibold rounded-full border border-amber-300">
                                    <UtensilsCrossed className="w-3.5 h-3.5" />
                                    Repas sur place
                                  </span>
                                )}
                                {producer.passeport_buvons && (
                                  <span className="flex items-center gap-1.5 px-3 py-1 bg-[#6B9299]/15 text-[#6B9299] text-xs font-semibold rounded-full border border-[#6B9299]/30">
                                    <Stamp className="w-3.5 h-3.5" />
                                    Passeport
                                  </span>
                                )}
                              </div>
                              {producer.city && (
                                <p className="text-[#8A9781] text-sm font-light mb-2 mt-1">
                                  {producer.city}
                                </p>
                              )}
                              <div className="flex flex-wrap gap-2 mt-2">
                                {producer.producer_types.map(type => (
                                  <span
                                    key={type}
                                    className="px-3 py-1 bg-[#536A58] text-white text-xs font-medium rounded-full uppercase tracking-wide"
                                  >
                                    {type}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {producer.description && (
                              <p className="text-gray-700 mb-4 font-light leading-relaxed">
                                {producer.description}
                              </p>
                            )}

                            {producer.isMealStop && (
                              <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                                <div className="flex items-center gap-2 mb-2">
                                  <UtensilsCrossed className="w-4 h-4 text-amber-600" />
                                  <span className="font-semibold text-amber-900 text-sm">Service de repas</span>
                                </div>
                                {producer.type_repas && (
                                  <p className="text-sm text-amber-800 font-light">
                                    <span className="font-medium">Type :</span>{' '}
                                    {producer.type_repas === 'dejeuner' ? 'Repas du midi' : producer.type_repas === 'diner' ? 'Repas du soir' : 'Repas du midi et du soir'}
                                  </p>
                                )}
                                {producer.jours_service && (
                                  <p className="text-sm text-amber-800 font-light mt-1">
                                    <span className="font-medium">Jours :</span> {producer.jours_service}
                                  </p>
                                )}
                                {producer.commentaire_repas && (
                                  <p className="text-sm text-amber-800 font-light mt-1">{producer.commentaire_repas}</p>
                                )}
                              </div>
                            )}

                            <div className="space-y-3 text-sm">
                              <div className="flex items-start gap-3 text-gray-600">
                                <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#CF9163]" />
                                <span className="font-light">{producer.address}</span>
                              </div>

                              {producer.phone && (
                                <div className="flex items-center gap-3 text-gray-600">
                                  <Phone className="w-5 h-5 flex-shrink-0 text-[#CF9163]" />
                                  <a
                                    href={`tel:${producer.phone}`}
                                    className="hover:text-[#536A58] transition font-light"
                                  >
                                    {producer.phone}
                                  </a>
                                </div>
                              )}

                              {producer.website && (
                                <div className="flex items-center gap-3">
                                  <ExternalLink className="w-5 h-5 flex-shrink-0 text-[#CF9163]" />
                                  <a
                                    href={producer.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#536A58] hover:text-[#CF9163] transition font-medium"
                                  >
                                    Visiter le site web
                                  </a>
                                </div>
                              )}

                              {producer.weekdayText && producer.weekdayText.length > 0 && (
                                <details className="mt-4 p-4 bg-[#F5EDE5] rounded-xl">
                                  <summary className="cursor-pointer font-medium text-[#536A58] flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-[#CF9163]" />
                                    Horaires d'ouverture
                                  </summary>
                                  <ul className="mt-3 space-y-1 text-sm ml-7">
                                    {producer.weekdayText.map((day, i) => (
                                      <li key={i} className="font-light text-gray-700">{day}</li>
                                    ))}
                                  </ul>
                                </details>
                              )}

                              {index > 0 && producer.distanceFromPrevious !== undefined && (
                                <div className="flex items-center gap-3 text-[#536A58] font-medium pt-3 border-t border-[#536A58]/10 mt-3">
                                  <Navigation className="w-5 h-5 text-[#CF9163]" />
                                  <span className="font-light">
                                    {Math.round(producer.distanceFromPrevious * 10) / 10} km depuis l'arrêt précédent
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(producer.address)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-shrink-0 px-5 py-3 bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#CF9163] hover:to-[#9C4614] text-white rounded-xl font-medium transition-all transform hover:scale-105 flex items-center gap-2 shadow-lg"
                        >
                          <MapPin className="w-5 h-5" />
                          Itinéraire
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.producers.length === 0 && (
              <div className="bg-white rounded-3xl shadow-2xl p-16 text-center border border-[#536A58]/10">
                <AlertCircle className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                <p className="text-2xl text-gray-600 font-light mb-4" style={{ fontFamily: 'Quicksand, serif' }}>
                  Aucun producteur disponible
                </p>
                <p className="text-gray-500 font-light">
                  Essayez une autre date ou modifiez vos critères de recherche.
                </p>
              </div>
            )}

            {result.producers.length > 0 && includeRepas && !result.producers.some(p => p.isMealStop) && (
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6 flex items-start gap-4">
                <UtensilsCrossed className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-900">Aucun arrêt repas disponible sur cet itinéraire</p>
                  <p className="text-sm text-amber-700 font-light mt-1">
                    Aucun des membres de cet itinéraire ne propose actuellement de repas sur place. L'itinéraire ci-dessus vous est quand même suggéré sans arrêt repas.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-12 text-center">
              <Link
                to="/producteurs"
                className="inline-flex items-center gap-3 px-8 py-4 bg-white hover:bg-[#F5EDE5] text-[#536A58] border-2 border-[#536A58] rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Users className="w-6 h-6" />
                Voir tous les producteurs
              </Link>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-[#536A58] border-t border-[#4B5A43] mt-24">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center mb-8">
            <p className="text-white/90 text-lg font-light mb-2">
              Découvrez les meilleurs producteurs des Laurentides
            </p>
            <p className="text-[#CF9163] font-medium">
              Bière • Vin • Cidre • Spiritueux • Hydromels
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 py-6 border-t border-white/10">
            <span className="text-white/70 text-sm font-medium">Réalisé grâce au soutien de</span>
            <a href="https://www.laurentides.com/" target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-70">
              <img
                src="/Logo_LaurentidesFR_Noir.png"
                alt="Tourisme Laurentides"
                className="h-8 brightness-0 invert opacity-80"
              />
            </a>
          </div>

          <p className="text-sm text-center text-white/60 mt-6">
            Les horaires affichés sont indicatifs. Contactez les producteurs pour confirmer.
          </p>
        </div>
      </footer>
    </div>
  );
}
