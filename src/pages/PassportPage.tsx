import { Link } from 'react-router-dom';
import { Beer, Map, Gift, Mail } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { PageHero, usePageTitle } from '../components/PageHero';
import { ProducerGrid } from '../components/ProducerGrid';
import { useProducers } from '../hooks/useProducers';
import { SITE } from '../lib/site';

export function PassportPage() {
  usePageTitle('Passeport');
  const { producers, loading } = useProducers(true);

  return (
    <div className="min-h-screen bg-[#F5EDE5]">
      <SiteHeader />
      <PageHero titre="Le Passeport Buvons les Laurentides" sousTitre="10 pintes, 10 microbrasseries de votre choix" />

      <main className="max-w-5xl mx-auto px-4 lg:px-8 py-10 lg:py-16 space-y-14">
        <section className="bg-white rounded-3xl shadow-lg p-6 sm:p-10">
          <p className="text-lg text-[#3C3C3C] leading-relaxed">
            Le Passeport est une invitation à découvrir la richesse brassicole de la région, une pinte à la fois.
            Pensé comme un parcours gourmand, il encourage la découverte des producteurs locaux, le tourisme de
            proximité et les rencontres avec celles et ceux qui font vibrer le territoire.
          </p>

          <div className="grid gap-5 sm:grid-cols-3 mt-8">
            {[
              { icon: Beer, titre: '10 pintes', texte: 'À déguster dans 10 brasseries participantes, une pinte maximum par établissement.' },
              { icon: Map, titre: 'Votre parcours', texte: 'Choisissez vos arrêts parmi les brasseries membres, ou laissez Laurence planifier votre tournée.' },
              { icon: Gift, titre: 'Un tirage annuel', texte: `Passeport complété? Partagez votre expérience en identifiant ${SITE.nom} pour courir la chance de gagner un panier-cadeau de produits des membres.` },
            ].map(({ icon: Icon, titre, texte }) => (
              <div key={titre} className="rounded-2xl bg-[#F5EDE5] p-5">
                <Icon className="w-8 h-8 text-[#CF9163] mb-3" />
                <p className="font-extrabold text-[#536A58]">{titre}</p>
                <p className="text-sm text-gray-600 mt-1">{texte}</p>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-600 mt-8">
            En plus d'offrir une belle expérience aux amateurs de bière, le Passeport contribue directement au
            financement de l'association et à la promotion du savoir-faire des Laurentides.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            <a
              href={`mailto:${SITE.courriel}?subject=${encodeURIComponent('Passeport Buvons les Laurentides')}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-extrabold transition-colors"
            >
              <Mail className="w-5 h-5" /> Se procurer le Passeport
            </a>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border-2 border-[#536A58] text-[#536A58] font-extrabold hover:bg-[#536A58] hover:text-white transition-colors"
            >
              <Map className="w-5 h-5" /> Planifier ma tournée
            </Link>
          </div>
        </section>

        <section aria-labelledby="participants">
          <h2 id="participants" className="text-2xl lg:text-3xl font-extrabold text-[#536A58] mb-2">Les brasseries participantes</h2>
          <p className="text-gray-600 mb-6">{loading ? '…' : `${producers.length} brasseries acceptent le Passeport.`}</p>
          <ProducerGrid producers={producers} loading={loading} />
        </section>
      </main>
    </div>
  );
}
