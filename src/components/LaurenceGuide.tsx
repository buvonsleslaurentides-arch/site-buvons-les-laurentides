import { useState, useEffect, useCallback } from 'react';
import { MapPin, Navigation, Search, Loader2, X, ChevronLeft, Calendar, Zap, CalendarDays } from 'lucide-react';
import { DaySchedule } from '../types';
import { StartingPoint } from './StartingPointPicker';
import { useGeolocation } from '../hooks/useGeolocation';
import { supabase } from '../lib/supabase';

interface LaurenceGuideProps {
  onSubmit: (data: {
    days: DaySchedule[];
    startingPoint: { lat: number; lng: number; address: string };
    producerTypes: string[];
    includeRepas: boolean;
    passeportBuvons: boolean;
  }) => void;
  isLoading: boolean;
  disabled?: boolean;
}

type Step = 1 | 2 | 3 | 4 | 5 | 6;

const TOTAL_STEPS = 6;

type TimingMode = 'now' | 'scheduled';

const TYPE_OPTIONS = [
  { value: 'microbrasserie', label: 'Microbrasseries', emoji: '🍺' },
  { value: 'vignoble', label: 'Vignobles', emoji: '🍷' },
  { value: 'distillerie', label: 'Distilleries', emoji: '🥃' },
  { value: 'cidrerie', label: 'Cidreries', emoji: '🍎' },
  { value: 'surprise', label: 'Surprend-moi', emoji: '🎲' },
];

const DURATION_OPTIONS = [
  { value: 'short', label: '2–3 heures', hours: 3, emoji: '⏱️' },
  { value: 'half', label: 'Demi-journée', hours: 5, emoji: '🌤️' },
  { value: 'full', label: 'Journée complète', hours: 8, emoji: '☀️' },
];

const PREFERENCE_OPTIONS = [
  { id: 'repas', label: 'Endroits où on peut manger', emoji: '🍽️' },
  { id: 'passport', label: 'Producteurs participants au Passeport Buvons les Laurentides', emoji: '🎫' },
  { id: 'lessroad', label: "Moins de route, plus d'arrêts", emoji: '📍' },
];

interface SuggestedPlace {
  id: string;
  name: string;
  category: string;
  address: string;
  latitude: number;
  longitude: number;
}

interface PlaceSuggestion {
  display_name: string;
  lat: string;
  lon: string;
  address?: { city?: string; town?: string; village?: string; municipality?: string };
}

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

