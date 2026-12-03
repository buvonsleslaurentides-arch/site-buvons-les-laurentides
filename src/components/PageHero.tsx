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
      {/* Guide : photo + filtre Vert d'ici (opacité ~85 %) + texture topographique */}
      <div className={`absolute inset-0 bg-[#536A58] ${image ? 'opacity-[0.82]' : ''}`} />
      <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-[0.12]" />
      <div className="relative max-w-5xl mx-auto px-4 lg:px-8 py-14 lg:py-20 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#F5EDE5]">{titre}</h1>
        {sousTitre && (
          <p className="mt-3 text-base sm:text-lg text-[#F5EDE5]/90">{sousTitre}</p>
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
