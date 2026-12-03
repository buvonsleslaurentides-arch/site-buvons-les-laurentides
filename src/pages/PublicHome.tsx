import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Grape, Beer, Apple, Flame, Droplets, Navigation, List } from 'lucide-react';
import { LaurenceGuide } from '../components/LaurenceGuide';
import { ItineraryResults } from '../components/ItineraryResults';
import { ProducersMap } from '../components/ProducersMap';
import { ItineraryResponse, Producer } from '../types';
import { useIsMobile } from '../hooks/useBreakpoint';
import { supabase } from '../lib/supabase';
import { SiteHeader } from '../components/SiteHeader';
import { FeaturedEventBanner } from '../components/FeaturedEventBanner';
import { usePageTitle } from '../components/PageHero';

function ProducersMapSection() {
  const [producers, setProducers] = useState<Producer[]>([]);
  const [loading, setLoading] = useState(true);
  const [centerOnMe, setCenterOnMe] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loadedRef.current) {
          loadedRef.current = true;
          fetchProducers();
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const fetchProducers = async () => {
    try {
      const { data } = await supabase
        .from('producers')
        .select('*')
        .eq('active', true)
        .is('deleted_at', null)
        .order('name');
      setProducers((data as Producer[]) || []);
    } catch {
      // non-blocking
    } finally {
      setLoading(false);
    }
  };

  const handleCenterOnMe = () => {
    setCenterOnMe(true);
    setTimeout(() => setCenterOnMe(false), 100);
  };

  return (
    <div ref={sectionRef} className="bg-[#F5EDE5] border-t border-[#536A58]/10">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10 lg:py-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl lg:text-3xl font-extrabold text-[#536A58]" style={{ fontFamily: 'Quicksand, serif' }}>
            Nos producteurs sur la carte
          </h2>
          <p className="text-gray-500 mt-2 text-sm lg:text-base font-light">
            Explorez les microbrasseries, vignobles, cidreries, distilleries et hydromelleries des Laurentides
          </p>
        </div>

        <div className="rounded-2xl overflow-hidden shadow-xl border border-[#536A58]/10 bg-white relative">
          <div className="h-[55vh] lg:h-[65vh]">
            {loading ? (
              <div className="absolute inset-0 flex items-center justify-center bg-[#F5EDE5]">
                <div className="text-center">
                  <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-[#536A58] border-r-transparent mb-3" />
                  <p className="text-[#8A9781] text-sm font-medium">Chargement des producteurs...</p>
                </div>
              </div>
            ) : (
              <ProducersMap producers={producers} centerOnUser={centerOnMe} />
            )}
          </div>

          {!loading && (
            <button
              onClick={handleCenterOnMe}
              className="absolute bottom-20 right-4 lg:bottom-6 lg:right-6 z-10 flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-gray-50 text-[#536A58] font-bold text-sm rounded-xl shadow-lg border border-[#536A58]/15 transition-all hover:shadow-xl active:scale-95"
            >
              <Navigation className="w-4 h-4" />
              <span className="hidden sm:inline">Centrer sur moi</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
          <Link
            to="/producteurs"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#536A58] hover:bg-[#4B5A43] text-white font-bold text-sm rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            <List className="w-4 h-4" />
            Voir la liste complète
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PublicHome() {
  const [results, setResults] = useState<ItineraryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMobile = useIsMobile();
  usePageTitle('');

  const handleSubmit = async (data: {
    days: Array<{ date: string; duration: 'half' | 'full' }>;
    startingPoint: { lat: number; lng: number; address: string };
    producerTypes: string[];
    includeRepas: boolean;
    passeportBuvons: boolean;
  }) => {
    setIsLoading(true);
    setError(null);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-itinerary`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          days: data.days,
          startingPoint: { lat: data.startingPoint.lat, lng: data.startingPoint.lng },
          producerTypes: data.producerTypes,
          includeRepas: data.includeRepas,
          passeportBuvons: data.passeportBuvons,
        }),
      });

      if (!response.ok) throw new Error("Erreur lors de la génération de l'itinéraire");
      const result = await response.json();
      setResults(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setError(null);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F5EDE5', backgroundImage: 'url(/Backgrounditineraire.png)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}>
      <SiteHeader />

      {/* Hero */}
      <div
        className="relative bg-cover bg-center flex items-center justify-center"
        style={{
          backgroundImage: 'url(https://images.pexels.com/photos/1697393/pexels-photo-1697393.jpeg?auto=compress&cs=tinysrgb&w=1920)',
          backgroundPosition: 'center 40%',
          height: isMobile ? '200px' : '340px',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#536A58]/60 to-[#536A58]/40" />
        <div className="relative text-center px-4 max-w-3xl">
          <h2
            className="font-extrabold text-white drop-shadow-2xl"
            style={{
              fontSize: isMobile ? '2rem' : '3.75rem',
              lineHeight: 1.1,
            }}
          >
            Explorez. Découvrez. Profitez.
          </h2>
          <p className={`text-white/90 font-medium drop-shadow-lg ${isMobile ? 'text-base mt-2' : 'text-xl mt-4'}`}>
            Saveurs, rencontres et plaisirs dans les Laurentides.
          </p>
        </div>
      </div>

      <FeaturedEventBanner />

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8 lg:py-14">
        {error && (
          <div className="mb-8 bg-white border-2 border-red-200 rounded-2xl p-6 shadow-lg text-center slide-up">
            <p className="text-[#536A58] font-bold text-lg">
              Oups... je n'ai pas trouvé ce que je voulais.
            </p>
            <p className="text-gray-500 text-base mt-1">On réessaie ensemble ?</p>
            <p className="text-sm text-red-500 mt-3">{error}</p>
          </div>
        )}

        {!results ? (
          isMobile ? (
            <LaurenceGuide onSubmit={handleSubmit} isLoading={isLoading} />
          ) : (
            <div className="grid grid-cols-[1fr_380px] gap-10 items-start">
              <LaurenceGuide onSubmit={handleSubmit} isLoading={isLoading} />

              <aside className="space-y-6 sticky top-28">
                {/* Experience highlights */}
                <div className="bg-white rounded-3xl shadow-2xl border border-[#536A58]/8 overflow-hidden">
                  <div className="bg-gradient-to-br from-[#536A58] via-[#4B5A43] to-[#3C3C3C] p-6 text-white">
                    <h3 className="font-extrabold text-xl mb-1">
                      Les Laurentides en saveurs
                    </h3>
                    <p className="text-white/60 text-sm font-medium">Un terroir d'exception à explorer</p>
                  </div>
                  <div className="p-5 space-y-3">
                    {[
                      { icon: Beer, label: 'Microbrasseries', desc: 'Bières artisanales locales', color: 'text-[#CF9163]', bg: 'bg-[#CF9163]/8' },
                      { icon: Grape, label: 'Vignobles', desc: 'Vins du terroir nordique', color: 'text-[#6B9299]', bg: 'bg-[#6B9299]/8' },
                      { icon: Apple, label: 'Cidreries', desc: 'Cidres de pommes artisanaux', color: 'text-[#536A58]', bg: 'bg-[#536A58]/8' },
                      { icon: Flame, label: 'Distilleries', desc: 'Spiritueux premium', color: 'text-[#4B5A43]', bg: 'bg-[#4B5A43]/8' },
                      { icon: Droplets, label: 'Hydromels', desc: 'Alcools de miels rares', color: 'text-[#9C4614]', bg: 'bg-[#9C4614]/8' },
                    ].map(({ icon: Icon, label, desc, color, bg }) => (
                      <div key={label} className={`flex items-center gap-4 p-3.5 ${bg} rounded-2xl transition-all hover:scale-[1.01]`}>
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center flex-shrink-0 shadow-sm">
                          <Icon className={`w-5 h-5 ${color}`} />
                        </div>
                        <div>
                          <p className="font-bold text-[#536A58] text-sm">{label}</p>
                          <p className="text-gray-500 text-xs font-medium">{desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </aside>
            </div>
          )
        ) : (
          <div className="space-y-8">
            <div className="text-center">
              <p className="text-2xl lg:text-3xl text-white font-extrabold drop-shadow-lg">
                Voilà une tournée qui te ressemble.
              </p>
            </div>
            <ItineraryResults data={results} onReset={handleReset} />
          </div>
        )}
      </main>

      {/* Producers Map */}
      <ProducersMapSection />
    </div>
  );
}
