import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Map } from 'lucide-react';
import { NAV_LINKS } from '../lib/site';

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="bg-[#536A58] shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-3 lg:py-4">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center min-w-0 py-1" aria-label="Accueil — Buvons les Laurentides">
            <img src="/logo-horizontal-sable.svg" alt="Buvons les Laurentides" className="h-11 lg:h-14 w-auto flex-shrink-0" />
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Navigation principale">
            {NAV_LINKS.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg font-display uppercase tracking-wide text-[17px] font-semibold transition-colors ${
                    isActive ? 'bg-white text-[#536A58]' : 'text-white hover:bg-white/15'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/planifier"
            className="hidden lg:inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-display uppercase tracking-wide text-[17px] font-bold shadow-md transition-colors whitespace-nowrap"
          >
            <Map className="w-4 h-4" /> Planifier ma tournée
          </Link>

          <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/planifier"
            className="inline-flex sm:hidden items-center justify-center touch-target rounded-xl bg-[#CF9163] text-white"
            aria-label="Planifier ma tournée"
          >
            <Map className="w-5 h-5" />
          </Link>
          <Link
            to="/planifier"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#CF9163] text-white font-display uppercase tracking-wide font-bold"
          >
            <Map className="w-4 h-4" /> Planifier
          </Link>
          <button
            type="button"
            onClick={() => setOpen(o => !o)}
            className="lg:hidden touch-target flex items-center justify-center rounded-xl bg-white/10 border border-white/20 text-white"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          </div>
        </div>
      </div>

      {open && (
        <nav id="menu-mobile" className="lg:hidden border-t border-white/10 bg-[#4B5A43]" aria-label="Navigation principale">
          <ul className="max-w-7xl mx-auto px-4 py-3 space-y-1">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-lg font-display uppercase tracking-wide text-lg font-semibold ${isActive ? 'bg-white text-[#536A58]' : 'text-white hover:bg-white/10'}`
                }
              >
                Accueil
              </NavLink>
            </li>
            {[...NAV_LINKS, { to: '/contact', label: 'Contact' }].map(link => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    `block px-4 py-3 rounded-lg font-display uppercase tracking-wide text-lg font-semibold ${isActive ? 'bg-white text-[#536A58]' : 'text-white hover:bg-white/10'}`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li className="pt-2">
              <Link to="/planifier" className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#CF9163] text-white font-display uppercase tracking-wide text-lg font-bold">
                <Map className="w-5 h-5" /> Planifier ma tournée
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
