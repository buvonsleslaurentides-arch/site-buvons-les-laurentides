import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, Eye, Hammer, ShoppingBag, Network, Ticket, Truck, CalendarDays, Map, Handshake, Mail, ArrowRight, Beer,
} from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { usePageTitle } from '../components/PageHero';
import { useProducers } from '../hooks/useProducers';
import { SITE } from '../lib/site';

const PARCOURS = [
  {
    quand: 'Février 2024',
    titre: 'La naissance',
    texte: 'Des producteurs de boissons des Laurentides décident d\'unir leurs forces. Buvons les Laurentides est née : une seule voix pour faire rayonner les bières, vins, cidres, spiritueux et hydromels d\'ici.',
  },
  {
    quand: 'Puis',
    titre: 'On prend la route',
    texte: 'La buvette mobile débarque dans les festivals, les fêtes municipales et les marchés. Le Passeport invite les gens à se promener d\'une brasserie à l\'autre. D\'année en année, on se déploie sur le territoire.',
  },
  {
    quand: '2026',
    titre: 'Les événements s\'enchaînent',
    texte: 'Festival Bière des Bois, Buvette éphémère à l\'Usine Rolland, Saveurs Laurentiennes au parc national du Mont-Tremblant… et le planificateur de tournées, réalisé avec l\'appui de Tourisme Laurentides.',
  },
  {
    quand: '2027',
    titre: 'Et ce n\'est qu\'un début',
    texte: 'Le Concours de la meilleure bière à l\'érable devient un événement à part entière. La suite? On l\'écrit avec nos membres et nos partenaires.',
  },
];

const VALEURS = [
  { icon: Hammer, titre: 'Le travail', texte: 'Derrière chaque verre, des heures de passion, de patience et de savoir-faire. On le respecte et on le fait connaître.' },
  { icon: ShoppingBag, titre: 'L\'achat local', texte: 'Chaque bouteille achetée ici fait vivre une entreprise d\'ici, des emplois d\'ici et une région qui se tient debout.' },
  { icon: Network, titre: 'La synergie', texte: 'Économie, culture, tourisme : on crée des ponts entre les secteurs, parce qu\'ensemble, on va plus loin.' },
];

const ACTIONS = [
  { to: '/passeport', icon: Ticket, titre: 'Le Passeport', texte: '10 pintes, 10 micros : une invitation à parcourir la région.' },
  { to: '/buvette-mobile', icon: Truck, titre: 'La Buvette mobile', texte: 'Notre vitrine roulante dans les événements du territoire.' },
  { to: '/evenements', icon: CalendarDays, titre: 'Les événements', texte: 'Concours, festivals, pop-ups : là où les Laurentides se rassemblent.' },
  { to: '/planifier', icon: Map, titre: 'Le planificateur', texte: 'Laurence aide les visiteurs à bâtir leur tournée des producteurs.' },
];

