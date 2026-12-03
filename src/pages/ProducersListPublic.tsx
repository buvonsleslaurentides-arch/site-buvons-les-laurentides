import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Beer, Grape, Apple, Flame, Droplets, Wine, Map as MapIcon, LayoutList, Search, X, Clock, UtensilsCrossed,
  Ticket, Shuffle, ArrowRight, ArrowDown, MapPin,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producer } from '../types';
import { ProducerLogo } from '../components/ProducerLogo';
import { ProducersMap } from '../components/ProducersMap';
import { SiteHeader } from '../components/SiteHeader';
import { usePageTitle } from '../components/PageHero';

type TypeInfo = { label: string; pluriel: string; icon: typeof Beer; couleur: string; texte: string };

const TYPES: Record<string, TypeInfo> = {
  microbrasserie: { label: 'Microbrasserie', pluriel: 'Microbrasseries', icon: Beer, couleur: '#CF9163', texte: 'Des lagers aux IPA, en passant par les sures et les stouts : la région brasse de tout, et brasse bien.' },
  vignoble: { label: 'Vignoble', pluriel: 'Vignobles', icon: Grape, couleur: '#6B9299', texte: 'Des vins du terroir nordique, faits ici, entre les montagnes et les champs.' },
  cidrerie: { label: 'Cidrerie', pluriel: 'Cidreries', icon: Apple, couleur: '#536A58', texte: 'Des cidres de pommes artisanaux, du verger jusqu\'à la bouteille.' },
  distillerie: { label: 'Distillerie', pluriel: 'Distilleries', icon: Flame, couleur: '#4B5A43', texte: 'Des spiritueux d\'ici, distillés avec patience par des artisans de la région.' },
  alcool_miel: { label: 'Alcool de miel', pluriel: 'Hydromelleries', icon: Droplets, couleur: '#9C4614', texte: 'Des alcools de miel, l\'un des plus anciens breuvages du monde, faits ici.' },
  autre: { label: 'Autre', pluriel: 'Autres', icon: Wine, couleur: '#8A9781', texte: '' },
};
const TYPE_ORDER = ['microbrasserie', 'vignoble', 'cidrerie', 'distillerie', 'alcool_miel'];

interface Filters { types: string[]; repas: boolean; passeport: boolean; ouvert: boolean; q: string }
const EMPTY: Filters = { types: [], repas: false, passeport: false, ouvert: false, q: '' };
const actifs = (f: Filters) => f.types.length > 0 || f.repas || f.passeport || f.ouvert || f.q.trim() !== '';

const sansAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function ProducersListPublic() {
  usePageTitle('Découvrir les producteurs');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [producers, setProducers] = useState<Producer[]>([]);
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>(() => {
    const t = params.get('type');
    return t && TYPES[t] ? { ...EMPTY, types: [t] } : EMPTY;
  });
  const [viewMode, setViewMode] = useState<'list' | 'map'>(params.get('vue') === 'carte' ? 'map' : 'list');

  useEffect(() => {
    (async () => {
      try {
        const [prod, hours] = await Promise.all([
          supabase.from('producers').select('*').eq('active', true).is('deleted_at', null).order('name'),
          supabase.from('opening_hours_cache').select('producer_id, is_open_now').eq('is_open_now', true),
        ]);
        if (prod.error) throw prod.error;
        setProducers((prod.data as Producer[]) || []);
        setOpenIds(new Set((hours.data || []).map((h: { producer_id: string }) => h.producer_id)));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement des producteurs');
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const compte = useMemo(() => {
    const c: Record<string, number> = {};
    producers.forEach(p => (p.producer_types || []).forEach(t => { c[t] = (c[t] || 0) + 1; }));
    return c;
  }, [producers]);

  const villes = useMemo(() => new Set(producers.map(p => (p.city || '').trim()).filter(Boolean)).size, [producers]);

  const filtered = useMemo(() => {
    const q = sansAccents(filters.q.trim());
    return producers.filter(p => {
      if (filters.types.length && !filters.types.some(t => p.producer_types?.includes(t))) return false;
      if (filters.repas && !p.repas_sur_place) return false;
      if (filters.passeport && !p.passeport_buvons) return false;
      if (filters.ouvert && !openIds.has(p.id)) return false;
      if (q && !sansAccents(`${p.name} ${p.city || ''}`).includes(q)) return false;
      return true;
    });
  }, [producers, filters, openIds]);

  const choisirType = (t: string) => {
    setFilters(prev => ({ ...prev, types: prev.types.includes(t) ? prev.types.filter(x => x !== t) : [...prev.types, t] }));
  };

  const voirType = (t: string) => {
    setFilters({ ...EMPTY, types: [t] });
    setViewMode('list');
    document.getElementById('annuaire')?.scrollIntoView({ behavior: 'smooth' });
  };

  const surprise = () => {
    const pool = filtered.length ? filtered : producers;
    if (!pool.length) return;
    const p = pool[Math.floor(Math.random() * pool.length)];
    navigate(`/producteurs/${p.slug}`);
  };

  const toggleCls = (on: boolean, c: string) =>
    `inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${on ? 'text-white shadow-md' : 'bg-white hover:shadow-sm'}`
    + (on ? '' : '') + ` ${c}`;

  return (
    <div className="min-h-screen bg-[#F5EDE5] overflow-x-hidden">
      <SiteHeader />

      {/* Héros */}
      <section className="relative bg-[#536A58] text-[#F5EDE5] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-[0.12]" />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 pt-12 pb-16 lg:py-24">
          <p className="font-display uppercase tracking-widest text-[#CF9163] font-bold text-lg">Découvrir</p>
          <h1 className="mt-3 text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.95] max-w-4xl">
            Les Laurentides, <span className="text-[#CF9163]">un verre à la fois</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-[#F5EDE5]/90 max-w-3xl">
            Des Hautes-Laurentides jusqu'aux basses terres, {isLoading ? 'nos' : producers.length} producteurs passionnés
            brassent, vinifient, distillent et fermentent ce que la région a de meilleur. Microbrasseries de village,
            vignobles nordiques, vergers, distilleries et hydromelleries : chaque arrêt raconte un coin de pays.
          </p>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {TYPE_ORDER.map(t => {
              const info = TYPES[t];
              return (
                <button key={t} onClick={() => voirType(t)}
                        className="group text-left rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 p-4 transition-all hover:-translate-y-1">
                  <info.icon className="w-7 h-7 text-[#CF9163] group-hover:rotate-[-8deg] transition-transform" />
                  <p className="mt-2 font-display text-4xl font-bold leading-none">{isLoading ? '–' : compte[t] || 0}</p>
                  <p className="font-display uppercase tracking-wide font-semibold text-[#F5EDE5]/90">{info.pluriel}</p>
                </button>
              );
            })}
          </div>
          {!isLoading && (
            <p className="mt-4 text-sm text-[#F5EDE5]/70">Répartis dans {villes} municipalités de la région.</p>
          )}
        </div>
      </section>

      <main>
        {/* Un terroir, cinq façons */}
        <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
          <div className="max-w-3xl">
            <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58]">Un terroir, cinq façons de trinquer</h2>
            <p className="mt-4 text-lg text-gray-700">
              Montagnes, lacs, forêts et terres agricoles : la diversité des Laurentides se goûte. Derrière chaque verre,
              il y a un producteur passionné, souvent au comptoir, prêt à vous raconter comment il fait ce qu'il fait.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {TYPE_ORDER.map(t => {
              const info = TYPES[t];
              return (
                <button key={t} onClick={() => voirType(t)}
                        className="group text-left bg-white rounded-2xl shadow-md hover:shadow-2xl p-6 border-t-4 transition-all hover:-translate-y-1"
                        style={{ borderTopColor: info.couleur }}>
                  <span className="w-12 h-12 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: info.couleur }}>
                    <info.icon className="w-6 h-6" />
                  </span>
                  <h3 className="mt-4 text-2xl font-bold text-[#536A58]">{info.pluriel}</h3>
                  <p className="mt-2 text-sm text-gray-600">{info.texte}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold group-hover:gap-2.5 transition-all" style={{ color: info.couleur === '#536A58' || info.couleur === '#4B5A43' ? '#536A58' : '#9C4614' }}>
                    Voir les {compte[t] || 0} <ArrowRight className="w-4 h-4" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Laurence */}
        <section className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#CF9163] text-white p-8 sm:p-12 grid gap-8 md:grid-cols-[auto_1fr_auto] items-center">
            <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-20" />
            <img src="/SCEAU_SLOGAN_FEUILLEAUTOMNE_2x.png" alt="" className="relative w-28 h-28 sm:w-36 sm:h-36 drop-shadow-xl hover:rotate-12 transition-transform duration-500" />
            <div className="relative">
              <p className="font-display uppercase tracking-widest font-bold text-white/90">Votre guide</p>
              <h2 className="mt-1 text-3xl sm:text-5xl font-extrabold">Moi, c'est Laurence. Je planifie ta tournée!</h2>
              <p className="mt-3 text-lg text-white/90 max-w-2xl">
                Dis-moi d'où tu pars, combien de temps tu as et ce qui te fait envie. Je te propose un itinéraire avec les
                producteurs ouverts, les arrêts pour manger et même les brasseries du Passeport.
              </p>
            </div>
            <div className="relative flex flex-col gap-3">
              <Link to="/planifier" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#536A58] hover:bg-[#4B5A43] text-white font-display uppercase text-xl font-bold tracking-wide shadow-lg transition-colors whitespace-nowrap">
                Planifier ma tournée
              </Link>
              <button onClick={surprise} className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-white/15 hover:bg-white hover:text-[#9C4614] border-2 border-white/70 font-display uppercase text-xl font-bold tracking-wide transition-colors whitespace-nowrap">
                <Shuffle className="w-5 h-5" /> Surprends-moi!
              </button>
            </div>
          </div>
        </section>

        {/* Annuaire */}
        <section id="annuaire" className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58]">Nos producteurs</h2>
              <p className="mt-2 text-gray-600" aria-live="polite">
                {isLoading ? 'Chargement…' : `${filtered.length} producteur${filtered.length > 1 ? 's' : ''} ${actifs(filters) ? 'correspondent à votre recherche' : 'à découvrir'}`}
              </p>
            </div>
            <div className="flex items-center bg-white border-2 border-[#536A58]/15 rounded-xl overflow-hidden shadow-sm">
              {([['list', LayoutList, 'Liste'], ['map', MapIcon, 'Carte']] as const).map(([v, Icon, label]) => (
                <button key={v} onClick={() => setViewMode(v)}
                        className={`flex items-center gap-2 px-5 py-2.5 text-sm font-bold transition-all ${viewMode === v ? 'bg-[#536A58] text-white' : 'text-[#536A58] hover:bg-[#536A58]/5'}`}>
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>
          </div>

          {/* Barre de filtres */}
          <div className="mt-6 bg-white rounded-2xl shadow-lg p-4 sm:p-5 space-y-4 sticky top-[72px] lg:top-[84px] z-20">
            <div className="relative">
              <Search className="w-5 h-5 text-[#8A9781] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search" value={filters.q} onChange={e => setFilters(f => ({ ...f, q: e.target.value }))}
                placeholder="Chercher un producteur ou une ville…"
                aria-label="Chercher un producteur ou une ville"
                className="w-full rounded-xl border-2 border-[#536A58]/15 pl-12 pr-4 py-3 focus:border-[#536A58] outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {TYPE_ORDER.filter(t => compte[t]).map(t => {
                const on = filters.types.includes(t);
                const info = TYPES[t];
                return (
                  <button key={t} onClick={() => choisirType(t)} aria-pressed={on}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all ${on ? 'text-white shadow-md' : 'bg-white text-[#536A58] hover:shadow-sm'}`}
                          style={{ borderColor: info.couleur, backgroundColor: on ? info.couleur : undefined }}>
                    <info.icon className="w-4 h-4" /> {info.pluriel}
                  </button>
                );
              })}
              <span className="hidden sm:block w-px bg-gray-200 mx-1" />
              <button onClick={() => setFilters(f => ({ ...f, ouvert: !f.ouvert }))} aria-pressed={filters.ouvert}
                      className={toggleCls(filters.ouvert, filters.ouvert ? 'bg-[#2E7D32] border-[#2E7D32]' : 'text-[#2E7D32] border-[#2E7D32]/30')}>
                <Clock className="w-4 h-4" /> Ouvert maintenant
              </button>
              <button onClick={() => setFilters(f => ({ ...f, repas: !f.repas }))} aria-pressed={filters.repas}
                      className={toggleCls(filters.repas, filters.repas ? 'bg-[#6B9299] border-[#6B9299]' : 'text-[#6B9299] border-[#6B9299]/30')}>
                <UtensilsCrossed className="w-4 h-4" /> Repas sur place
              </button>
              <button onClick={() => setFilters(f => ({ ...f, passeport: !f.passeport }))} aria-pressed={filters.passeport}
                      className={toggleCls(filters.passeport, filters.passeport ? 'bg-[#CF9163] border-[#CF9163]' : 'text-[#9C4614] border-[#CF9163]/40')}>
                <Ticket className="w-4 h-4" /> Passeport
              </button>
              {actifs(filters) && (
                <button onClick={() => setFilters(EMPTY)} className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-gray-500 hover:text-[#9C4614]">
                  <X className="w-4 h-4" /> Tout effacer
                </button>
              )}
            </div>
          </div>

          {error && <div className="mt-6 bg-red-50 border-l-4 border-red-600 rounded-r-xl p-5 text-red-800">{error}</div>}

          <div className="mt-8">
            {isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-64 rounded-2xl bg-white/70 animate-pulse" />)}
              </div>
            ) : viewMode === 'map' ? (
              <div style={{ height: '70vh', minHeight: '480px' }} className="rounded-3xl overflow-hidden shadow-2xl border-2 border-[#536A58]/10">
                <ProducersMap producers={filtered} />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl shadow-xl">
                <Wine className="w-14 h-14 text-[#CF9163] mx-auto mb-3" />
                <h3 className="text-3xl font-bold text-[#536A58]">Aucun producteur trouvé</h3>
                <p className="text-gray-600 mt-2">Essayez avec moins de filtres… ou laissez Laurence vous guider.</p>
                <button onClick={() => setFilters(EMPTY)} className="mt-5 px-6 py-3 bg-[#536A58] text-white rounded-xl font-bold hover:bg-[#4B5A43]">
                  Effacer les filtres
                </button>
              </div>
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map(p => {
                  const principal = (p.producer_types || []).find(t => TYPES[t]) || 'autre';
                  const info = TYPES[principal];
                  const ouvert = openIds.has(p.id);
                  return (
                    <li key={p.id}>
                      <Link to={`/producteurs/${p.slug}`}
                            className="group relative h-full flex flex-col bg-white rounded-2xl shadow-md hover:shadow-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1">
                        <div className="relative h-24 overflow-hidden" style={{ backgroundColor: info.couleur }}>
                          <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-25 group-hover:scale-110 transition-transform duration-700" />
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/20 text-white text-xs font-bold backdrop-blur-sm">
                            <info.icon className="w-3.5 h-3.5" />
                            {(p.producer_types || []).map(t => TYPES[t]?.label || t).join(' · ')}
                          </span>
                          {ouvert && (
                            <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#2E7D32] text-xs font-bold shadow">
                              <span className="w-2 h-2 rounded-full bg-[#2E7D32] animate-pulse" /> Ouvert
                            </span>
                          )}
                        </div>
                        <div className="-mt-10 px-5 relative">
                          <div className="inline-block rounded-xl bg-white p-1.5 shadow-lg group-hover:rotate-[-4deg] transition-transform">
                            <ProducerLogo logoUrl={p.logo_url} producerName={p.name} size="medium" />
                          </div>
                        </div>
                        <div className="flex-1 flex flex-col px-5 pb-5 pt-3">
                          <h3 className="text-2xl font-bold text-[#536A58] group-hover:text-[#9C4614] transition-colors">{p.name}</h3>
                          {p.city && (
                            <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                              <MapPin className="w-4 h-4 text-[#CF9163]" /> {p.city.trim()}
                            </p>
                          )}
                          {(p.passeport_buvons || p.repas_sur_place) && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {p.passeport_buvons && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#CF9163]/15 text-[#9C4614] rounded-lg text-xs font-bold">
                                  <Ticket className="w-3 h-3" /> Passeport
                                </span>
                              )}
                              {p.repas_sur_place && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#6B9299]/15 text-[#3f6970] rounded-lg text-xs font-bold">
                                  <UtensilsCrossed className="w-3 h-3" />
                                  {p.type_repas === 'dejeuner' ? 'Repas du midi' : p.type_repas === 'diner' ? 'Repas du soir' : 'Repas sur place'}
                                </span>
                              )}
                            </div>
                          )}
                          <span className="mt-auto pt-4 inline-flex items-center gap-1.5 font-display uppercase tracking-wide font-bold text-[#9C4614] group-hover:gap-3 transition-all">
                            Voir la fiche <ArrowRight className="w-4 h-4" />
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Mission + Tourisme Laurentides */}
        <section className="relative bg-[#4B5A43] text-[#F5EDE5] overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-10" />
          <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 grid gap-12 lg:grid-cols-2 items-center">
            <div>
              <p className="font-display uppercase tracking-widest text-[#CF9163] font-bold text-lg">Notre mission</p>
              <h2 className="mt-2 text-4xl sm:text-5xl font-extrabold">Faire rayonner ceux qui font les Laurentides</h2>
              <p className="mt-5 text-lg text-[#F5EDE5]/90">
                Buvons les Laurentides réunit les producteurs de boissons de la région pour mettre en lumière leur
                savoir-faire, encourager l'achat local et le tourisme gourmand, et créer des occasions de rencontre entre
                ceux qui produisent et ceux qui dégustent.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link to="/association" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#F5EDE5] text-[#536A58] font-display uppercase text-lg font-bold tracking-wide hover:bg-white transition-colors">
                  L'association
                </Link>
                <Link to="/passeport" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border-2 border-[#F5EDE5]/60 hover:bg-[#F5EDE5] hover:text-[#536A58] font-display uppercase text-lg font-bold tracking-wide transition-colors">
                  <Ticket className="w-5 h-5" /> Le Passeport
                </Link>
              </div>
            </div>
            <div className="bg-[#F5EDE5] text-[#3C3C3C] rounded-3xl p-8 sm:p-10 shadow-2xl">
              <p className="font-display uppercase tracking-widest text-[#9C4614] font-bold">Un projet réalisé grâce au soutien de</p>
              <a href="https://www.laurentides.com/" target="_blank" rel="noopener noreferrer" className="block mt-5 hover:opacity-80 transition-opacity">
                <img src="/logo-tourisme-laurentides-cendres.png" alt="Tourisme Laurentides" className="h-14 sm:h-16 w-auto" />
              </a>
              <p className="mt-5 text-gray-700">
                Cet outil de découverte des producteurs et le planificateur de tournées ont vu le jour avec l'appui de
                Tourisme Laurentides, pour faire découvrir la région autrement : un arrêt, une rencontre et un verre à la fois.
              </p>
              <a href="https://www.laurentides.com/" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1.5 font-bold text-[#9C4614] underline underline-offset-4">
                Planifier son séjour dans les Laurentides <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        <div className="text-center py-6">
          <a href="#annuaire" className="inline-flex items-center gap-2 text-sm font-bold text-[#536A58] hover:text-[#9C4614]">
            <ArrowDown className="w-4 h-4 rotate-180" /> Retour à la liste
          </a>
        </div>
      </main>
    </div>
  );
}
