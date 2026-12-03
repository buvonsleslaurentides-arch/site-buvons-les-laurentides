import { useState, useEffect, useRef, useCallback } from 'react';
import { Navigation, MapPin, Search, X, Loader2, ChevronDown, Building2, Info, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useGeolocation } from '../hooks/useGeolocation';

export interface StartingPoint {
  lat: number;
  lng: number;
  address: string;
  label: string;
  mode: 'gps' | 'manual' | 'suggested';
}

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

const CATEGORY_LABELS: Record<string, string> = {
  centre_ville: 'Centre-ville',
  bureau_touristique: 'Bureau touristique',
  stationnement: 'Stationnement',
  attrait: 'Attrait touristique',
};

const CATEGORY_ICONS: Record<string, typeof MapPin> = {
  centre_ville: Building2,
  bureau_touristique: Info,
  stationnement: MapPin,
  attrait: Star,
};

type Mode = 'gps' | 'manual' | 'suggested';

interface Props {
  value: StartingPoint | null;
  onChange: (point: StartingPoint | null) => void;
  error?: string;
}

export function StartingPointPicker({ value, onChange, error }: Props) {
  const [mode, setMode] = useState<Mode>('gps');
  const [manualQuery, setManualQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
  const [suggestedPlaces, setSuggestedPlaces] = useState<SuggestedPlace[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [showSuggestionsDropdown, setShowSuggestionsDropdown] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const geolocation = useGeolocation();

  // Load admin-configured places on mount
  useEffect(() => {
    loadSuggestedPlaces();
  }, []);

  const autoGpsAttempted = useRef(false);

  // Auto-request GPS only once on mount, only if permission is already granted
  useEffect(() => {
    if (!value && mode === 'gps' && !autoGpsAttempted.current) {
      autoGpsAttempted.current = true;
      tryAutoGps();
    }
  }, []);

  const tryAutoGps = async () => {
    if (!navigator.permissions) return;
    try {
      const perm = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      if (perm.state === 'granted') {
        requestGps();
      }
    } catch {
      // ignore
    }
  };

  const loadSuggestedPlaces = async () => {
    setLoadingPlaces(true);
    try {
      const { data } = await supabase
        .from('suggested_starting_points')
        .select('id, name, category, address, latitude, longitude')
        .eq('active', true)
        .order('sort_order');
      setSuggestedPlaces(data || []);
    } catch {
      // non-blocking
    } finally {
      setLoadingPlaces(false);
    }
  };

  const requestGps = async () => {
    const result = await geolocation.getCurrentPosition();
    if (result) {
      onChange({
        lat: result.lat,
        lng: result.lng,
        address: result.city || `${result.lat.toFixed(4)}, ${result.lng.toFixed(4)}`,
        label: result.city || 'Ma position actuelle',
        mode: 'gps',
      });
    }
  };

  const handleModeChange = (m: Mode) => {
    setMode(m);
    setManualQuery('');
    setSuggestions([]);
    setShowSuggestionsDropdown(false);
    if (m === 'gps') {
      onChange(null);
      requestGps();
    } else if (m !== 'suggested') {
      onChange(null);
    }
  };

  const fetchAutocompleteSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) { setSuggestions([]); setShowSuggestionsDropdown(false); return; }
    setIsFetchingSuggestions(true);
    try {
      // Try Laurentides-scoped first, fall back to broader Quebec search
      const laurentidesUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&countrycodes=ca&viewbox=-75.5,45.5,-73.5,47.0&bounded=0&format=json&limit=5&addressdetails=1`;
      const res = await fetch(laurentidesUrl, { headers: { 'Accept-Language': 'fr' } });
      let data: PlaceSuggestion[] = await res.json();

      if (data.length === 0) {
        // Broader fallback: all of Quebec
        const qcUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query + ', Quebec, Canada')}&format=json&limit=5&addressdetails=1`;
        const res2 = await fetch(qcUrl, { headers: { 'Accept-Language': 'fr' } });
        data = await res2.json();
      }

      setSuggestions(data);
      setShowSuggestionsDropdown(data.length > 0);
    } catch {
      setSuggestions([]);
    } finally {
      setIsFetchingSuggestions(false);
    }
  }, []);

  const handleManualInput = (val: string) => {
    setManualQuery(val);
    onChange(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchAutocompleteSuggestions(val), 350);
  };

  const selectSuggestion = (s: PlaceSuggestion) => {
    const shortName = s.address?.city || s.address?.town || s.address?.village || s.address?.municipality || s.display_name.split(',')[0].trim();
    const readableAddress = s.display_name.split(',').slice(0, 3).map(p => p.trim()).join(', ');
    setManualQuery(shortName);
    setSuggestions([]);
    setShowSuggestionsDropdown(false);
    onChange({
      lat: parseFloat(s.lat),
      lng: parseFloat(s.lon),
      address: readableAddress,
      label: shortName,
      mode: 'manual',
    });
  };

  const selectSuggestedPlace = (place: SuggestedPlace) => {
    onChange({
      lat: place.latitude,
      lng: place.longitude,
      address: place.address,
      label: place.name,
      mode: 'suggested',
    });
    setSheetOpen(false);
  };

  const clearValue = () => {
    onChange(null);
    setManualQuery('');
    setSuggestions([]);
  };

  const groupedPlaces = suggestedPlaces.reduce<Record<string, SuggestedPlace[]>>((acc, p) => {
    const cat = p.category || 'attrait';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(p);
    return acc;
  }, {});

  return (
    <div className="space-y-3">
      {/* Mode tabs */}
      <div className="flex gap-1.5 bg-[#F5EDE5] p-1 rounded-xl border border-[#536A58]/10">
        {([
          { id: 'gps', label: 'Ma position', icon: Navigation },
          { id: 'manual', label: 'Adresse', icon: Search },
          { id: 'suggested', label: 'Lieux suggérés', icon: MapPin },
        ] as { id: Mode; label: string; icon: typeof Navigation }[]).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleModeChange(tab.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
              mode === tab.id
                ? 'bg-[#536A58] text-white shadow-sm'
                : 'text-[#536A58] hover:bg-[#536A58]/10'
            }`}
            style={{ minHeight: '40px' }}
          >
            <tab.icon className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="hidden xs:inline sm:inline truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── GPS mode ── */}
      {mode === 'gps' && (
        <div>
          {geolocation.isLoading ? (
            <div className="flex items-center gap-3 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
              <Loader2 className="w-5 h-5 text-blue-500 animate-spin flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-blue-900">Détection en cours…</p>
                <p className="text-xs text-blue-600 font-light">Veuillez autoriser l'accès à votre position</p>
              </div>
            </div>
          ) : value?.mode === 'gps' ? (
            <div className="flex items-center justify-between gap-3 p-4 bg-green-50 border-2 border-green-300 rounded-xl">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex-shrink-0 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <Navigation className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-green-800 uppercase tracking-wide">Position detectee</p>
                  <p className="text-sm font-semibold text-green-900 truncate">{value.label}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearValue}
                className="flex-shrink-0 w-10 h-10 flex items-center justify-center hover:bg-green-100 rounded-lg transition"
                aria-label="Effacer"
              >
                <X className="w-5 h-5 text-green-700" />
              </button>
            </div>
          ) : geolocation.error ? (
            <div className="space-y-3">
              <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-xl">
                <p className="text-sm font-semibold text-amber-900 mb-1">
                  {geolocation.permissionState === 'denied' ? 'Accès à la position refusé' : 'Position indisponible'}
                </p>
                <p className="text-xs text-amber-700 font-light">{geolocation.error}</p>
                {geolocation.permissionState === 'denied' && (
                  <p className="text-xs text-amber-600 mt-2">
                    Vous pouvez utiliser une adresse ou un lieu suggéré comme point de départ.
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                {geolocation.permissionState !== 'denied' && (
                  <button
                    type="button"
                    onClick={requestGps}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#536A58] text-white rounded-xl text-sm font-semibold hover:bg-[#4B5A43] transition"
                    style={{ minHeight: '44px' }}
                  >
                    <Navigation className="w-4 h-4" />
                    Réessayer
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleModeChange('manual')}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border-2 border-[#536A58]/20 text-[#536A58] rounded-xl text-sm font-semibold hover:border-[#CF9163] transition"
                  style={{ minHeight: '44px' }}
                >
                  <Search className="w-4 h-4" />
                  Saisir une adresse
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={requestGps}
              className="w-full flex items-center justify-center gap-3 py-4 bg-[#CF9163] hover:bg-[#9C4614] text-white rounded-xl font-semibold text-sm shadow-md transition-all"
              style={{ minHeight: '56px' }}
            >
              <Navigation className="w-5 h-5" />
              Utiliser ma position actuelle
            </button>
          )}
        </div>
      )}

      {/* ── Manual / autocomplete mode ── */}
      {mode === 'manual' && (
        <div className="relative">
          {value?.mode === 'manual' ? (
            <div className="flex items-center justify-between gap-3 p-4 bg-[#536A58]/5 border-2 border-[#536A58]/30 rounded-xl">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex-shrink-0 w-10 h-10 bg-[#536A58] rounded-full flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-[#CF9163]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#536A58]/60 uppercase tracking-wide">Lieu sélectionné</p>
                  <p className="text-sm font-semibold text-[#536A58] truncate">{value.label}</p>
                  <p className="text-xs text-gray-400 font-light truncate">{value.address}</p>
                </div>
              </div>
              <div className="flex-shrink-0 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => { onChange(null); setManualQuery(value.label); setTimeout(() => inputRef.current?.focus(), 50); }}
                  className="px-3 py-1.5 text-xs font-semibold text-[#536A58] hover:bg-[#536A58]/10 rounded-lg transition"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  onClick={clearValue}
                  className="w-9 h-9 flex items-center justify-center hover:bg-[#536A58]/10 rounded-lg transition"
                  aria-label="Effacer"
                >
                  <X className="w-4 h-4 text-[#536A58]" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#CF9163] pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={manualQuery}
                  onChange={e => handleManualInput(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSuggestionsDropdown(true)}
                  onBlur={() => setTimeout(() => setShowSuggestionsDropdown(false), 150)}
                  placeholder="Ville, adresse, hôtel, parc, attrait…"
                  className="w-full pl-10 pr-10 py-3.5 border-2 border-[#536A58]/20 rounded-xl focus:ring-2 focus:ring-[#CF9163] focus:border-[#536A58] outline-none transition bg-white text-sm"
                  autoComplete="off"
                  style={{ minHeight: '48px' }}
                />
                {isFetchingSuggestions ? (
                  <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#CF9163] animate-spin pointer-events-none" />
                ) : manualQuery ? (
                  <button
                    type="button"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => { setManualQuery(''); setSuggestions([]); setShowSuggestionsDropdown(false); onChange(null); inputRef.current?.focus(); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 transition"
                    aria-label="Effacer la recherche"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
              </div>

              <p className="text-xs text-gray-400 mt-1.5 px-1">
                Tapez au moins 2 caractères pour voir des suggestions.
              </p>

              {/* Autocomplete dropdown */}
              {showSuggestionsDropdown && suggestions.length > 0 && (
                <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-[#536A58]/20 rounded-xl shadow-xl overflow-hidden">
                  {suggestions.map((s, i) => {
                    const shortName = s.address?.city || s.address?.town || s.address?.village || s.address?.municipality || s.display_name.split(',')[0];
                    const subParts = s.display_name.split(',').slice(1, 3).map(p => p.trim()).filter(Boolean);
                    const subText = subParts.join(', ');
                    return (
                      <button
                        key={i}
                        type="button"
                        onMouseDown={e => e.preventDefault()}
                        onClick={() => selectSuggestion(s)}
                        className="w-full flex items-start gap-3 px-4 py-3.5 hover:bg-[#F5EDE5] transition-colors text-left border-b border-gray-100 last:border-0"
                        style={{ minHeight: '56px' }}
                      >
                        <MapPin className="w-4 h-4 text-[#CF9163] flex-shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#536A58]">{shortName}</p>
                          {subText && <p className="text-xs text-gray-400 font-light truncate">{subText}</p>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {manualQuery.length >= 2 && !isFetchingSuggestions && suggestions.length === 0 && !showSuggestionsDropdown && (
                <div className="mt-2 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                  <span className="text-amber-500 text-sm flex-shrink-0">!</span>
                  <p className="text-xs text-amber-700">
                    Aucun résultat trouvé. Essayez un nom de ville, une rue, ou un lieu connu.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── Suggested places mode ── */}
      {mode === 'suggested' && (
        <div>
          {loadingPlaces ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-[#536A58]" />
            </div>
          ) : suggestedPlaces.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">Aucun lieu suggéré configuré.</p>
          ) : (
            <div className="space-y-4">
              {/* Desktop: show all inline */}
              <div className="hidden sm:block space-y-3">
                {Object.entries(groupedPlaces).map(([cat, places]) => {
                  const Icon = CATEGORY_ICONS[cat] || MapPin;
                  return (
                    <div key={cat}>
                      <p className="text-xs font-bold text-[#8A9781] uppercase tracking-widest mb-2 flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5" />
                        {CATEGORY_LABELS[cat] || cat}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {places.map(place => {
                          const isSelected = value?.mode === 'suggested' && value.lat === place.latitude && value.lng === place.longitude;
                          return (
                            <button
                              key={place.id}
                              type="button"
                              onClick={() => selectSuggestedPlace(place)}
                              className={`flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                                isSelected
                                  ? 'bg-[#536A58] border-[#536A58] text-white shadow-md'
                                  : 'bg-white border-[#536A58]/15 text-[#536A58] hover:border-[#CF9163] hover:shadow-sm'
                              }`}
                              style={{ minHeight: '52px' }}
                            >
                              <MapPin className={`w-4 h-4 flex-shrink-0 mt-0.5 ${isSelected ? 'text-[#CF9163]' : 'text-[#CF9163]'}`} />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold leading-tight line-clamp-2">{place.name}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile: compact selected + bottom-sheet trigger */}
              <div className="sm:hidden">
                {value?.mode === 'suggested' ? (
                  <div className="flex items-center justify-between gap-3 p-4 bg-[#536A58]/8 border-2 border-[#536A58]/30 rounded-xl">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex-shrink-0 w-10 h-10 bg-[#536A58] rounded-full flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-[#CF9163]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#536A58]/60 uppercase tracking-wide">Lieu sélectionné</p>
                        <p className="text-sm font-semibold text-[#536A58] truncate">{value.label}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => { clearValue(); setSheetOpen(true); }}
                      className="flex-shrink-0 w-10 h-10 flex items-center justify-center hover:bg-[#536A58]/10 rounded-lg transition"
                    >
                      <ChevronDown className="w-5 h-5 text-[#536A58]" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSheetOpen(true)}
                    className="w-full flex items-center justify-between gap-3 p-4 bg-white border-2 border-[#536A58]/20 rounded-xl hover:border-[#CF9163] transition"
                    style={{ minHeight: '56px' }}
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-[#CF9163]" />
                      <span className="text-sm font-semibold text-[#536A58]">Choisir un lieu</span>
                    </div>
                    <ChevronDown className="w-5 h-5 text-[#536A58]/50" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg border border-red-200">{error}</p>
      )}

      {/* Mobile bottom-sheet for suggested places */}
      {sheetOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setSheetOpen(false)} />
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 bg-gray-300 rounded-full" />
            </div>
            <div className="px-5 pb-2 flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-[#536A58]" style={{ fontFamily: 'Quicksand, serif' }}>
                Lieux suggérés
              </h3>
              <button
                onClick={() => setSheetOpen(false)}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="px-5 pb-8 space-y-5">
              {Object.entries(groupedPlaces).map(([cat, places]) => {
                const Icon = CATEGORY_ICONS[cat] || MapPin;
                return (
                  <div key={cat}>
                    <p className="text-xs font-bold text-[#8A9781] uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" />
                      {CATEGORY_LABELS[cat] || cat}
                    </p>
                    <div className="space-y-2">
                      {places.map(place => {
                        const isSelected = value?.lat === place.latitude && value?.lng === place.longitude;
                        return (
                          <button
                            key={place.id}
                            type="button"
                            onClick={() => selectSuggestedPlace(place)}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                              isSelected
                                ? 'bg-[#536A58] border-[#536A58] text-white'
                                : 'bg-white border-[#536A58]/15 text-[#536A58] hover:border-[#CF9163]'
                            }`}
                            style={{ minHeight: '56px' }}
                          >
                            <MapPin className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-[#CF9163]' : 'text-[#CF9163]'}`} />
                            <div className="min-w-0">
                              <p className="font-semibold text-sm">{place.name}</p>
                              {place.address && (
                                <p className={`text-xs font-light truncate ${isSelected ? 'text-white/70' : 'text-gray-400'}`}>
                                  {place.address}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
