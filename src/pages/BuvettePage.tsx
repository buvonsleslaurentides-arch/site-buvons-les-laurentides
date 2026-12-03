import { Truck, Store, Landmark, PartyPopper, Briefcase, ShoppingBasket, Beer, Users, Sparkles, MessageSquare, Phone, Mail, ArrowDown, Check } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { usePageTitle } from '../components/PageHero';
import { BuvetteForm } from '../components/BuvetteForm';
import { IMAGES } from '../lib/images';
import { SITE } from '../lib/site';

const POUR_QUI = [
  { icon: Landmark, titre: 'Municipalités et MRC', texte: 'Fête nationale, fête de la famille, inauguration : offrez à vos citoyens un bar qui goûte la région.' },
  { icon: PartyPopper, titre: 'Festivals et organisateurs', texte: 'On s\'installe, on sert, on fait jaser. Vous, vous gérez la scène.' },
  { icon: Briefcase, titre: 'Entreprises', texte: 'Party de bureau, lancement, congrès : un 5 à 7 qui sort de l\'ordinaire, sans quitter les Laurentides.' },
  { icon: ShoppingBasket, titre: 'Marchés et événements privés', texte: 'Marchés publics, rassemblements, grandes fêtes : la buvette attire les curieux comme les épicuriens.' },
];

const INCLUS = [
  { icon: Beer, titre: 'Les produits d\'ici', texte: 'Une sélection de nos membres : bières, cidres, vins, spiritueux, et des options sans alcool.' },
  { icon: Users, titre: 'Le service', texte: 'Une équipe qui connaît ses produits et qui aime en parler. Service professionnel, sourire inclus.' },
  { icon: Sparkles, titre: 'L\'ambiance', texte: 'Une roulotte vintage qui attire l\'œil, et de l\'animation possible pour faire découvrir les saveurs de la région.' },
  { icon: MessageSquare, titre: 'Notre IPA sans alcool', texte: 'L\'association a sa propre West Coast IPA sans alcool. Parfaite pour le conducteur désigné… et pour les autres.' },
];

const ETAPES = [
  { titre: 'Vous nous écrivez', texte: 'Remplissez le formulaire plus bas ou appelez-nous. Dates, lieu, type d\'événement : c\'est tout ce qu\'il faut pour commencer.' },
  { titre: 'On jase de votre événement', texte: 'Formule, produits, horaire, logistique : on bâtit ensemble l\'offre qui colle à votre monde.' },
  { titre: 'On arrive, on sert, on trinque', texte: 'Le jour J, la buvette débarque. Vos invités découvrent la région, un verre à la fois.' },
];

const VUE = [
  'Festival Bière des Bois',
  'Festival Brasse tes Laurentides',
  'Festi-Bière Mont-Blanc',
  'Fêtes de la Saint-Jean',
  'Foires gourmandes de Lac-Supérieur',
  'Parc national du Mont-Tremblant',
  'Buvette éphémère à l\'Usine Rolland',
  'Apéros de l\'Usine Rolland',
  'Hors-piste',
];

const FAQ = [
  { q: 'Vous allez où, exactement?', r: 'Partout dans la région des Laurentides. La roulotte se déplace, le kiosque aussi. Écrivez-nous avec le lieu de votre événement et on regarde ça ensemble.' },
  { q: 'Qu\'est-ce que vous servez?', r: 'Des produits de nos membres, producteurs des Laurentides : bières, cidres, vins, spiritueux et options sans alcool. La sélection s\'ajuste selon votre événement.' },
  { q: 'Mon événement est à l\'intérieur. C\'est possible?', r: 'Oui! C\'est exactement le rôle de notre formule kiosque et bar intérieur : salons, congrès, soirées thématiques, événements corporatifs.' },
  { q: 'Et le permis d\'alcool, comment ça fonctionne?', r: 'Chaque événement a sa propre démarche, selon son type. Dans la majorité des cas, on fonctionne avec un permis de réunion, délivré pour l\'événement. Comme ces démarches prennent un certain temps, mieux vaut nous écrire un peu d\'avance.' },
  { q: 'Il faut réserver longtemps d\'avance?', r: 'Plus tôt, c\'est mieux : il faut prévoir le temps des démarches pour le permis d\'alcool, et l\'été, la roulotte est très demandée. Envoyez votre demande dès que vous avez une date.' },
  { q: 'Une demande, ça m\'engage à quoi?', r: 'À rien du tout. On vous contacte pour comprendre votre événement et vous proposer une formule. Ensuite, c\'est vous qui décidez.' },
];

