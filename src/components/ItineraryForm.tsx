import { useState, useEffect, useId } from 'react';
import { Calendar, MapPin, Plus, Trash2, Loader2, UtensilsCrossed, Stamp, ChevronDown, Sun, Clock } from 'lucide-react';
import { DaySchedule, DayDuration, PRODUCER_TYPES, DURATION_HOURS } from '../types';
import { StartingPointPicker, StartingPoint } from './StartingPointPicker';
import { useIsMobile } from '../hooks/useBreakpoint';

interface ItineraryFormProps {
  onSubmit: (data: {
    days: DaySchedule[];
    startingPoint: { lat: number; lng: number; address: string };
    producerTypes: string[];
    includeRepas: boolean;
    passeportBuvons: boolean;
  }) => void;
  isLoading: boolean;
}

const DURATION_OPTIONS: { value: DayDuration; label: string; sublabel: string }[] = [
  { value: 'half', label: 'Demi-journée', sublabel: `~${DURATION_HOURS.half}h` },
  { value: 'full', label: 'Journée complète', sublabel: `~${DURATION_HOURS.full}h` },
];

export function ItineraryForm({ onSubmit, isLoading }: ItineraryFormProps) {
  const formId = useId();
  const isMobile = useIsMobile();

  const [days, setDays] = useState<DaySchedule[]>([{ date: '', duration: 'full' }]);
  const [startingPoint, setStartingPoint] = useState<StartingPoint | null>(null);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [includeRepas, setIncludeRepas] = useState(false);
  const [passeportBuvons, setPasseportBuvons] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [optionsOpen, setOptionsOpen] = useState(false);

  useEffect(() => {
    if (startingPoint) {
      setErrors(prev => { const e = { ...prev }; delete e.startingPoint; return e; });
    }
  }, [startingPoint]);

  const addDay = () => setDays(d => [...d, { date: '', duration: 'full' }]);
  const removeDay = (i: number) => setDays(d => d.filter((_, idx) => idx !== i));
  const updateDate = (i: number, v: string) => setDays(d => d.map((day, idx) => idx === i ? { ...day, date: v } : day));
  const updateDuration = (i: number, v: DayDuration) => setDays(d => d.map((day, idx) => idx === i ? { ...day, duration: v } : day));
  const toggleType = (t: string) => setSelectedTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const isFormValid = () => startingPoint !== null && days.every(d => d.date);

  const validateForm = (): boolean => {
    const errs: Record<string, string> = {};
    if (!startingPoint) errs.startingPoint = 'Veuillez sélectionner un point de départ';
    if (days.some(d => !d.date)) errs.days = 'Veuillez sélectionner une date pour chaque jour';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !startingPoint) return;
    onSubmit({
      days,
      startingPoint: { lat: startingPoint.lat, lng: startingPoint.lng, address: startingPoint.address },
      producerTypes: selectedTypes,
      includeRepas,
      passeportBuvons,
    });
  };

  const activeOptionsCount = (includeRepas ? 1 : 0) + (passeportBuvons ? 1 : 0);

  const formContent = (
    <div className="space-y-7">

      {/* ── Point de départ ── */}
      <section>
        <label className="flex items-center gap-2 text-xs font-bold text-[#536A58] mb-3 uppercase tracking-widest">
          <MapPin className="w-4 h-4 text-[#CF9163]" />
          Point de départ
          <span className="text-red-500 ml-0.5">*</span>
        </label>
        <StartingPointPicker value={startingPoint} onChange={setStartingPoint} error={errors.startingPoint} />
      </section>

      {/* ── Dates & durée ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <label className="flex items-center gap-2 text-xs font-bold text-[#536A58] uppercase tracking-widest">
            <Calendar className="w-4 h-4 text-[#CF9163]" />
            Dates de visite
          </label>
          <button
            type="button"
            onClick={addDay}
            className="flex items-center gap-1.5 text-xs text-[#536A58] hover:text-[#CF9163] font-semibold transition-colors py-2 px-2"
          >
            <Plus className="w-4 h-4" />
            Ajouter un jour
          </button>
        </div>

        <div className="space-y-3">
          {days.map((day, index) => (
            <div key={index} className="bg-[#F5EDE5] rounded-xl p-3 border border-[#536A58]/10 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={day.date}
                  onChange={e => updateDate(index, e.target.value)}
                  className="flex-1 min-w-0 px-3 py-3 border-2 border-[#536A58]/20 rounded-lg focus:ring-2 focus:ring-[#CF9163] focus:border-[#536A58] outline-none transition bg-white text-sm"
                  required
                />
                {days.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDay(index)}
                    className="flex-shrink-0 w-11 h-11 flex items-center justify-center text-red-500 hover:bg-red-50 rounded-lg transition"
                    aria-label="Supprimer ce jour"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DURATION_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateDuration(index, opt.value)}
                    className={`flex items-center gap-2.5 px-3 py-3 rounded-xl border-2 font-medium transition-all text-left ${
                      day.duration === opt.value
                        ? 'bg-[#536A58] border-[#536A58] text-white shadow-md'
                        : 'bg-white border-[#536A58]/20 text-[#536A58] hover:border-[#CF9163]'
                    }`}
                    style={{ minHeight: '56px' }}
                  >
                    {opt.value === 'half'
                      ? <Sun className="w-4 h-4 flex-shrink-0 text-[#CF9163]" />
                      : <Clock className="w-4 h-4 flex-shrink-0 text-[#CF9163]" />}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-tight truncate">{opt.label}</p>
                      <p className={`text-xs font-light leading-tight ${day.duration === opt.value ? 'text-white/70' : 'text-gray-400'}`}>
                        {opt.sublabel}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {errors.days && <p className="text-xs text-red-600 mt-1.5">{errors.days}</p>}
      </section>

      {/* ── Types de producteurs ── */}
      <section>
        <label className="text-xs font-bold text-[#536A58] mb-1 block uppercase tracking-widest">
          Expériences recherchées
          {selectedTypes.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-[#536A58] text-white rounded-full text-xs font-bold">
              {selectedTypes.length}
            </span>
          )}
        </label>
        <p className="text-xs text-gray-400 font-light mb-3">
          Laissez vide pour inclure tous les producteurs.
        </p>
        {/* Mobile: horizontal scroll. Desktop: wrap grid */}
        {isMobile ? (
          <div className="overflow-x-auto no-scrollbar -mx-5 px-5">
            <div className="flex gap-2 pb-1" style={{ minWidth: 'max-content' }}>
              {PRODUCER_TYPES.map(type => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => toggleType(type.value)}
                  className={`flex-shrink-0 px-4 py-2.5 rounded-full border-2 font-medium transition-all text-sm whitespace-nowrap ${
                    selectedTypes.includes(type.value)
                      ? 'bg-[#536A58] border-[#536A58] text-white shadow-md'
                      : 'bg-white border-[#536A58]/25 text-[#536A58] hover:border-[#CF9163]'
                  }`}
                  style={{ minHeight: '44px' }}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {PRODUCER_TYPES.map(type => (
              <button
                key={type.value}
                type="button"
                onClick={() => toggleType(type.value)}
                className={`px-4 py-2.5 rounded-full border-2 font-medium transition-all text-sm ${
                  selectedTypes.includes(type.value)
                    ? 'bg-[#536A58] border-[#536A58] text-white shadow-md'
                    : 'bg-white border-[#536A58]/25 text-[#536A58] hover:border-[#CF9163]'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* ── Options supplémentaires ──
          Mobile: collapsible accordion. Desktop: always visible. */}
      <section>
        {isMobile ? (
          <>
            <button
              type="button"
              onClick={() => setOptionsOpen(o => !o)}
              className="w-full flex items-center justify-between gap-3 py-3 px-4 bg-[#F5EDE5] rounded-xl border border-[#536A58]/15 hover:border-[#CF9163] transition-colors"
              style={{ minHeight: '44px' }}
            >
              <span className="text-xs font-bold text-[#536A58] uppercase tracking-widest">
                Options supplémentaires
                {activeOptionsCount > 0 && (
                  <span className="ml-2 px-2 py-0.5 bg-[#536A58] text-white rounded-full text-xs font-bold">
                    {activeOptionsCount}
                  </span>
                )}
              </span>
              <ChevronDown className={`w-5 h-5 text-[#536A58] transition-transform flex-shrink-0 ${optionsOpen ? 'rotate-180' : ''}`} />
            </button>
            {optionsOpen && <OptionButtons includeRepas={includeRepas} setIncludeRepas={setIncludeRepas} passeportBuvons={passeportBuvons} setPasseportBuvons={setPasseportBuvons} />}
            {activeOptionsCount > 0 && !optionsOpen && (
              <div className="flex flex-wrap gap-2 mt-3">
                {includeRepas && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-semibold border border-amber-200">
                    <UtensilsCrossed className="w-3 h-3" />Repas sur place
                  </span>
                )}
                {passeportBuvons && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#6B9299]/15 text-[#6B9299] rounded-full text-xs font-semibold border border-[#6B9299]/30">
                    <Stamp className="w-3 h-3" />Passeport Buvons
                  </span>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <p className="text-xs font-bold text-[#536A58] mb-3 uppercase tracking-widest">Options supplémentaires</p>
            <OptionButtons includeRepas={includeRepas} setIncludeRepas={setIncludeRepas} passeportBuvons={passeportBuvons} setPasseportBuvons={setPasseportBuvons} />
          </>
        )}
      </section>
    </div>
  );

  return (
    <form id={formId} onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl border border-[#536A58]/10 overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-8 pb-6 lg:px-8 lg:pt-10 text-center">
        <h2 className="text-2xl lg:text-4xl font-bold text-[#536A58] mb-2" style={{ fontFamily: 'Quicksand, serif' }}>
          Trinquons à notre région
        </h2>
        <p className="text-gray-500 font-light text-sm lg:text-base">
          Personnalisez votre parcours gourmand à travers les Laurentides
        </p>
      </div>

      <div className="px-5 pb-4 lg:px-8">{formContent}</div>

      {/* Desktop submit — inside card */}
      {!isMobile && (
        <div className="px-8 pb-8 pt-4">
          <button
            type="submit"
            disabled={isLoading || !isFormValid()}
            className="w-full bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#4B5A43] hover:to-[#3C3C3C] disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-4 rounded-xl transition-all hover:shadow-xl disabled:cursor-not-allowed flex items-center justify-center gap-3 text-base"
          >
            {isLoading ? (
              <><Loader2 className="w-5 h-5 animate-spin" />Création de votre parcours...</>
            ) : (
              'Créer mon itinéraire sur mesure'
            )}
          </button>
        </div>
      )}

      {/* Mobile submit — sticky bottom */}
      {isMobile && (
        <>
          <div className="h-24" />
          <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pt-3 pb-5 bg-gradient-to-t from-white via-white/96 to-transparent">
            <button
              type="submit"
              form={formId}
              disabled={isLoading || !isFormValid()}
              className="w-full bg-gradient-to-r from-[#536A58] to-[#4B5A43] disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold rounded-2xl transition-all disabled:cursor-not-allowed flex items-center justify-center gap-3 text-base shadow-2xl"
              style={{ minHeight: '56px' }}
            >
              {isLoading ? (
                <><Loader2 className="w-5 h-5 animate-spin" />Création en cours...</>
              ) : !isFormValid() ? (
                'Complétez le formulaire'
              ) : (
                'Créer mon itinéraire'
              )}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

// ── Shared option toggle buttons ──────────────────────────────────────────────
function OptionButtons({
  includeRepas, setIncludeRepas, passeportBuvons, setPasseportBuvons
}: {
  includeRepas: boolean;
  setIncludeRepas: (v: boolean) => void;
  passeportBuvons: boolean;
  setPasseportBuvons: (v: boolean) => void;
}) {
  return (
    <div className="mt-3 space-y-3">
      <button
        type="button"
        onClick={() => setIncludeRepas(!includeRepas)}
        className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 font-medium transition-all text-left ${
          includeRepas ? 'bg-amber-50 border-amber-400 text-amber-900' : 'bg-white border-[#536A58]/20 text-[#536A58] hover:border-[#CF9163]'
        }`}
        style={{ minHeight: '64px' }}
      >
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all ${includeRepas ? 'bg-amber-500' : 'bg-[#536A58]/10'}`}>
          <UtensilsCrossed className={`w-5 h-5 ${includeRepas ? 'text-white' : 'text-[#536A58]'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">{includeRepas ? 'Repas sur place inclus' : 'Ajouter un arrêt repas'}</p>
          <p className={`text-xs font-light mt-0.5 ${includeRepas ? 'text-amber-700' : 'text-gray-400'}`}>
            {includeRepas ? "L'itinéraire inclura un producteur proposant des repas" : 'Inclure un producteur qui sert des repas sur place'}
          </p>
        </div>
        <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${includeRepas ? 'bg-amber-500 border-amber-500' : 'border-gray-300'}`}>
          {includeRepas && <div className="w-2 h-2 bg-white rounded-full" />}
        </div>
      </button>

      <button
        type="button"
        onClick={() => setPasseportBuvons(!passeportBuvons)}
        className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 font-medium transition-all text-left ${
          passeportBuvons ? 'bg-[#6B9299]/10 border-[#6B9299] text-[#6B9299]' : 'bg-white border-[#536A58]/20 text-[#536A58] hover:border-[#CF9163]'
        }`}
        style={{ minHeight: '64px' }}
      >
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all ${passeportBuvons ? 'bg-[#6B9299]' : 'bg-[#536A58]/10'}`}>
          <Stamp className={`w-5 h-5 ${passeportBuvons ? 'text-white' : 'text-[#536A58]'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">{passeportBuvons ? 'Passeport Buvons activé' : 'Passeport Buvons les Laurentides'}</p>
          <p className={`text-xs font-light mt-0.5 ${passeportBuvons ? 'text-[#5A7F85]' : 'text-gray-400'}`}>
            {passeportBuvons ? "L'itinéraire priorisera les producteurs participants" : 'Filtrer les producteurs participants au passeport'}{' '}
            <a href="https://buvonsleslaurentides.com/passeport" target="_blank" rel="noopener noreferrer" className="underline text-[#6B9299] font-medium" onClick={e => e.stopPropagation()}>Détails</a>
          </p>
        </div>
        <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${passeportBuvons ? 'bg-[#6B9299] border-[#6B9299]' : 'border-gray-300'}`}>
          {passeportBuvons && <div className="w-2 h-2 bg-white rounded-full" />}
        </div>
      </button>
    </div>
  );
}
