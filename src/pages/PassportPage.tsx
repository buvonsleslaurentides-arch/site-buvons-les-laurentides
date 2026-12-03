import { Link } from 'react-router-dom';
import { ShoppingBag, Car, Stamp, PartyPopper, Map, ArrowDown, Instagram, Heart } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { usePageTitle } from '../components/PageHero';
import { PassportCard3D } from '../components/PassportCard3D';
import { CarnetDeRoute } from '../components/CarnetDeRoute';
import { useProducers } from '../hooks/useProducers';
import { SITE } from '../lib/site';

const ETAPES = [
  {
    icon: ShoppingBag,
    titre: 'Procure-toi ton passeport',
    texte: '50 $ plus taxes, en vente directement dans les brasseries participantes. Le plus dur est fait.',
  },
  {
    icon: Car,
    titre: 'Prends la route',
    texte: 'Choisis tes 10 arrêts parmi les brasseries participantes. Avec un conducteur désigné : c\'est lui, le vrai héros de l\'histoire.',
  },
  {
    icon: Stamp,
    titre: 'Une pinte, un poinçon',
    texte: 'À chaque brasserie, on poinçonne ta carte. Maximum une pinte par endroit : le but, c\'est de voyager!',
  },
  {
    icon: PartyPopper,
    titre: 'Dixième pinte, tirage!',
    texte: 'Le centre de la carte se poinçonne à la dixième. Publie une photo en nous identifiant pour courir la chance de gagner un panier-cadeau.',
  },
];

const FAQ = [
  {
    q: 'Je peux prendre deux pintes au même endroit?',
    r: 'Sur le passeport, c\'est une pinte par brasserie, maximum. Personne ne t\'empêche d\'en commander une deuxième… mais celle-là, c\'est ta tournée.',
  },
  {
    q: 'C\'est quelle bière, ma pinte?',
    r: 'Les produits offerts peuvent varier d\'une brasserie à l\'autre. Les modalités complètes sont accessibles avec le code QR au verso de la carte.',
  },
  {
    q: 'Où est-ce que je l\'achète?',
    r: 'Directement dans les brasseries participantes, listées plus bas. Passe en prendre un lors de ton prochain arrêt : ta première pinte t\'attend sur place.',
  },
  {
    q: 'J\'ai fini! Je fais quoi?',
    r: `Bravo! Publie une photo de ta carte complétée sur les réseaux sociaux en identifiant ${SITE.nom}. Tu participes au tirage annuel d'un panier-cadeau de produits des membres.`,
  },
  {
    q: 'À quoi sert l\'argent du passeport?',
    r: 'Le Passeport finance directement l\'association et la promotion des producteurs et du savoir-faire des Laurentides. Tu trinques, et en plus tu fais une bonne action.',
  },
  {
    q: 'Et pour revenir à la maison?',
    r: 'Conducteur désigné, transport collectif, taxi ou dodo sur place : on veut te revoir pour la prochaine tournée!',
  },
];