export function BuvettePage() {
  usePageTitle('Buvette mobile');

  return (
    <div className="min-h-screen bg-[#F5EDE5] overflow-x-hidden">
      <SiteHeader />

      {/* Héros */}
      <section className="relative bg-[#536A58] text-[#F5EDE5] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-[0.12]" />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 pt-12 pb-20 lg:py-24 grid gap-14 lg:grid-cols-2 items-center">
          <div>
            <p className="font-display uppercase tracking-widest text-[#CF9163] font-bold text-lg">La Buvette mobile Buvons les Laurentides</p>
            <h1 className="mt-3 text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.95]">
              Le bar le plus local en ville. <span className="text-[#CF9163]">Et il roule.</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-[#F5EDE5]/90 max-w-xl">
              Notre roulotte vintage transformée en bar et nos kiosques intérieurs apportent les saveurs des Laurentides à vos
              festivals, fêtes municipales et événements d'entreprise. Une vitrine roulante du terroir d'ici!
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <a href="#reserver" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-display uppercase text-xl font-bold tracking-wide shadow-lg transition-colors">
                Réserver la buvette
              </a>
              <a href="#formules" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl border-2 border-[#F5EDE5]/60 hover:bg-[#F5EDE5] hover:text-[#536A58] font-display uppercase text-xl font-bold tracking-wide transition-colors">
                Voir les formules <ArrowDown className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Collage photo */}
          <div className="relative h-[420px] sm:h-[500px]">
            <img src={IMAGES.buvetteRoulotte} alt="La roulotte verte de la buvette mobile, avec le logo Buvons les Laurentides"
                 className="absolute right-0 top-0 w-[72%] h-[88%] object-cover rounded-2xl shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500" />
            <figure className="absolute left-0 bottom-0 w-[58%] bg-white p-2.5 pb-9 rounded-md shadow-2xl -rotate-6 hover:rotate-[-2deg] transition-transform duration-500">
              <img src={IMAGES.buvetteFenetre} alt="Service au comptoir de la buvette mobile" className="w-full aspect-[3/2] object-cover rounded-sm" />
              <figcaption className="absolute bottom-2 left-0 right-0 text-center font-display uppercase text-[#536A58] font-bold">Santé!</figcaption>
            </figure>
            <div aria-hidden="true" className="absolute -top-3 left-6 sm:left-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#CF9163] text-white flex flex-col items-center justify-center text-center shadow-xl -rotate-12 border-4 border-[#F5EDE5] anim-flotte">
              <span className="font-display uppercase text-lg sm:text-xl font-bold leading-none">100 %</span>
              <span className="font-display uppercase text-sm sm:text-base font-bold leading-tight">Laurentides</span>
            </div>
          </div>
        </div>
      </section>

      {/* Bandeau défilant */}
      <div className="bg-[#CF9163] text-white py-4 overflow-hidden select-none" aria-hidden="true">
        <div className="anim-defile flex w-max gap-10 whitespace-nowrap font-display uppercase text-2xl sm:text-3xl font-bold tracking-wide">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-10">
              {['Festivals', 'Fêtes municipales', 'Marchés publics', 'Événements corporatifs', 'Salons et congrès', 'Bières', 'Cidres', 'Vins', 'Sans alcool'].map(t => (
                <span key={t} className="flex items-center gap-10">{t}<span className="text-[#F5EDE5]/60">✦</span></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <main>
        {/* Formules */}
        <section id="formules" className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 scroll-mt-20">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58] text-center">Deux façons de faire couler les saveurs</h2>
          <p className="text-center text-gray-600 mt-3 text-lg">Dehors sous le soleil ou dedans au chaud : on s'adapte.</p>
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {[
              {
                icon: Truck, tag: 'Extérieur', titre: 'La Buvette mobile', img: IMAGES.buvetteService,
                alt: 'La buvette mobile en service lors d\'un événement extérieur',
                texte: 'Une roulotte vintage au look unique, transformée en bar et équipée pour le service de boissons, qui se déplace partout dans la région.',
                points: ['Festivals et fêtes municipales', 'Marchés publics', 'Événements corporatifs extérieurs', 'Un décor qui attire les curieux comme les épicuriens'],
              },
              {
                icon: Store, tag: 'Intérieur', titre: 'Kiosques et bars intérieurs', img: IMAGES.kiosqueInterieur,
                alt: 'Le kiosque intérieur Buvons les Laurentides avec les produits des membres',
                texte: 'Une formule flexible et élégante pour vos événements à l\'intérieur, qui met en valeur les producteurs de la région dans une ambiance chaleureuse.',
                points: ['Salons et congrès', 'Soirées thématiques', 'Partys et événements d\'entreprise', 'Animation possible'],
              },
            ].map(f => (
              <article key={f.titre} className="group bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-2xl transition-all">
                <div className="relative aspect-[3/2] overflow-hidden">
                  <img src={f.img} alt={f.alt} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <span className="absolute top-4 left-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#536A58] text-[#F5EDE5] font-display uppercase font-bold tracking-wide">
                    <f.icon className="w-5 h-5" /> {f.tag}
                  </span>
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col">
                  <h3 className="text-3xl font-bold text-[#536A58]">{f.titre}</h3>
                  <p className="mt-3 text-gray-700 text-lg">{f.texte}</p>
                  <ul className="mt-5 space-y-2">
                    {f.points.map(p => (
                      <li key={p} className="flex gap-3 text-gray-700">
                        <Check className="w-5 h-5 text-[#CF9163] flex-shrink-0 mt-0.5" /> {p}
                      </li>
                    ))}
                  </ul>
                  <a href="#reserver" className="mt-auto pt-6 inline-flex items-center gap-2 font-display uppercase text-lg font-bold text-[#9C4614] hover:gap-3 transition-all">
                    Je veux cette formule →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Pour qui */}
        <section className="relative bg-[#4B5A43] text-[#F5EDE5] overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-10" />
          <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
            <h2 className="text-4xl sm:text-5xl font-extrabold text-center">Pour qui?</h2>
            <p className="text-center text-[#F5EDE5]/80 mt-3 text-lg">Pour tous ceux qui rassemblent du monde dans les Laurentides.</p>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {POUR_QUI.map(({ icon: Icon, titre, texte }) => (
                <div key={titre} className="rounded-2xl bg-white/10 border border-white/15 p-6 hover:bg-white/15 hover:-translate-y-1 transition-all">
                  <Icon className="w-10 h-10 text-[#CF9163]" />
                  <h3 className="mt-4 text-2xl font-bold">{titre}</h3>
                  <p className="mt-2 text-[#F5EDE5]/85">{texte}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Ce qu'on apporte */}
        <section className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] items-center">
            <div className="relative">
              <img src={IMAGES.buvetteFenetre} alt="Un membre de l'équipe sert au comptoir de la roulotte" loading="lazy"
                   className="w-full aspect-[3/2] object-cover rounded-3xl shadow-2xl" />
              <div className="absolute -bottom-6 -right-2 sm:-right-6 bg-[#CF9163] text-white rounded-2xl px-6 py-4 shadow-xl rotate-3">
                <p className="font-display uppercase text-2xl font-bold leading-none">Derrière chaque verre,</p>
                <p className="font-display uppercase text-2xl font-bold leading-none mt-1">un producteur passionné</p>
              </div>
            </div>
            <div>
              <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58]">Ce qu'on apporte avec nous</h2>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                {INCLUS.map(({ icon: Icon, titre, texte }) => (
                  <div key={titre}>
                    <span className="w-12 h-12 rounded-xl bg-[#536A58] text-[#F5EDE5] flex items-center justify-center"><Icon className="w-6 h-6" /></span>
                    <h3 className="mt-3 text-2xl font-bold text-[#536A58]">{titre}</h3>
                    <p className="mt-1 text-gray-700">{texte}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Où on l'a vue */}
        <section className="bg-white/60 border-y border-[#536A58]/10">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12 text-center">
            <p className="font-display uppercase tracking-widest text-[#9C4614] font-bold text-lg">On l'a vue à…</p>
            <ul className="mt-5 flex flex-wrap justify-center gap-3">
              {VUE.map(v => (
                <li key={v} className="px-5 py-2.5 rounded-full bg-[#536A58] text-[#F5EDE5] font-display uppercase font-bold tracking-wide text-lg hover:bg-[#CF9163] hover:-rotate-2 transition-all">
                  {v}
                </li>
              ))}
              <li className="px-5 py-2.5 rounded-full border-2 border-dashed border-[#536A58] text-[#536A58] font-display uppercase font-bold tracking-wide text-lg hover:bg-[#CF9163] hover:border-[#CF9163] hover:text-white hover:rotate-2 transition-all">
                Et bien d'autres!
              </li>
            </ul>
          </div>
        </section>

        {/* Comment ça marche */}
        <section className="max-w-6xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58] text-center">Réserver, c'est simple</h2>
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {ETAPES.map((e, i) => (
              <li key={e.titre} className="relative bg-white rounded-2xl shadow-lg p-6 pt-10">
                <span className="absolute -top-6 left-6 w-14 h-14 rounded-full bg-[#CF9163] text-white flex items-center justify-center font-display text-3xl font-bold shadow-lg">{i + 1}</span>
                <h3 className="text-2xl font-bold text-[#536A58]">{e.titre}</h3>
                <p className="mt-2 text-gray-700">{e.texte}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Formulaire */}
        <section id="reserver" className="relative bg-[#536A58] scroll-mt-20 overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-10" />
          <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 grid gap-10 lg:grid-cols-[1fr_2fr] items-start">
            <div className="text-[#F5EDE5]">
              <h2 className="text-4xl sm:text-5xl font-extrabold">Réservez la buvette</h2>
              <p className="mt-4 text-lg text-[#F5EDE5]/90">
                Dites-nous-en un peu sur votre événement. On vous revient rapidement avec une proposition.
              </p>
              <div className="mt-8 space-y-4">
                <a href={`tel:${SITE.telephone.replace(/\D/g, '')}`} className="flex items-center gap-3 text-lg hover:text-[#CF9163]">
                  <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center"><Phone className="w-5 h-5" /></span>
                  {SITE.telephone}
                </a>
                <a href={`mailto:${SITE.courriel}?subject=${encodeURIComponent('Réservation de la buvette mobile')}`} className="flex items-center gap-3 text-lg hover:text-[#CF9163] break-all">
                  <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0"><Mail className="w-5 h-5" /></span>
                  {SITE.courriel}
                </a>
              </div>
              <img src="/SCEAU_SLOGAN_FEUILLEAUTOMNE_2x.png" alt="" className="hidden lg:block mt-12 w-40 h-40 -rotate-6 hover:rotate-6 transition-transform duration-500" />
            </div>
            <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-10">
              <BuvetteForm />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-[#536A58] text-center">Vos questions, nos réponses</h2>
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
      </main>
    </div>
  );
}
