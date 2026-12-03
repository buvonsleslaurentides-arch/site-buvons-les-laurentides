import { ReactNode, useEffect } from 'react';

interface PageHeroProps {
  titre: string;
  sousTitre?: string;
  image?: string | null;
  children?: ReactNode;
}

/** Bandeau de titre des pages de contenu. */
export function PageHero({ titre, sousTitre, image, children }: PageHeroProps) {
  return (
    <section
      className="relative bg-cover bg-center"
      style={image ? { backgroundImage: `url(${image})` } : undefined}
    >
      <div className={`absolute inset-0 ${image ? 'bg-gradient-to-b from-[#3C3C3C]/70 to-[#536A58]/70' : 'bg-gradient-to-br from-[#536A58] via-[#4B5A43] to-[#3C3C3C]'}`} />
      <div className="relative max-w-5xl mx-auto px-4 lg:px-8 py-14 lg:py-20 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white drop-shadow-lg">{titre}</h1>
        {sousTitre && (
          <p className="mt-3 text-base sm:text-lg text-[#F5EDE5] font-medium drop-shadow">{sousTitre}</p>
        )}
        {children}
      </div>
    </section>
  );
}

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | Buvons les Laurentides` : 'Buvons les Laurentides — Producteurs de boissons des Laurentides';
  }, [title]);
}
