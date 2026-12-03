import { Link, useSearchParams } from 'react-router-dom';
import { Phone, Facebook, Instagram, Truck, Handshake, Ticket, Compass, ArrowRight } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { usePageTitle } from '../components/PageHero';
import { ContactForm } from '../components/ContactForm';
import { SITE } from '../lib/site';

const RACCOURCIS = [
  { to: '/buvette-mobile#reserver', icon: Truck, titre: 'Réserver la buvette', texte: 'Formulaire dédié pour votre événement.' },
  { to: '/contact?sujet=Devenir%20membre#ecrire', icon: Handshake, titre: 'Devenir membre', texte: 'Vous êtes producteur dans les Laurentides?' },
  { to: '/passeport', icon: Ticket, titre: 'Le Passeport', texte: 'Où l\'acheter, comment ça marche.' },
  { to: '/producteurs', icon: Compass, titre: 'Trouver un producteur', texte: 'Heures, adresses et carte.' },
];

export function ContactPage() {
  usePageTitle('Contact');
  const [params] = useSearchParams();
  const sujet = params.get('sujet') || undefined;

  return (
    <div className="min-h-screen bg-[#F5EDE5] overflow-x-hidden">
      <SiteHeader />

      {/* Héros */}
      <section className="relative bg-[#536A58] text-[#F5EDE5] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-[0.12]" />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 pt-12 pb-16 lg:py-20">
          <p className="font-display uppercase tracking-widest text-[#CF9163] font-bold text-lg">Contact</p>
          <h1 className="mt-3 text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.95]">
            On jase? <span className="text-[#CF9163]">On vous écoute.</span>
          </h1>
          <p className="mt-5 text-lg sm:text-xl text-[#F5EDE5]/90 max-w-2xl">
            Une question, une idée d'événement, un partenariat ou juste le goût de nous dire santé : écrivez-nous,
            on répond vite.
          </p>
          <a href="#ecrire" className="mt-8 inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-display uppercase text-xl font-bold tracking-wide shadow-lg transition-colors">
            Écrire un message <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </section>

      <main>
        {/* Raccourcis */}
        <section className="max-w-7xl mx-auto px-4 lg:px-8 -mt-8 relative z-10">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {RACCOURCIS.map(({ to, icon: Icon, titre, texte }) => (
              <Link key={titre} to={to} className="group bg-white rounded-2xl shadow-lg p-5 flex items-start gap-4 hover:-translate-y-1 hover:shadow-2xl transition-all">
                <span className="w-12 h-12 flex-shrink-0 rounded-xl bg-[#F5EDE5] text-[#9C4614] flex items-center justify-center group-hover:bg-[#CF9163] group-hover:text-white group-hover:rotate-[-8deg] transition-all">
                  <Icon className="w-6 h-6" />
                </span>
                <span>
                  <span className="block font-display uppercase text-xl font-bold text-[#536A58] leading-tight">{titre}</span>
                  <span className="block text-sm text-gray-600 mt-1">{texte}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Formulaire */}
        <section id="ecrire" className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-20 scroll-mt-20">
          <div className="grid gap-8 lg:grid-cols-[1fr_2fr] items-start">
            <div className="relative overflow-hidden rounded-3xl bg-[#4B5A43] text-[#F5EDE5] p-8 lg:sticky lg:top-28">
              <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-10" />
              <div className="relative">
                <h2 className="text-4xl font-extrabold">Écrivez-nous</h2>
                <p className="mt-3 text-[#F5EDE5]/90">
                  Le formulaire, c'est le chemin le plus rapide : votre message arrive directement à l'équipe.
                </p>
                <p className="mt-8 font-display uppercase tracking-widest font-bold text-[#CF9163]">Vous préférez parler?</p>
                <a href={`tel:${SITE.telephone.replace(/\D/g, '')}`} className="mt-2 flex items-center gap-3 text-2xl font-display font-bold hover:text-[#CF9163]">
                  <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center"><Phone className="w-5 h-5" /></span>
                  {SITE.telephone}
                </a>
                <p className="mt-8 font-display uppercase tracking-widest font-bold text-[#CF9163]">Suivez-nous</p>
                <div className="mt-3 flex gap-3">
                  <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                     className="touch-target flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 hover:bg-[#CF9163] transition-colors">
                    <Facebook className="w-5 h-5" />
                  </a>
                  <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                     className="touch-target flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 hover:bg-[#CF9163] transition-colors">
                    <Instagram className="w-5 h-5" />
                  </a>
                </div>
                <p className="mt-4 font-display uppercase text-2xl font-bold text-[#CF9163]">{SITE.hashtag}</p>
                <img src="/SCEAU_SLOGAN_FEUILLEAUTOMNE_2x.png" alt="" className="hidden lg:block mt-8 w-36 h-36 -rotate-6 hover:rotate-6 transition-transform duration-500" />
              </div>
            </div>
            <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-10">
              <ContactForm sujetInitial={sujet} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
