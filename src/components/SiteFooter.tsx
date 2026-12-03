import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, Phone, MapPin } from 'lucide-react';
import { NAV_LINKS, SITE } from '../lib/site';

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#4B5A43] text-white">
      <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-[0.07] pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-10 lg:py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <img src="/logo-vertical-sable.svg" alt="Buvons les Laurentides" className="h-32 w-auto mb-5" />
            <p className="text-white/80 text-sm leading-relaxed">
              L'association des producteurs de boissons des Laurentides.
              Derrière chaque verre, un producteur passionné.
            </p>
            <p className="font-display uppercase text-2xl font-bold text-[#CF9163] mt-4 tracking-wide">Trinquons à notre région&nbsp;!</p>
            <p className="text-white/70 text-sm mt-1">{SITE.hashtag}</p>
          </div>

          <nav aria-label="Pied de page">
            <p className="font-display uppercase text-xl font-bold tracking-wide mb-3">Explorer</p>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="text-white/80 hover:text-white">Accueil</Link></li>
              {NAV_LINKS.map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-white/80 hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-display uppercase text-xl font-bold tracking-wide mb-3">Nous joindre</p>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li className="flex gap-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{SITE.adresse}<br />{SITE.ville}</span>
              </li>
              <li className="flex gap-2">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <a href={`tel:${SITE.telephone.replace(/\D/g, '')}`} className="hover:text-white">{SITE.telephone}</a>
              </li>
              <li className="flex gap-2">
                <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <a href={`mailto:${SITE.courriel}`} className="hover:text-white break-all">{SITE.courriel}</a>
              </li>
            </ul>
            <div className="flex gap-3 mt-5">
              <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                 className="touch-target flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20">
                <Facebook className="w-5 h-5" />
              </a>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                 className="touch-target flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-8 mt-10 border-t border-white/10">
          <span className="text-white/60 text-sm font-bold">Réalisé grâce au soutien de</span>
          <a href="https://www.laurentides.com/" target="_blank" rel="noopener noreferrer" className="transition-opacity hover:opacity-70">
            <img src="/Logo_LaurentidesFR_Noir.png" alt="Tourisme Laurentides" className="h-7 lg:h-9 brightness-0 invert opacity-80" />
          </a>
        </div>
        <div className="text-center text-xs text-white/50 mt-6 space-y-1">
          <p>Pour votre sécurité et celle des autres, prévoyez un conducteur désigné.</p>
          <p>Les horaires affichés sont indicatifs. Contactez les producteurs pour confirmer.</p>
          <p>© {new Date().getFullYear()} Buvons les Laurentides</p>
        </div>
      </div>
    </footer>
  );
}