export function PassportPage() {
  usePageTitle('Passeport');
  const { producers, loading } = useProducers(true);
  const nb = loading ? 14 : producers.length;

  return (
    <div className="min-h-screen bg-[#F5EDE5] overflow-x-hidden">
      <SiteHeader />

      {/* Héros */}
      <section className="relative bg-[#536A58] text-[#F5EDE5] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-[0.12]" />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 pt-12 pb-16 lg:py-24 grid gap-12 lg:grid-cols-2 items-center">
          <div>
            <p className="font-display uppercase tracking-widest text-[#CF9163] font-bold text-lg">Le Passeport Buvons les Laurentides</p>
            <h1 className="mt-3 text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.95]">
              Découvre les Laurentides <span className="text-[#CF9163]">pinte par pinte</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-[#F5EDE5]/90 max-w-xl">
              Une carte, dix brasseries de ton choix, dix pintes, et une région pleine de montagnes, de lacs et de
              brasseurs passionnés. Le road trip le plus rafraîchissant des Laurentides.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <a href="#carnet" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-display uppercase text-xl font-bold tracking-wide shadow-lg transition-colors">
                Voir les {nb} brasseries <ArrowDown className="w-5 h-5" />
              </a>
              <Link to="/planifier" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl border-2 border-[#F5EDE5]/60 hover:bg-[#F5EDE5] hover:text-[#536A58] font-display uppercase text-xl font-bold tracking-wide transition-colors">
                <Map className="w-5 h-5" /> Planifier ma tournée
              </Link>
            </div>
          </div>
          <div className="px-4 sm:px-8">
            <PassportCard3D />
          </div>
        </div>
      </section>

      {/* Bandeau défilant */}
      <div className="bg-[#CF9163] text-white py-4 overflow-hidden select-none" aria-label="10 pintes, 10 micros, 1 passeport">
        <div className="anim-defile flex w-max gap-10 whitespace-nowrap font-display uppercase text-2xl sm:text-3xl font-bold tracking-wide" aria-hidden="true">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-10">
              {['10 pintes', '10 micros', '1 passeport', `${nb} brasseries au choix`, '50 $ + tx', 'Trinquons à notre région!'].map(t => (
                <span key={t} className="flex items-center gap-10">{t}<span className="text-[#F5EDE5]/60">✦</span></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <main>
        {/* Comment ça marche */}
        <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58] text-center">Comment ça marche?</h2>
          <p className="text-center text-gray-600 mt-3 text-lg">Quatre étapes. Aucune n'est compliquée. Promis.</p>
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ETAPES.map(({ icon: Icon, titre, texte }, i) => (
              <li key={titre} className="relative bg-white rounded-2xl shadow-lg p-6 pt-10 hover:-translate-y-1 hover:shadow-2xl transition-all">
                <span className="absolute -top-6 left-6 w-14 h-14 rounded-full bg-[#536A58] text-[#F5EDE5] flex items-center justify-center font-display text-3xl font-bold shadow-lg">
                  {i + 1}
                </span>
                <Icon className="w-9 h-9 text-[#CF9163]" />
                <h3 className="mt-3 text-2xl font-bold text-[#536A58]">{titre}</h3>
                <p className="mt-2 text-gray-700">{texte}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Carnet de route */}
        <section id="carnet" className="relative bg-white/60 border-y border-[#536A58]/10 scroll-mt-20">
          <div aria-hidden="true" className="absolute inset-0 topo-vert opacity-[0.12] pointer-events-none" />
          <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
            <div className="max-w-3xl">
              <p className="font-display uppercase tracking-widest text-[#9C4614] font-bold text-lg">Ton carnet de route</p>
              <h2 className="mt-2 text-4xl sm:text-5xl font-extrabold text-[#536A58]">Les {nb} brasseries participantes</h2>
              <p className="mt-3 text-lg text-gray-700">
                C'est aussi là que tu achètes ton passeport. Coche celles que tu as visitées pour suivre ta progression,
                et ouvre leur fiche pour les heures d'ouverture et l'adresse.
              </p>
            </div>
            <div className="mt-10">
              <CarnetDeRoute producers={producers} loading={loading} />
            </div>
          </div>
        </section>

        {/* Laurence */}
        <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
          <div className="relative overflow-hidden rounded-3xl bg-[#4B5A43] text-[#F5EDE5] p-8 sm:p-12 grid gap-8 md:grid-cols-[auto_1fr] items-center">
            <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-10" />
            <img src="/SCEAU_SLOGAN_FEUILLEAUTOMNE_2x.png" alt="" className="relative w-32 h-32 sm:w-40 sm:h-40 hover:rotate-12 transition-transform duration-500" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-extrabold">Pas envie de planifier? Laurence s'en occupe.</h2>
              <p className="mt-3 text-lg text-[#F5EDE5]/90 max-w-2xl">
                Notre guide te bâtit une tournée selon ton point de départ et ton temps. Active l'option
                « Passeport » et elle ne te proposera que des brasseries participantes.
              </p>
              <Link to="/planifier" className="mt-6 inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-display uppercase text-xl font-bold tracking-wide transition-colors">
                <Map className="w-5 h-5" /> Créer ma tournée
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-4 lg:px-8 pb-16 lg:pb-24">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58] text-center">Les questions qu'on nous pose au comptoir</h2>
          <div className="mt-10 space-y-3">
            {FAQ.map(({ q, r }) => (
              <details key={q} className="group bg-white rounded-2xl shadow p-5 sm:p-6 open:shadow-lg">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-bold text-lg text-[#536A58]">
                  {q}
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#F5EDE5] text-[#9C4614] flex items-center justify-center text-xl transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-gray-700 leading-relaxed">{r}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Appel final */}
        <section className="relative bg-[#9C4614] text-white overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-10" />
          <div className="relative max-w-5xl mx-auto px-4 lg:px-8 py-16 lg:py-20 text-center">
            <h2 className="text-4xl sm:text-6xl font-extrabold">Prêt·e à trinquer?</h2>
            <p className="mt-4 text-lg sm:text-xl text-white/90 max-w-2xl mx-auto">
              Ton passeport t'attend dans l'une des {nb} brasseries participantes. Montre-nous ta tournée avec
              <strong> {SITE.hashtag}</strong>!
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <a href="#carnet" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#F5EDE5] text-[#9C4614] font-display uppercase text-xl font-bold tracking-wide hover:bg-white transition-colors">
                Trouver une brasserie
              </a>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl border-2 border-white/70 hover:bg-white hover:text-[#9C4614] font-display uppercase text-xl font-bold tracking-wide transition-colors">
                <Instagram className="w-5 h-5" /> Suivre sur Instagram
              </a>
            </div>
            <p className="mt-10 text-sm text-white/75 flex items-center justify-center gap-2">
              <Heart className="w-4 h-4" /> Chaque passeport aide à financer l'association et la promotion de nos producteurs.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
