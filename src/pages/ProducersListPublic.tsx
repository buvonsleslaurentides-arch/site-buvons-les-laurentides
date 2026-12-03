import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wine, ArrowLeft, MapPin, ExternalLink, UtensilsCrossed, Ticket, SlidersHorizontal, X, LayoutList, Map, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producer } from '../types';
import { ProducerLogo } from '../components/ProducerLogo';
import { ProducersMap } from '../components/ProducersMap';
import { SiteHeader } from '../components/SiteHeader';

const PRODUCER_TYPE_LABELS: Record<string, string> = {
  microbrasserie: 'Microbrasserie',
  vignoble: 'Vignoble',
  cidrerie: 'Cidrerie',
  distillerie: 'Distillerie',
  alcool_miel: 'Alcool de miel',
  autre: 'Autre',
};

const ALL_TYPES = Object.keys(PRODUCER_TYPE_LABELS);

interface Filters {
  types: string[];
  repas: boolean;
  passeport: boolean;
  ouvert: boolean;
}

const EMPTY_FILTERS: Filters = { types: [], repas: false, passeport: false, ouvert: false };

function hasActiveFilters(f: Filters) {
  return f.types.length > 0 || f.repas || f.passeport || f.ouvert;
}

type ViewMode = 'list' | 'map';

