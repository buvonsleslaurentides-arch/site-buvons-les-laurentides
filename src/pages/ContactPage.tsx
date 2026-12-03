import { Mail, Phone, MapPin, Facebook, Instagram } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { PageHero, usePageTitle } from '../components/PageHero';
import { SITE } from '../lib/site';

export function ContactPage() {
  usePageTitle('Contact');

  const cards = [
    { icon: Mail, titre: 'Courriel', texte: SITE.courriel, href: `mailto:${SITE.courriel}` },
    { icon: Phone, titre: 'Téléphone', texte: SITE.telephone, href: `tel:${SITE.telephone.replace(/\D/g, '')}` },
    {
      icon: MapPin, titre: 'Adresse', texte: `${SITE.adresse}, ${SITE.ville}`,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${SITE.adresse}, ${SITE.ville}`)}`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5EDE5]">
      <SiteHeader />
      <PageHero titre="Nous joindre" sousTitre="Une question, un partenariat, un événement? On vous répond avec plaisir." />

      <main className="max-w-5xl mx-auto px-4 lg:px-8 py-10 lg:py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {cards.map(({ icon: Icon, titre, texte, href }) => (
            <a
              key={titre}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="bg-white rounded-3xl shadow-lg p-6 hover:shadow-2xl transition-shadow"
            >
              <Icon className="w-8 h-8 text-[#CF9163] mb-3" />
              <p className="font-extrabold text-[#536A58]">{titre}</p>
              <p className="text-gray-700 mt-1 break-words">{texte}</p>
            </a>
          ))}
        </div>

        <div className="mt-10 bg-white rounded-3xl shadow-lg p-6 sm:p-8 text-center">
          <p className="font-extrabold text-[#536A58] text-lg">Suivez-nous</p>
          <div className="flex justify-center gap-4 mt-4">
            <a href={SITE.facebook} target="_blank" rel="noopener noreferrer"
               className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#536A58] text-white font-bold hover:bg-[#4B5A43]">
              <Facebook className="w-5 h-5" /> Facebook
            </a>
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer"
               className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#536A58] text-white font-bold hover:bg-[#4B5A43]">
              <Instagram className="w-5 h-5" /> Instagram
            </a>
          </div>
          <p className="text-[#CF9163] font-bold mt-4">{SITE.hashtag}</p>
        </div>
      </main>
    </div>
  );
}
