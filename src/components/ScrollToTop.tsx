import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Remonte en haut de page à chaque changement de page, ou défile jusqu'à l'ancre (#…). */
export function ScrollToTop() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    let essais = 0;
    const viser = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else if (essais++ < 20) setTimeout(viser, 100);
    };
    viser();
  }, [pathname, search, hash]);
  return null;
}
