import { Link } from 'react-router-dom';
import { Map, Compass, Ticket, Truck, ArrowRight, Handshake } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { usePageTitle } from '../components/PageHero';
import { FeaturedEventBanner } from '../components/FeaturedEventBanner';
import { ProducerLogo } from '../components/ProducerLogo';
import { ProducersMapSection } from './PublicHome';
import { useProducers } from '../hooks/useProducers';
import { IMAGES } from '../lib/images';

export function HomePage() {
  usePageTitle('');
  const { producers, loading } = useProducers();
  const nb = loading ? 24 : producers.length;
  const avecLogo = producers.filter(p => p.logo_url);

  const tuiles = [
    {
      to: '/producteurs', icon: Compass, titre: 'Découvrir les producteurs',
      texte: `${nb} microbrasseries, vignobles, cidreries, distilleries et hydromelleries à explorer.`,
      cta: 'Voir les producteurs', fond: 'bg-[#536A58]', img: null as string | null,
    },
    {
      to: '/planifier', icon: Map, titre: 'Planifier ma tournée',
      texte: 'Laurence, notre guide, bâtit ton itinéraire selon ton point de départ et ton temps.',
      cta: 'Créer ma tournée', fond: 'bg-[#CF9163]', img: null,
    },
    {
      to: '/passeport', icon: Ticket, titre: 'Le Passeport',
      texte: '10 pintes, 10 micros de ton choix, 1 passeport. Découvre la région pinte par pinte.',
      cta: 'Voir le Passeport', fond: 'bg-[#9C4614]', img: IMAGES.passeportRecto,
    },
    {
      to: '/buvette-mobile', icon: Truck, titre: 'La Buvette mobile',
      texte: 'Notre roulotte vintage et nos kiosques débarquent à vos festivals et événements.',
      cta: 'Réserver la buvette', fond: 'bg-[#4B5A43]', img: IMAGES.buvetteRoulotte,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5EDE5] overflow-x-hidden">
      <SiteHeader />

      {/* Héros : photo + filtre Vert d'ici + texture (guide des normes) */}
      <section className="relative text-[#F5EDE5] overflow-hidden">
        <img src="/laurentides-automne.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#536A58]/[0.78]" />
        <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-[0.12]" />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 pt-16 pb-28 lg:pt-28 lg:pb-40 grid gap-10 lg:grid-cols-[1.4fr_1fr] items-center">
          <div>
            <p className="font-display uppercase tracking-widest text-[#CF9163] font-bold text-lg">Buvons les Laurentides</p>
            <h1 className="mt-3 text-5xl sm:text-7xl lg:text-8xl font-extrabold leading-[0.92]">
              Trinquons à notre <span className="text-[#CF9163]">région!</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-[#F5EDE5]/90 max-w-2xl">
              L'association des producteurs de boissons des Laurentides. Bières, vins, cidres, spiritueux et
              hydromels : derrière chaque verre, un producteur passionné.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link to="/producteurs" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-display uppercase text-xl font-bold tracking-wide shadow-lg transition-colors">
                <Compass className="w-5 h-5" /> Découvrir les producteurs
              </Link>
              <Link to="/planifier" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl border-2 border-[#F5EDE5]/70 hover:bg-[#F5EDE5] hover:text-[#536A58] font-display uppercase text-xl font-bold tracking-wide transition-colors">
                <Map className="w-5 h-5" /> Planifier ma tournée
              </Link>
            </div>
          </div>
          <div className="hidden lg:flex justify-center">
            <img src="/SCEAU_SLOGAN_FEUILLEAUTOMNE_2x.png" alt="" className="w-72 h-72 drop-shadow-2xl anim-flotte" />
          </div>
        </div>
      </section>

      <FeaturedEventBanner />

      <main>
        {/* Tuiles */}
        <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-20">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58] text-center">Par où on commence?</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tuiles.map(t => (
              <Link key={t.to} to={t.to}
                    className={`group relative overflow-hidden rounded-3xl ${t.fond} text-[#F5EDE5] p-6 min-h-[300px] flex flex-col shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all`}>
                {t.img ? (
                  <>
                    <img src={t.img} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 group-hover:scale-105 transition-all duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  </>
                ) : (
                  <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-15 group-hover:scale-110 transition-transform duration-700" />
                )}
                <div className="relative flex-1 flex flex-col">
                  <span className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center group-hover:rotate-[-8deg] transition-transform">
                    <t.icon className="w-6 h-6" />
                  </span>
                  <h3 className="mt-5 text-3xl font-bold">{t.titre}</h3>
                  <p className="mt-2 text-[#F5EDE5]/90">{t.texte}</p>
                  <span className="mt-auto pt-6 inline-flex items-center gap-2 font-display uppercase tracking-wide font-bold group-hover:gap-3 transition-all">
                    {t.cta} <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Carte des producteurs */}
      <ProducersMapSection />

      {/* Membres */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-20">
        <div className="text-center">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58]">Nos membres</h2>
          <p className="mt-3 text-lg text-gray-600">{nb} producteurs qui font rayonner les Laurentides, un verre à la fois.</p>
        </div>
      </section>
      {avecLogo.length > 0 && (
        <div className="overflow-hidden pb-4 select-none" aria-hidden="true">
          <div className="anim-defile flex w-max gap-6">
            {[0, 1].map(k => (
              <div key={k} className="flex gap-6">
                {avecLogo.map(p => (
                  <div key={`${k}-${p.id}`} className="bg-white rounded-2xl shadow p-3">
                    <ProducerLogo logoUrl={p.logo_url} producerName={p.name} size="medium" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 pt-8 pb-20 flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/association#membres" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#536A58] hover:bg-[#4B5A43] text-white font-display uppercase text-xl font-bold tracking-wide transition-colors">
          Voir tous les membres
        </Link>
        <Link to="/contact?sujet=Devenir%20membre#ecrire" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl border-2 border-[#536A58] text-[#536A58] hover:bg-[#536A58] hover:text-white font-display uppercase text-xl font-bold tracking-wide transition-colors">
          <Handshake className="w-5 h-5" /> Devenir membre
        </Link>
      </div>
    </div>
  );
}