export function ProducersListPublic() {
  const navigate = useNavigate();
  const [producers, setProducers] = useState<Producer[]>([]);
  const [openProducerIds, setOpenProducerIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  useEffect(() => {
    fetchProducers();
  }, []);

  const fetchProducers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [producersResult, hoursResult] = await Promise.all([
        supabase
          .from('producers')
          .select('*')
          .eq('active', true)
          .is('deleted_at', null)
          .order('name'),
        supabase
          .from('opening_hours_cache')
          .select('producer_id, is_open_now')
          .eq('is_open_now', true)
      ]);
      if (producersResult.error) throw producersResult.error;
      setProducers(producersResult.data || []);
      const openIds = new Set((hoursResult.data || []).map(h => h.producer_id));
      setOpenProducerIds(openIds);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des producteurs');
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return producers.filter((p) => {
      if (filters.types.length > 0 && !filters.types.some(t => p.producer_types?.includes(t))) return false;
      if (filters.repas && !p.repas_sur_place) return false;
      if (filters.passeport && !p.passeport_buvons) return false;
      if (filters.ouvert && !openProducerIds.has(p.id)) return false;
      return true;
    });
  }, [producers, filters, openProducerIds]);

  const toggleType = (type: string) => {
    setFilters(prev => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter(t => t !== type)
        : [...prev.types, type],
    }));
  };

  const activeCount = (filters.types.length > 0 ? 1 : 0) + (filters.repas ? 1 : 0) + (filters.passeport ? 1 : 0) + (filters.ouvert ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#F5EDE5] relative">
      <div className="fixed inset-0 bg-cover bg-center bg-no-repeat z-0" style={{ backgroundImage: 'url(/Backgroundproducteurs.png)' }} />
      <div className="relative z-10">
      <SiteHeader />

      <div className="py-12 sm:py-18 px-4 text-center">
        <h2 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight" style={{ color: '#F5EDE5' }}>
          Nos Producteurs
        </h2>
        <p className="mt-4 text-base sm:text-lg font-medium" style={{ color: '#F5EDE5' }}>
          {producers.length} producteurs artisanaux des Laurentides
        </p>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 md:py-12">
        <div className="mb-6 sm:mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[#536A58] hover:text-[#CF9163] font-bold transition-colors text-base"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Retour</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 sm:mb-8">
          <div></div>

          <div className="flex items-center gap-3">
            {/* View toggle */}
            <div className="flex items-center bg-white border-2 border-[#536A58]/15 rounded-xl overflow-hidden shadow-sm">
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold transition-all duration-200 ${
                  viewMode === 'list'
                    ? 'bg-[#536A58] text-white'
                    : 'text-[#536A58] hover:bg-[#536A58]/5'
                }`}
              >
                <LayoutList className="w-4 h-4" />
                <span className="hidden sm:inline">Liste</span>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold transition-all duration-200 ${
                  viewMode === 'map'
                    ? 'bg-[#536A58] text-white'
                    : 'text-[#536A58] hover:bg-[#536A58]/5'
                }`}
              >
                <Map className="w-4 h-4" />
                <span className="hidden sm:inline">Carte</span>
              </button>
            </div>

            {/* Filter button */}
            <button
              onClick={() => setFiltersOpen(o => !o)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-200 border-2 shadow-sm ${
                filtersOpen || activeCount > 0
                  ? 'bg-[#536A58] text-white border-[#536A58]'
                  : 'bg-white text-[#536A58] border-[#536A58]/20 hover:border-[#536A58]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filtrer</span>
              {activeCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#CF9163] text-white text-xs font-bold flex items-center justify-center">
                  {activeCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Filter panel */}
        {filtersOpen && (
          <div className="mb-6 bg-white rounded-2xl border border-[#E5DFD5] shadow-lg p-6 sm:p-8 space-y-6 slide-up">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#8A9781] mb-4">Type de producteur</p>
              <div className="flex flex-wrap gap-2.5">
                {ALL_TYPES.map(type => (
                  <button
                    key={type}
                    onClick={() => toggleType(type)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-bold border-2 transition-all duration-200 ${
                      filters.types.includes(type)
                        ? 'bg-[#536A58] text-white border-[#536A58] shadow-md'
                        : 'bg-white text-[#536A58] border-[#536A58]/20 hover:border-[#536A58]/60 hover:shadow-sm'
                    }`}
                  >
                    {PRODUCER_TYPE_LABELS[type]}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-px bg-[#E5DFD5]" />

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#8A9781] mb-4">Options</p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setFilters(prev => ({ ...prev, ouvert: !prev.ouvert }))}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold border-2 transition-all duration-200 ${
                    filters.ouvert
                      ? 'bg-[#2E7D32] text-white border-[#2E7D32] shadow-md'
                      : 'bg-white text-[#2E7D32] border-[#2E7D32]/30 hover:border-[#2E7D32]'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  Ouvert en ce moment
                </button>
                <button
                  onClick={() => setFilters(prev => ({ ...prev, repas: !prev.repas }))}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold border-2 transition-all duration-200 ${
                    filters.repas
                      ? 'bg-[#6B9299] text-white border-[#6B9299] shadow-md'
                      : 'bg-white text-[#6B9299] border-[#6B9299]/30 hover:border-[#6B9299]'
                  }`}
                >
                  <UtensilsCrossed className="w-4 h-4" />
                  Repas sur place
                </button>
                <button
                  onClick={() => setFilters(prev => ({ ...prev, passeport: !prev.passeport }))}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold border-2 transition-all duration-200 ${
                    filters.passeport
                      ? 'bg-[#CF9163] text-white border-[#CF9163] shadow-md'
                      : 'bg-white text-[#9C4614] border-[#CF9163]/40 hover:border-[#CF9163]'
                  }`}
                >
                  <Ticket className="w-4 h-4" />
                  Passeport Buvons
                </button>
              </div>
            </div>

            {hasActiveFilters(filters) && (
              <>
                <div className="h-px bg-[#E5DFD5]" />
                <button
                  onClick={() => setFilters(EMPTY_FILTERS)}
                  className="flex items-center gap-2 text-sm text-[#8A9781] hover:text-[#536A58] font-bold transition-colors"
                >
                  <X className="w-4 h-4" />
                  Effacer tous les filtres
                </button>
              </>
            )}
          </div>
        )}

        {/* Active filter chips */}
        {hasActiveFilters(filters) && !filtersOpen && (
          <div className="flex flex-wrap gap-2 mb-6">
            {filters.types.map(type => (
              <span key={type} className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#536A58] text-white rounded-xl text-xs font-bold shadow-sm">
                {PRODUCER_TYPE_LABELS[type]}
                <button onClick={() => toggleType(type)} className="hover:text-[#CF9163] transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {filters.ouvert && (
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#2E7D32] text-white rounded-xl text-xs font-bold shadow-sm">
                <Clock className="w-3 h-3" />
                Ouvert en ce moment
                <button onClick={() => setFilters(prev => ({ ...prev, ouvert: false }))} className="hover:text-white/70 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.repas && (
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#6B9299] text-white rounded-xl text-xs font-bold shadow-sm">
                <UtensilsCrossed className="w-3 h-3" />
                Repas sur place
                <button onClick={() => setFilters(prev => ({ ...prev, repas: false }))} className="hover:text-white/70 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.passeport && (
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#CF9163] text-white rounded-xl text-xs font-bold shadow-sm">
                <Ticket className="w-3 h-3" />
                Passeport Buvons
                <button onClick={() => setFilters(prev => ({ ...prev, passeport: false }))} className="hover:text-yellow-100 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}

        {error && (
          <div className="mb-8 bg-red-50 border-l-4 border-red-600 rounded-r-xl p-6 shadow-sm">
            <strong className="text-red-900 font-bold">Erreur :</strong>
            <span className="text-red-800 ml-2">{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-20">
            <div className="inline-block h-14 w-14 animate-spin rounded-full border-4 border-solid border-[#536A58] border-r-transparent"></div>
            <p className="mt-5 text-[#8A9781] font-bold text-lg">Chargement des producteurs...</p>
          </div>
        ) : viewMode === 'map' ? (
          <div style={{ height: '70vh', minHeight: '480px' }} className="rounded-3xl overflow-hidden shadow-2xl border-2 border-[#536A58]/10">
            <ProducersMap producers={filtered} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow-xl border border-[#E5DFD5]">
            <Wine className="w-16 h-16 text-[#CF9163] mx-auto mb-4" />
            {hasActiveFilters(filters) ? (
              <>
                <h3 className="text-2xl font-extrabold text-[#536A58] mb-2">Aucun résultat</h3>
                <p className="text-[#8A9781] mb-5 text-base">Aucun producteur ne correspond à vos filtres.</p>
                <button
                  onClick={() => setFilters(EMPTY_FILTERS)}
                  className="px-6 py-3 bg-[#536A58] text-white rounded-xl text-sm font-bold hover:bg-[#4B5A43] transition-all shadow-lg hover:shadow-xl"
                >
                  Effacer les filtres
                </button>
              </>
            ) : (
              <>
                <h3 className="text-2xl font-extrabold text-[#536A58] mb-2">Aucun producteur disponible</h3>
                <p className="text-[#8A9781] text-base">Revenez bientôt pour découvrir nos producteurs partenaires</p>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filtered.map((producer) => (
              <Link
                key={producer.id}
                to={`/producteurs/${producer.slug}`}
                className="bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-[#E5DFD5] hover:border-[#CF9163] group card-hover"
              >
                <div className="p-5 sm:p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <ProducerLogo
                      logoUrl={producer.logo_url}
                      producerName={producer.name}
                      size="medium"
                      className="flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#536A58] mb-1 group-hover:text-[#CF9163] transition-colors line-clamp-3">
                        {producer.name}
                      </h3>
                      {producer.city && (
                        <p className="text-[#8A9781] text-sm font-medium mb-2 truncate">{producer.city}</p>
                      )}
                      {producer.producer_types && producer.producer_types.length > 0 && (
                        <div className="flex items-center gap-2 text-sm">
                          <Wine className="w-4 h-4 text-[#CF9163] flex-shrink-0" />
                          <span className="text-[#8A9781] font-semibold truncate">
                            {producer.producer_types.map(t => PRODUCER_TYPE_LABELS[t] || t).join(', ')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-start gap-2.5 text-sm text-[#8A9781]">
                      <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#CF9163]" />
                      <span className="line-clamp-2 font-medium">{producer.address}</span>
                    </div>
                  </div>

                  {(producer.passeport_buvons || producer.repas_sur_place) && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {producer.passeport_buvons && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#CF9163]/12 text-[#9C4614] rounded-xl text-xs font-bold border border-[#CF9163]/25">
                          <Ticket className="w-3 h-3" />
                          Passeport
                        </span>
                      )}
                      {producer.repas_sur_place && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#6B9299]/10 text-[#6B9299] rounded-xl text-xs font-bold border border-[#6B9299]/25">
                          <UtensilsCrossed className="w-3 h-3" />
                          {producer.type_repas === 'dejeuner' ? 'Repas du midi' : producer.type_repas === 'diner' ? 'Repas du soir' : 'Repas sur place'}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-[#E5DFD5]">
                    <span className="text-sm font-bold text-[#CF9163] group-hover:text-[#9C4614] transition-colors">
                      Voir les détails
                    </span>
                    <ExternalLink className="w-4 h-4 text-[#CF9163] group-hover:text-[#9C4614] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <footer className="bg-[#536A58] mt-16 sm:mt-20 md:mt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="text-center mb-8">
            <p className="text-white/90 text-lg sm:text-xl font-medium mb-2">
              Découvrez les meilleurs producteurs des Laurentides
            </p>
            <p className="text-[#CF9163] font-bold text-base sm:text-lg">
              Bière · Vin · Cidre · Spiritueux · Hydromels
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 py-6 border-t border-white/10">
            <span className="text-white/60 text-sm font-bold">Réalisé grâce au soutien de</span>
            <a href="https://www.laurentides.com/" target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-70">
              <img
                src="/Logo_LaurentidesFR_Noir.png"
                alt="Tourisme Laurentides"
                className="h-7 sm:h-9 brightness-0 invert opacity-80"
              />
            </a>
          </div>

          <p className="text-sm text-center text-white/40 mt-4 font-medium">
            Les horaires affichés sont indicatifs. Contactez les producteurs pour confirmer.
          </p>
        </div>
      </footer>
      </div>
    </div>
  );
}