export function AssociationPage() {
  usePageTitle("L'association");
  const { producers, loading } = useProducers();
  const nb = loading ? 24 : producers.length;
  const villes = useMemo(() => new Set(producers.map(p => (p.city || '').trim()).filter(Boolean)).size, [producers]);

  return (
    <div className="min-h-screen bg-[#F5EDE5] overflow-x-hidden">
      <SiteHeader />

      {/* Héros */}
      <section className="relative bg-[#536A58] text-[#F5EDE5] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-[0.12]" />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 pt-12 pb-16 lg:py-24">
          <p className="font-display uppercase tracking-widest text-[#CF9163] font-bold text-lg">L'association</p>
          <h1 className="mt-3 text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.95] max-w-5xl">
            Ensemble, on fait <span className="text-[#CF9163]">rayonner le savoir-faire</span> des Laurentides
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-[#F5EDE5]/90 max-w-3xl">
            Depuis février 2024, Buvons les Laurentides réunit les producteurs de boissons de la région. Microbrasseries,
            vignobles, cidreries, distilleries et hydromelleries : une même passion, un même territoire, une seule voix.
          </p>
          <dl className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl">
            {[
              ['Depuis', 'février 2024'],
              [loading ? '–' : String(nb), 'producteurs membres'],
              [loading ? '–' : String(villes), 'municipalités'],
              ['5', 'façons de trinquer'],
            ].map(([chiffre, label]) => (
              <div key={label} className="rounded-2xl bg-white/10 border border-white/15 p-4">
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="block font-display text-4xl font-bold leading-none">{chiffre}</span>
                  <span className="block mt-1 font-display uppercase tracking-wide font-semibold text-[#F5EDE5]/85">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <main>
        {/* Mission & vision */}
        <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 grid gap-6 lg:grid-cols-2">
          <article className="relative overflow-hidden rounded-3xl bg-[#CF9163] text-white p-8 sm:p-10 shadow-xl">
            <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-20" />
            <div className="relative">
              <span className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center"><Sparkles className="w-7 h-7" /></span>
              <p className="mt-6 font-display uppercase tracking-widest font-bold text-white/85">Notre mission</p>
              <h2 className="mt-1 text-4xl sm:text-5xl font-extrabold">Mettre en valeur le savoir-faire de nos producteurs</h2>
              <p className="mt-4 text-lg text-white/90">
                Faire connaître celles et ceux qui brassent, vinifient, distillent et fermentent dans la région, et
                créer des occasions de les rencontrer : au comptoir, dans les festivals, sur la route.
              </p>
            </div>
          </article>
          <article className="relative overflow-hidden rounded-3xl bg-[#3C3C3C] text-[#F5EDE5] p-8 sm:p-10 shadow-xl">
            <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-10" />
            <div className="relative">
              <span className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center"><Eye className="w-7 h-7 text-[#CF9163]" /></span>
              <p className="mt-6 font-display uppercase tracking-widest font-bold text-[#CF9163]">Notre vision</p>
              <h2 className="mt-1 text-4xl sm:text-5xl font-extrabold">Des Laurentides qui n'ont rien à envier à personne</h2>
              <p className="mt-4 text-lg text-[#F5EDE5]/90">
                Faire des Laurentides un territoire reconnu pour la qualité et l'excellence de ses producteurs, à la
                hauteur de n'importe quelle autre région.
              </p>
            </div>
          </article>
        </section>

        {/* Valeurs */}
        <section className="relative bg-white/60 border-y border-[#536A58]/10">
          <div aria-hidden="true" className="absolute inset-0 topo-vert opacity-[0.12] pointer-events-none" />
          <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
            <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58] text-center">Nos valeurs</h2>
            <p className="mt-3 text-center text-lg text-gray-600">Ce qui nous guide, verre après verre.</p>
            <div className="mt-14 grid gap-12 md:gap-6 md:grid-cols-3">
              {VALEURS.map(({ icon: Icon, titre, texte }, i) => (
                <div key={titre} className="group relative bg-white rounded-3xl shadow-lg p-8 pt-12 text-center hover:-translate-y-1 hover:shadow-2xl transition-all">
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 rounded-2xl bg-[#536A58] text-[#F5EDE5] flex items-center justify-center shadow-lg group-hover:rotate-[-8deg] transition-transform">
                    <Icon className="w-8 h-8" />
                  </span>
                  <p className="font-display text-[#CF9163] text-xl font-bold">0{i + 1}</p>
                  <h3 className="mt-1 text-3xl font-bold text-[#536A58]">{titre}</h3>
                  <p className="mt-3 text-gray-700">{texte}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Parcours */}
        <section className="max-w-5xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58] text-center">Notre parcours</h2>
          <p className="mt-3 text-center text-lg text-gray-600">D'année en année, on se déploie sur le territoire.</p>
          <ol className="mt-12 relative border-l-4 border-[#CF9163]/40 ml-4 sm:ml-8 space-y-10">
            {PARCOURS.map(e => (
              <li key={e.titre} className="relative pl-8 sm:pl-12">
                <span className="absolute -left-[14px] top-1 w-6 h-6 rounded-full bg-[#CF9163] border-4 border-[#F5EDE5]" />
                <p className="font-display uppercase tracking-widest font-bold text-[#9C4614]">{e.quand}</p>
                <div className="mt-2 bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition-shadow">
                  <h3 className="text-3xl font-bold text-[#536A58]">{e.titre}</h3>
                  <p className="mt-2 text-gray-700 text-lg">{e.texte}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Ce qu'on fait */}
        <section className="relative bg-[#4B5A43] text-[#F5EDE5] overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-10" />
          <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
            <h2 className="text-4xl sm:text-5xl font-extrabold text-center">Ce qu'on fait pour la région</h2>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ACTIONS.map(({ to, icon: Icon, titre, texte }) => (
                <Link key={to} to={to} className="group rounded-2xl bg-white/10 border border-white/15 p-6 hover:bg-white/15 hover:-translate-y-1 transition-all">
                  <Icon className="w-10 h-10 text-[#CF9163] group-hover:rotate-[-8deg] transition-transform" />
                  <h3 className="mt-4 text-2xl font-bold">{titre}</h3>
                  <p className="mt-2 text-[#F5EDE5]/85">{texte}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-display uppercase tracking-wide font-bold text-[#CF9163] group-hover:gap-3 transition-all">
                    En savoir plus <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              ))}
            </div>
            <div className="mt-8 rounded-2xl bg-[#CF9163] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <Beer className="w-12 h-12 flex-shrink-0" />
              <div>
                <h3 className="text-2xl sm:text-3xl font-bold">Et même notre propre bière!</h3>
                <p className="mt-1 text-white/90">
                  L'association a sa West Coast IPA sans alcool, pour trinquer aux Laurentides en toute occasion.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Membres */}
        <section id="membres" className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 scroll-mt-24">
          <div className="relative overflow-hidden rounded-3xl bg-white shadow-xl p-8 sm:p-12 grid gap-8 md:grid-cols-[auto_1fr_auto] items-center">
            <p className="font-display text-7xl sm:text-8xl font-extrabold text-[#CF9163] leading-none">{nb}</p>
            <div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#536A58]">Producteurs membres, et ça grandit</h2>
              <p className="mt-2 text-lg text-gray-700">
                Microbrasseries, vignobles, cidreries, distilleries et hydromelleries, répartis aux quatre coins des
                Laurentides. Découvrez-les tous, avec leurs heures, leur adresse et leurs produits.
              </p>
            </div>
            <Link to="/producteurs" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#536A58] hover:bg-[#4B5A43] text-white font-display uppercase text-xl font-bold tracking-wide transition-colors whitespace-nowrap">
              Découvrir nos membres <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </section>

        {/* Devenir membre */}
        <section id="devenir-membre" className="relative bg-[#9C4614] text-white overflow-hidden scroll-mt-20">
          <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-10" />
          <div className="relative max-w-5xl mx-auto px-4 lg:px-8 py-16 lg:py-20 text-center">
            <Handshake className="w-14 h-14 text-[#F5EDE5] mx-auto" />
            <h2 className="mt-4 text-4xl sm:text-6xl font-extrabold">Joignez le mouvement</h2>
            <p className="mt-4 text-lg sm:text-xl text-white/90 max-w-3xl mx-auto">
              Vous produisez de la bière, du vin, du cidre, des spiritueux ou de l'hydromel dans les Laurentides?
              Devenez membre : visibilité sur la carte et dans le planificateur, participation au Passeport et aux
              événements, et un réseau de producteurs passionnés.
            </p>
            <a
              href={`mailto:${SITE.courriel}?subject=${encodeURIComponent('Devenir membre de Buvons les Laurentides')}`}
              className="mt-8 inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#F5EDE5] text-[#9C4614] hover:bg-white font-display uppercase text-xl font-bold tracking-wide transition-colors"
            >
              <Mail className="w-5 h-5" /> Devenir membre
            </a>
            <p className="mt-6 text-sm text-white/75">
              Partenaire, municipalité ou commanditaire? <Link to="/contact" className="underline underline-offset-2 font-semibold">Écrivez-nous</Link>, on aime les belles collaborations.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