export function LaurenceGuide({ onSubmit, isLoading, disabled }: LaurenceGuideProps) {
  const [step, setStep] = useState<Step>(1);
  const [showIntro, setShowIntro] = useState(true);
  const [animating, setAnimating] = useState(false);

  // Step 1: timing
  const [timingMode, setTimingMode] = useState<TimingMode | null>(null);
  const [scheduledDate, setScheduledDate] = useState('');

  // Step 2: types
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  // Step 3: duration
  const [duration, setDuration] = useState<string | null>(null);

  // Step 4: starting point
  const [startingPoint, setStartingPoint] = useState<StartingPoint | null>(null);
  const [locationMode, setLocationMode] = useState<'gps' | 'search' | 'suggested' | null>(null);
  const [manualQuery, setManualQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PlaceSuggestion[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [suggestedPlaces, setSuggestedPlaces] = useState<SuggestedPlace[]>([]);
  const geolocation = useGeolocation();

  // Step 5: preferences
  const [preferences, setPreferences] = useState<string[]>([]);

  useEffect(() => {
    loadSuggestedPlaces();
  }, []);

  const loadSuggestedPlaces = async () => {
    const { data } = await supabase
      .from('suggested_starting_points')
      .select('id, name, category, address, latitude, longitude')
      .eq('active', true)
      .order('sort_order');
    setSuggestedPlaces(data || []);
  };

  const goTo = (nextStep: Step) => {
    setAnimating(true);
    setTimeout(() => {
      setStep(nextStep);
      setAnimating(false);
    }, 250);
  };

  const handleBack = () => {
    if (step > 1) goTo((step - 1) as Step);
  };

  const toggleType = (value: string) => {
    if (value === 'surprise') {
      setSelectedTypes(['surprise']);
    } else {
      setSelectedTypes(prev => {
        const without = prev.filter(t => t !== 'surprise');
        return without.includes(value)
          ? without.filter(t => t !== value)
          : [...without, value];
      });
    }
  };

  const handleGps = async () => {
    setLocationMode('gps');
    const result = await geolocation.getCurrentPosition();
    if (result) {
      setStartingPoint({
        lat: result.lat,
        lng: result.lng,
        address: result.city || `${result.lat.toFixed(4)}, ${result.lng.toFixed(4)}`,
        label: result.city || 'Ma position actuelle',
        mode: 'gps',
      });
    }
  };

  const fetchSearch = useCallback(async (query: string) => {
    if (query.length < 2) { setSearchResults([]); return; }
    setIsFetching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&countrycodes=ca&viewbox=-75.5,45.5,-73.5,47.0&bounded=0&format=json&limit=5&addressdetails=1`;
      const res = await fetch(url, { headers: { 'Accept-Language': 'fr' } });
      const data: PlaceSuggestion[] = await res.json();
      setSearchResults(data);
    } catch {
      setSearchResults([]);
    } finally {
      setIsFetching(false);
    }
  }, []);

  const handleSearchInput = (val: string) => {
    setManualQuery(val);
    setStartingPoint(null);
    fetchSearch(val);
  };

  const selectSearchResult = (s: PlaceSuggestion) => {
    const shortName = s.address?.city || s.address?.town || s.address?.village || s.address?.municipality || s.display_name.split(',')[0].trim();
    const readableAddress = s.display_name.split(',').slice(0, 3).map(p => p.trim()).join(', ');
    setStartingPoint({
      lat: parseFloat(s.lat),
      lng: parseFloat(s.lon),
      address: readableAddress,
      label: shortName,
      mode: 'manual',
    });
    setSearchResults([]);
    setManualQuery(shortName);
  };

  const selectSuggestedPlace = (place: SuggestedPlace) => {
    setStartingPoint({
      lat: place.latitude,
      lng: place.longitude,
      address: place.address,
      label: place.name,
      mode: 'suggested',
    });
    setLocationMode('suggested');
  };

  const togglePreference = (id: string) => {
    setPreferences(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const handleConfirm = () => {
    if (!startingPoint || !duration) return;

    const durationMap: Record<string, 'half' | 'full'> = {
      short: 'half',
      half: 'half',
      full: 'full',
    };

    const producerTypes = selectedTypes.includes('surprise')
      ? []
      : selectedTypes;

    const date = timingMode === 'now' ? getTodayDate() : scheduledDate;

    onSubmit({
      days: [{ date, duration: durationMap[duration] || 'full' }],
      startingPoint: { lat: startingPoint.lat, lng: startingPoint.lng, address: startingPoint.address },
      producerTypes,
      includeRepas: preferences.includes('repas'),
      passeportBuvons: preferences.includes('passport'),
    });
  };

  const canAdvance = (): boolean => {
    switch (step) {
      case 1: return timingMode === 'now' || (timingMode === 'scheduled' && scheduledDate !== '');
      case 2: return selectedTypes.length > 0;
      case 3: return duration !== null;
      case 4: return startingPoint !== null;
      case 5: return true;
      case 6: return true;
      default: return false;
    }
  };

  const handleNext = () => {
    if (step === 5) {
      goTo(6);
    } else if (step < TOTAL_STEPS) {
      goTo((step + 1) as Step);
    }
  };

  const getTimingSummary = (): string => {
    if (timingMode === 'now') return "Aujourd'hui";
    if (scheduledDate) {
      const [year, month, day] = scheduledDate.split('-').map(Number);
      const d = new Date(year, month - 1, day);
      return d.toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' });
    }
    return '';
  };

  const ProgressBar = () => (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all duration-500 ease-out ${
            i + 1 <= step ? 'bg-[#CF9163] w-10' : 'bg-[#536A58]/15 w-5'
          }`}
        />
      ))}
      <span className="ml-3 text-sm text-[#8A9781] font-medium tabular-nums">
        {step}/{TOTAL_STEPS}
      </span>
    </div>
  );

  if (showIntro) {
    return (
      <div className="bg-white rounded-3xl shadow-2xl border border-[#536A58]/8 overflow-hidden fade-in">
        <div className="px-8 py-20 text-center">
          <img
            src="/SCEAU_SLOGAN_FEUILLEAUTOMNE_2x.png"
            alt="Buvons les Laurentides"
            className="w-32 h-32 mx-auto mb-8 object-contain drop-shadow-lg"
          />
          <p className="text-xl lg:text-2xl text-[#536A58] font-semibold leading-relaxed max-w-md mx-auto mb-10">
            Moi, c'est Laurence, ta guide pour partir à la rencontre des artisans membres de Buvons les Laurentides.
          </p>
          <button
            type="button"
            onClick={() => setShowIntro(false)}
            className="px-10 py-4 bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#4B5A43] hover:to-[#3C3C3C] text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 btn-primary"
          >
            Commencer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-[#536A58]/8 overflow-hidden">
      <div className="px-6 pt-8 pb-3 lg:px-10 lg:pt-10">
        <ProgressBar />
      </div>

      <div className={`px-6 pb-8 lg:px-10 lg:pb-10 transition-all duration-250 ${animating ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
        {/* Step 1: Timing */}
        {step === 1 && (
          <div className="space-y-7">
            <Question text="C'est pour maintenant ou on planifie ça ?" />
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => { setTimingMode('now'); setScheduledDate(''); }}
                className={`w-full flex items-center gap-5 px-6 py-6 rounded-2xl border-2 font-medium transition-all duration-200 text-left ${
                  timingMode === 'now'
                    ? 'bg-[#536A58] border-[#536A58] text-white shadow-lg scale-[1.01]'
                    : 'bg-white border-[#536A58]/12 text-[#536A58] hover:border-[#CF9163] hover:shadow-md hover:scale-[1.005]'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${timingMode === 'now' ? 'bg-white/20' : 'bg-[#CF9163]/10'}`}>
                  <Zap className={`w-6 h-6 ${timingMode === 'now' ? 'text-[#CF9163]' : 'text-[#CF9163]'}`} />
                </div>
                <div>
                  <span className="text-base font-bold block">Maintenant</span>
                  <span className={`text-sm ${timingMode === 'now' ? 'text-white/70' : 'text-gray-400'}`}>
                    On part tout de suite
                  </span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setTimingMode('scheduled')}
                className={`w-full flex items-center gap-5 px-6 py-6 rounded-2xl border-2 font-medium transition-all duration-200 text-left ${
                  timingMode === 'scheduled'
                    ? 'bg-[#536A58] border-[#536A58] text-white shadow-lg scale-[1.01]'
                    : 'bg-white border-[#536A58]/12 text-[#536A58] hover:border-[#CF9163] hover:shadow-md hover:scale-[1.005]'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${timingMode === 'scheduled' ? 'bg-white/20' : 'bg-[#CF9163]/10'}`}>
                  <CalendarDays className={`w-6 h-6 ${timingMode === 'scheduled' ? 'text-[#CF9163]' : 'text-[#CF9163]'}`} />
                </div>
                <div>
                  <span className="text-base font-bold block">À une date précise</span>
                  <span className={`text-sm ${timingMode === 'scheduled' ? 'text-white/70' : 'text-gray-400'}`}>
                    Je planifie ma sortie
                  </span>
                </div>
              </button>
            </div>

            {timingMode === 'scheduled' && (
              <div className="space-y-3 pt-2 slide-up">
                <label className="flex items-center gap-2 text-sm font-semibold text-[#536A58]">
                  <Calendar className="w-4 h-4 text-[#CF9163]" />
                  Quelle date ?
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={e => setScheduledDate(e.target.value)}
                  min={getTodayDate()}
                  className="w-full px-5 py-4 border-2 border-[#536A58]/15 rounded-2xl focus:ring-2 focus:ring-[#CF9163]/40 focus:border-[#CF9163] outline-none transition bg-white text-base font-medium text-[#536A58]"
                />
              </div>
            )}
          </div>
        )}

        {/* Step 2: Types */}
        {step === 2 && (
          <div className="space-y-7">
            <Question text="Quelles expériences tu cherches ?" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TYPE_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleType(opt.value)}
                  className={`flex items-center gap-4 px-5 py-5 rounded-2xl border-2 font-medium transition-all duration-200 text-left ${
                    selectedTypes.includes(opt.value)
                      ? 'bg-[#536A58] border-[#536A58] text-white shadow-lg scale-[1.02]'
                      : 'bg-white border-[#536A58]/12 text-[#536A58] hover:border-[#CF9163] hover:shadow-md hover:scale-[1.01]'
                  }`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <span className="text-base font-bold">{opt.label}</span>
                </button>
              ))}
            </div>
            <p className="text-sm text-[#8A9781] font-medium">Tu peux en choisir plusieurs.</p>
          </div>
        )}

        {/* Step 3: Duration */}
        {step === 3 && (
          <div className="space-y-7">
            <Question text="Tu prévois combien de temps ?" />
            <div className="space-y-3">
              {DURATION_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDuration(opt.value)}
                  className={`w-full flex items-center gap-4 px-6 py-5 rounded-2xl border-2 font-medium transition-all duration-200 ${
                    duration === opt.value
                      ? 'bg-[#536A58] border-[#536A58] text-white shadow-lg scale-[1.01]'
                      : 'bg-white border-[#536A58]/12 text-[#536A58] hover:border-[#CF9163] hover:shadow-md hover:scale-[1.005]'
                  }`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <div className="flex-1 flex items-center justify-between">
                    <span className="text-base font-bold">{opt.label}</span>
                    <span className={`text-sm font-medium ${duration === opt.value ? 'text-white/60' : 'text-gray-400'}`}>
                      ~{opt.hours}h
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Starting point */}
        {step === 4 && (
          <div className="space-y-7">
            <Question text="Tu pars d'où ?" />

            {!startingPoint ? (
              <div className="space-y-3">
                {!locationMode && (
                  <>
                    <button
                      type="button"
                      onClick={handleGps}
                      className="w-full flex items-center gap-4 px-6 py-5 rounded-2xl border-2 border-[#536A58]/12 text-[#536A58] hover:border-[#CF9163] hover:shadow-md transition-all duration-200 font-medium hover:scale-[1.005]"
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#CF9163]/10 flex items-center justify-center flex-shrink-0">
                        <Navigation className="w-5 h-5 text-[#CF9163]" />
                      </div>
                      <span className="text-base font-bold">Utiliser ma position actuelle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocationMode('search')}
                      className="w-full flex items-center gap-4 px-6 py-5 rounded-2xl border-2 border-[#536A58]/12 text-[#536A58] hover:border-[#CF9163] hover:shadow-md transition-all duration-200 font-medium hover:scale-[1.005]"
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#CF9163]/10 flex items-center justify-center flex-shrink-0">
                        <Search className="w-5 h-5 text-[#CF9163]" />
                      </div>
                      <span className="text-base font-bold">Entrer une ville ou un code postal</span>
                    </button>
                    {suggestedPlaces.length > 0 && (
                      <div className="pt-4">
                        <p className="text-xs font-bold text-[#8A9781] uppercase tracking-widest mb-3">
                          Lieux suggérés
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {suggestedPlaces.slice(0, 6).map(place => (
                            <button
                              key={place.id}
                              type="button"
                              onClick={() => selectSuggestedPlace(place)}
                              className="flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 border-[#536A58]/10 text-[#536A58] hover:border-[#CF9163] hover:shadow-sm transition-all duration-200 text-left"
                            >
                              <MapPin className="w-4 h-4 text-[#CF9163] flex-shrink-0" />
                              <span className="text-sm font-semibold truncate">{place.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {locationMode === 'gps' && geolocation.isLoading && (
                  <div className="flex items-center gap-3 px-6 py-5 bg-blue-50 border-2 border-blue-200 rounded-2xl">
                    <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                    <span className="text-base text-blue-800 font-semibold">Détection en cours...</span>
                  </div>
                )}

                {locationMode === 'gps' && geolocation.error && (
                  <div className="space-y-3">
                    <div className="px-6 py-5 bg-amber-50 border-2 border-amber-200 rounded-2xl">
                      <p className="text-sm text-amber-800 font-medium">{geolocation.error}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLocationMode('search')}
                      className="w-full flex items-center gap-4 px-6 py-5 rounded-2xl border-2 border-[#536A58]/12 text-[#536A58] hover:border-[#CF9163] transition-all font-medium"
                    >
                      <Search className="w-5 h-5 text-[#CF9163]" />
                      <span className="text-base font-bold">Entrer une adresse manuellement</span>
                    </button>
                  </div>
                )}

                {locationMode === 'search' && (
                  <div className="relative space-y-2">
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#CF9163] pointer-events-none" />
                      <input
                        type="text"
                        value={manualQuery}
                        onChange={e => handleSearchInput(e.target.value)}
                        placeholder="Ville, adresse, code postal..."
                        className="w-full pl-12 pr-12 py-4.5 border-2 border-[#536A58]/15 rounded-2xl focus:ring-2 focus:ring-[#CF9163]/40 focus:border-[#CF9163] outline-none transition bg-white text-base font-medium"
                        autoFocus
                      />
                      {isFetching && (
                        <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#CF9163] animate-spin" />
                      )}
                      {manualQuery && !isFetching && (
                        <button
                          type="button"
                          onClick={() => { setManualQuery(''); setSearchResults([]); }}
                          className="absolute right-4 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    {searchResults.length > 0 && (
                      <div className="bg-white border-2 border-[#536A58]/12 rounded-2xl shadow-xl overflow-hidden">
                        {searchResults.map((s, i) => {
                          const shortName = s.address?.city || s.address?.town || s.address?.village || s.address?.municipality || s.display_name.split(',')[0];
                          return (
                            <button
                              key={i}
                              type="button"
                              onClick={() => selectSearchResult(s)}
                              className="w-full flex items-start gap-3 px-5 py-4 hover:bg-[#F5EDE5] transition-colors text-left border-b border-gray-100 last:border-0"
                            >
                              <MapPin className="w-4 h-4 text-[#CF9163] flex-shrink-0 mt-0.5" />
                              <span className="text-sm font-semibold text-[#536A58]">{shortName}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 p-5 bg-emerald-50 border-2 border-emerald-200 rounded-2xl">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="flex-shrink-0 w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center shadow-md">
                    <Navigation className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">Point de départ</p>
                    <p className="text-base font-bold text-emerald-900 truncate">{startingPoint.label}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setStartingPoint(null); setLocationMode(null); setManualQuery(''); setSearchResults([]); }}
                  className="flex-shrink-0 px-4 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-100 rounded-xl transition"
                >
                  Changer
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 5: Preferences */}
        {step === 5 && (
          <div className="space-y-7">
            <Question text="On ajuste un peu la tournée ?" />
            <div className="space-y-3">
              {PREFERENCE_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => togglePreference(opt.id)}
                  className={`w-full flex items-center gap-4 px-6 py-5 rounded-2xl border-2 font-medium transition-all duration-200 text-left ${
                    preferences.includes(opt.id)
                      ? 'bg-[#536A58] border-[#536A58] text-white shadow-lg scale-[1.01]'
                      : 'bg-white border-[#536A58]/12 text-[#536A58] hover:border-[#CF9163] hover:shadow-md hover:scale-[1.005]'
                  }`}
                >
                  <span className="text-xl flex-shrink-0">{opt.emoji}</span>
                  <span className="text-sm font-bold leading-snug">{opt.label}</span>
                  <div className={`ml-auto flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                    preferences.includes(opt.id) ? 'bg-white border-white' : 'border-[#536A58]/25'
                  }`}>
                    {preferences.includes(opt.id) && (
                      <svg className="w-3.5 h-3.5 text-[#536A58]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
            <p className="text-sm text-[#8A9781] font-medium">Optionnel — tu peux passer cette étape.</p>
          </div>
        )}

        {/* Step 6: Confirmation */}
        {step === 6 && (
          <div className="space-y-8 text-center py-4">
            <Question text="Parfait, je te prépare ça. Prêt·e ?" centered />
            <div className="bg-gradient-to-br from-[#F5EDE5] to-[#F5EDE5]/60 rounded-2xl p-6 text-left space-y-3 max-w-sm mx-auto border border-[#CF9163]/15">
              <SummaryLine label="Quand" value={getTimingSummary()} />
              <SummaryLine label="Expériences" value={selectedTypes.includes('surprise') ? 'Surprise' : selectedTypes.map(t => TYPE_OPTIONS.find(o => o.value === t)?.label || t).join(', ')} />
              <SummaryLine label="Durée" value={DURATION_OPTIONS.find(d => d.value === duration)?.label || ''} />
              <SummaryLine label="Départ" value={startingPoint?.label || ''} />
              {preferences.length > 0 && (
                <SummaryLine label="Préférences" value={preferences.map(p => PREFERENCE_OPTIONS.find(o => o.id === p)?.label || p).join(', ')} />
              )}
            </div>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isLoading || disabled}
              className="w-full max-w-sm mx-auto bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#4B5A43] hover:to-[#3C3C3C] disabled:from-gray-300 disabled:to-gray-400 text-white font-bold py-5 rounded-2xl transition-all duration-300 hover:shadow-2xl disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg btn-primary"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-base">Je te prépare une tournée aux petits oignons... 🍻</span>
                </>
              ) : (
                'Créer ma tournée'
              )}
            </button>
          </div>
        )}
      </div>

      {/* Navigation buttons */}
      {step < 6 && (
        <div className="px-6 pb-8 lg:px-10 lg:pb-10 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#536A58] hover:bg-[#F5EDE5] rounded-xl transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
              Retour
            </button>
          ) : (
            <div />
          )}
          <button
            type="button"
            onClick={handleNext}
            disabled={!canAdvance()}
            className="px-8 py-3.5 bg-[#CF9163] hover:bg-[#9C4614] disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold text-base rounded-2xl transition-all duration-200 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-[1.02] disabled:shadow-none disabled:scale-100"
          >
            {step === 5 ? 'Terminer' : 'Continuer'}
          </button>
        </div>
      )}
    </div>
  );
}

function Question({ text, centered }: { text: string; centered?: boolean }) {
  return (
    <h3 className={`text-2xl lg:text-3xl font-extrabold text-[#536A58] leading-tight ${centered ? 'text-center' : ''}`}>
      {text}
    </h3>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-xs font-bold text-[#CF9163] uppercase tracking-wide min-w-[90px] pt-0.5">{label}</span>
      <span className="text-sm text-[#536A58] font-semibold">{value}</span>
    </div>
  );
}
