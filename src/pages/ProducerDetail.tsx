import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Wine, ArrowLeft, MapPin, Clock, ExternalLink, Phone, Globe, CheckCircle, XCircle, UtensilsCrossed, Ticket, Camera, Package } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producer } from '../types';
import { ProducerLogo } from '../components/ProducerLogo';
import { ReadMore } from '../components/ReadMore';
import { SiteHeader } from '../components/SiteHeader';

interface OpeningHoursCache {
  producer_id: string;
  weekday_text: string[] | null;
  opening_hours: Record<string, unknown> | null;
  is_open_now: boolean | null;
  last_fetched: string | null;
  fetch_error: string | null;
}

export function ProducerDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [producer, setProducer] = useState<Producer | null>(null);
  const [openingHours, setOpeningHours] = useState<OpeningHoursCache | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug) {
      fetchProducer();
    }
  }, [slug]);

  const fetchProducer = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data: producerData, error: producerError } = await supabase
        .from('producers')
        .select('*')
        .eq('slug', slug)
        .eq('active', true)
        .is('deleted_at', null)
        .maybeSingle();

      if (producerError) throw producerError;

      if (!producerData) {
        setError('Producteur non trouvé');
        return;
      }

      setProducer(producerData);

      const { data: hoursData } = await supabase
        .from('opening_hours_cache')
        .select('*')
        .eq('producer_id', producerData.id)
        .maybeSingle();

      setOpeningHours(hoursData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement du producteur');
    } finally {
      setIsLoading(false);
    }
  };

  const getProducerTypeLabel = (types: string[]) => {
    const typeLabels: Record<string, string> = {
      microbrasserie: 'Microbrasserie',
      vignoble: 'Vignoble',
      cidrerie: 'Cidrerie',
      distillerie: 'Distillerie',
      alcool_miel: 'Alcool de miel',
      autre: 'Autre'
    };

    return types.map(type => typeLabels[type] || type).join(', ');
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('fr-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getOpenStatus = () => {
    if (openingHours?.is_open_now === true) {
      return { icon: CheckCircle, text: 'Ouvert maintenant', color: 'text-green-600' };
    }
    if (openingHours?.is_open_now === false) {
      return { icon: XCircle, text: 'Fermé pour l\'instant', color: 'text-red-600' };
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5EDE5] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-[#536A58] border-r-transparent"></div>
          <p className="mt-4 text-[#8A9781] font-medium">Chargement...</p>
        </div>
      </div>
    );
  }

  if (error || !producer) {
    return (
      <div className="min-h-screen bg-[#F5EDE5]">
        <SiteHeader />
        <main className="max-w-7xl mx-auto px-6 py-12">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[#536A58] hover:text-[#4B5A43] font-medium transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Retour</span>
          </button>
          <div className="bg-red-50 border-l-4 border-red-600 rounded-r-lg p-5 shadow-sm">
            <strong className="text-red-900 font-semibold">Erreur :</strong>
            <span className="text-red-800 ml-2">{error || 'Producteur non trouvé'}</span>
          </div>
        </main>
      </div>
    );
  }

  const status = getOpenStatus();

  return (
    <div className="min-h-screen bg-[#F5EDE5]">
      <SiteHeader />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 md:py-12">
        <div className="mb-6 sm:mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[#536A58] hover:text-[#4B5A43] font-medium transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm sm:text-base">Retour à la liste</span>
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-[#E5DFD5] overflow-hidden">
          <div className="bg-gradient-to-r from-[#536A58] to-[#4B5A43] px-5 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10">
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 mb-4 sm:mb-6">
              <ProducerLogo
                logoUrl={producer.logo_url}
                producerName={producer.name}
                size="large"
                className="shadow-lg"
              />
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Quicksand, serif' }}>
                  {producer.name}
                </h2>
                {producer.city && (
                  <p className="text-[#F5EDE5]/90 text-base sm:text-lg font-light mb-3">
                    {producer.city}
                  </p>
                )}
                {producer.producer_types && producer.producer_types.length > 0 && (
                  <div className="flex items-center gap-2 text-[#F5EDE5] mb-3">
                    <Wine className="w-5 h-5 text-[#CF9163] flex-shrink-0" />
                    <span className="text-base sm:text-lg font-medium">
                      {getProducerTypeLabel(producer.producer_types)}
                    </span>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {producer.repas_sur_place && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#CF9163] text-white text-xs font-semibold rounded-full shadow-sm">
                      <UtensilsCrossed className="w-3.5 h-3.5" />
                      Repas sur place
                    </span>
                  )}
                  {producer.passeport_buvons && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 text-white text-xs font-semibold rounded-full border border-white/40 shadow-sm">
                      <Ticket className="w-3.5 h-3.5" />
                      Passeport Buvons
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
            {status && (() => {
              const StatusIcon = status.icon;
              return (
                <div className="flex items-start sm:items-center gap-3 p-4 bg-[#F5EDE5] rounded-lg">
                  <StatusIcon className={`w-5 sm:w-6 h-5 sm:h-6 ${status.color} flex-shrink-0`} />
                  <div className="min-w-0">
                    <p className={`text-base sm:text-lg font-semibold ${status.color}`}>{status.text}</p>
                    {openingHours?.last_fetched && (
                      <p className="text-xs sm:text-sm text-[#8A9781]">
                        Dernière vérification : {formatDateTime(openingHours.last_fetched)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-[#536A58] mb-4 flex items-center gap-2" style={{ fontFamily: 'Quicksand, serif' }}>
                    <MapPin className="w-5 h-5 text-[#CF9163]" />
                    Localisation
                  </h3>
                  <p className="text-[#8A9781] leading-relaxed">{producer.address}</p>
                  {producer.city && (
                    <p className="text-[#8A9781] mt-1 font-medium">{producer.city}</p>
                  )}
                  {producer.google_maps_url && (
                    <a
                      href={producer.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-[#CF9163] hover:bg-[#9C4614] text-white rounded-lg font-medium transition-all shadow-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Ouvrir dans Google Maps
                    </a>
                  )}
                </div>

                {producer.description && (
                  <div>
                    <h3 className="text-xl font-bold text-[#536A58] mb-3" style={{ fontFamily: 'Quicksand, serif' }}>
                      Description
                    </h3>
                    <ReadMore
                      text={producer.description}
                      maxLength={250}
                      className="text-[#8A9781] leading-relaxed"
                    />
                  </div>
                )}

                <div className="space-y-3">
                  {producer.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-[#CF9163]" />
                      <a href={`tel:${producer.phone}`} className="text-[#536A58] hover:text-[#CF9163] font-medium transition-colors">
                        {producer.phone}
                      </a>
                    </div>
                  )}
                  {producer.website && (
                    <div className="flex items-center gap-3">
                      <Globe className="w-5 h-5 text-[#CF9163]" />
                      <a
                        href={producer.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#536A58] hover:text-[#CF9163] font-medium transition-colors underline"
                      >
                        Visiter le site web
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#536A58] mb-4 flex items-center gap-2" style={{ fontFamily: 'Quicksand, serif' }}>
                  <Clock className="w-5 h-5 text-[#CF9163]" />
                  Horaires d'ouverture
                </h3>
                {openingHours && openingHours.weekday_text && openingHours.weekday_text.length > 0 ? (
                  <div className="space-y-2 bg-[#F5EDE5] rounded-lg p-4">
                    {openingHours.weekday_text.map((text, index) => (
                      <div key={index} className="text-[#8A9781] leading-relaxed">
                        {text}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-lg">
                    <p className="text-yellow-800">
                      Horaires non disponibles. Contactez le producteur pour plus d'informations.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {producer.photos_etablissement && producer.photos_etablissement.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-[#536A58] mb-4 flex items-center gap-2" style={{ fontFamily: 'Quicksand, serif' }}>
                  <Camera className="w-5 h-5 text-[#CF9163]" />
                  Photos de l'établissement
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {producer.photos_etablissement.map((url, index) => (
                    <a key={index} href={url} target="_blank" rel="noopener noreferrer" className="block aspect-[4/3] rounded-lg overflow-hidden border border-[#E5DFD5] hover:border-[#CF9163] transition-colors shadow-sm hover:shadow-md">
                      <img
                        src={url}
                        alt={`${producer.name} - Photo ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).parentElement!.classList.add('hidden');
                        }}
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {producer.photos_produits && producer.photos_produits.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-[#536A58] mb-4 flex items-center gap-2" style={{ fontFamily: 'Quicksand, serif' }}>
                  <Package className="w-5 h-5 text-[#CF9163]" />
                  Photos des produits
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {producer.photos_produits.map((url, index) => (
                    <a key={index} href={url} target="_blank" rel="noopener noreferrer" className="block aspect-[4/3] rounded-lg overflow-hidden border border-[#E5DFD5] hover:border-[#CF9163] transition-colors shadow-sm hover:shadow-md">
                      <img
                        src={url}
                        alt={`${producer.name} - Produit ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).parentElement!.classList.add('hidden');
                        }}
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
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
