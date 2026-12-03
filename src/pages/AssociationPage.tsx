import { Link } from 'react-router-dom';
import { Truck, Handshake, Sparkles, Mail } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { PageHero, usePageTitle } from '../components/PageHero';
import { ProducerGrid } from '../components/ProducerGrid';
import { useProducers } from '../hooks/useProducers';
import { SITE } from '../lib/site';

export function AssociationPage() {
  usePageTitle("L'association");
  const { producers, loading } = useProducers();

  return (
    <div className="min-h-screen bg-[#F5EDE5]">
      <SiteHeader />
      <PageHero titre="L'association" sousTitre="Derrière chaque verre, un producteur passionné" />

      <main className="max-w-5xl mx-auto px-4 lg:px-8 py-10 lg:py-16 space-y-14">
        <section id="mission" className="bg-white rounded-3xl shadow-lg p-6 sm:p-10 scroll-mt-28">
          <h2 className="text-2xl lg:text-3xl font-extrabold text-[#536A58] mb-4">Notre mission</h2>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p>
              Buvons les Laurentides réunit les producteurs de boissons de la région : microbrasseries, vignobles,
              cidreries, distilleries et hydromelleries. Plus qu'une association, c'est un mouvement dédié à la
              célébration du savoir-faire local et du terroir des Laurentides.
            </p>
            <p>
              Notre mission : faire rayonner l'excellence de nos producteurs et créer des liens entre les acteurs
              de la région. Festivals, concours, buvette mobile, Passeport et carte des producteurs : autant de
              façons de rendre l'expérience des saveurs de la région accessible et vivante.
            </p>
          </div>
        </section>

        <section id="buvette" className="grid gap-6 md:grid-cols-2 scroll-mt-28">
          <div className="bg-white rounded-3xl shadow-lg p-6 sm:p-8">
            <Truck className="w-9 h-9 text-[#CF9163] mb-3" />
            <h2 className="text-xl font-extrabold text-[#536A58]">La buvette mobile</h2>
            <p className="text-gray-700 mt-2 leading-relaxed">
              Notre buvette mobile se déplace dans les événements de la région pour faire découvrir les produits
              de nos membres. Vous organisez un événement? Écrivez-nous.
            </p>
            <Link to="/buvette-mobile" className="inline-block mt-4 font-bold text-[#9C4614] underline underline-offset-2">
              Découvrir la buvette et la réserver
            </Link>
          </div>
          <div className="bg-white rounded-3xl shadow-lg p-6 sm:p-8">
            <Sparkles className="w-9 h-9 text-[#CF9163] mb-3" />
            <h2 className="text-xl font-extrabold text-[#536A58]">Notre bière sans alcool</h2>
            <p className="text-gray-700 mt-2 leading-relaxed">
              L'association a sa propre bière : une West Coast IPA sans alcool, pour trinquer aux Laurentides
              en toute occasion.
            </p>
          </div>
        </section>

        <section id="membres" aria-labelledby="titre-membres" className="scroll-mt-28">
          <h2 id="titre-membres" className="text-2xl lg:text-3xl font-extrabold text-[#536A58] mb-2">Nos membres</h2>
          <p className="text-gray-600 mb-6">{loading ? '…' : `${producers.length} producteurs passionnés.`}</p>
          <ProducerGrid producers={producers} loading={loading} />
        </section>

        <section id="devenir-membre" className="bg-gradient-to-br from-[#536A58] to-[#3C3C3C] rounded-3xl shadow-lg p-6 sm:p-10 text-white scroll-mt-28">
          <Handshake className="w-10 h-10 text-[#CF9163] mb-3" />
          <h2 className="text-2xl lg:text-3xl font-extrabold">Devenir membre</h2>
          <p className="text-white/85 mt-3 max-w-2xl leading-relaxed">
            Vous produisez de la bière, du vin, du cidre, des spiritueux ou de l'hydromel dans les Laurentides?
            Joignez-vous à l'association : visibilité sur la carte et dans le planificateur de tournées, participation
            au Passeport et aux événements, et un réseau de producteurs passionnés.
          </p>
          <a
            href={`mailto:${SITE.courriel}?subject=${encodeURIComponent('Devenir membre de Buvons les Laurentides')}`}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-extrabold transition-colors"
          >
            <Mail className="w-5 h-5" /> Nous écrire pour adhérer
          </a>
        </section>
      </main>
    </div>
  );
}
