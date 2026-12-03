import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PartyPopper, RotateCcw, ArrowUpRight, Instagram } from 'lucide-react';
import { Producer } from '../types';
import { ProducerLogo } from './ProducerLogo';
import { SITE } from '../lib/site';

const CLE = 'bll-carnet-de-route';
const OBJECTIF = 10;

function lire(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function ecrire(ids: string[]) {
  try {
    localStorage.setItem(CLE, JSON.stringify(ids));
  } catch {
    /* navigation privée : on garde en mémoire seulement */
  }
}

const MESSAGES = [
  'Bon départ! La route est longue, mais la bière est bonne.',
  'Deux de faites! Ton conducteur désigné mérite une limonade.',
  'Trois! Tu commences à connaître les Laurentides par cœur.',
  'Quatre! Les brasseurs vont finir par te reconnaître.',
  'Cinq! Mi-chemin. Les montagnes ont l\'air encore plus belles.',
  'Six! Tu es officiellement un·e touriste brassicole sérieux·se.',
  'Sept! Ton GPS commence à proposer des micros tout seul.',
  'Huit! Plus que deux. On sent la fin… et le panier-cadeau.',
  'Neuf! Une dernière pinte et le centre de la carte est à toi.',
];

export function CarnetDeRoute({ producers, loading }: { producers: Producer[]; loading: boolean }) {
  const [faits, setFaits] = useState<string[]>([]);
  const [dernier, setDernier] = useState<string | null>(null);

  useEffect(() => { setFaits(lire()); }, []);

  const basculer = (id: string) => {
    setFaits(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      ecrire(next);
      return next;
    });
    setDernier(id);
  };

  const recommencer = () => {
    ecrire([]);
    setFaits([]);
    setDernier(null);
  };

  const n = faits.filter(id => producers.some(p => p.id === id)).length;
  const complet = n >= OBJECTIF;
  const pct = Math.min(100, Math.round((n / OBJECTIF) * 100));

  return (
    <div>
      {/* Progression */}
      <div className="bg-white rounded-2xl shadow-lg p-5 sm:p-6 mb-6 sticky top-20 lg:top-24 z-20 border border-[#536A58]/10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p className="font-display uppercase font-bold text-[#536A58] text-2xl sm:text-3xl leading-none">
            {Math.min(n, OBJECTIF)} / {OBJECTIF} <span className="text-[#8A9781] text-lg sm:text-xl">pintes au compteur</span>
          </p>
          {n > 0 && (
            <button onClick={recommencer} className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-[#9C4614]">
              <RotateCcw className="w-4 h-4" /> Recommencer
            </button>
          )}
        </div>
        <div className="mt-3 h-4 rounded-full bg-[#F5EDE5] overflow-hidden" role="progressbar" aria-valuenow={Math.min(n, OBJECTIF)} aria-valuemin={0} aria-valuemax={OBJECTIF}>
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#CF9163] to-[#9C4614] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-gray-600" aria-live="polite">
          {n === 0 && 'Coche les brasseries que tu as visitées. On garde ton carnet sur cet appareil.'}
          {n > 0 && !complet && MESSAGES[Math.min(n, MESSAGES.length) - 1]}
          {complet && 'Carte complétée! Il est temps de faire poinçonner le centre de ta carte.'}
        </p>
      </div>

      {complet && (
        <div className="mb-6 rounded-2xl bg-[#CF9163] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 anim-saute">
          <PartyPopper className="w-12 h-12 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-display uppercase text-3xl font-bold leading-tight">Bravo, champion·ne des Laurentides!</p>
            <p className="mt-1 text-white/90">
              Publie une photo de ta carte complétée en identifiant {SITE.nom} pour participer au tirage annuel
              d'un panier-cadeau de produits des membres.
            </p>
          </div>
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer"
             className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#9C4614] font-bold whitespace-nowrap hover:bg-[#F5EDE5]">
            <Instagram className="w-5 h-5" /> Nous identifier
          </a>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-44 rounded-2xl bg-white/70 animate-pulse" />)}
        </div>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {producers.map(p => {
            const fait = faits.includes(p.id);
            return (
              <li key={p.id} className="relative">
                <button
                  type="button"
                  onClick={() => basculer(p.id)}
                  aria-pressed={fait}
                  className={`group w-full h-full flex flex-col items-center text-center gap-3 p-4 pb-10 rounded-2xl border-2 transition-all hover:-translate-y-1 hover:shadow-xl ${
                    fait ? 'bg-[#F5EDE5] border-[#CF9163] shadow-md' : 'bg-white border-transparent shadow'
                  }`}
                >
                  <span className={`transition-all ${fait ? 'grayscale-[40%] opacity-70' : 'group-hover:rotate-[-4deg]'}`}>
                    <ProducerLogo logoUrl={p.logo_url} producerName={p.name} size="medium" />
                  </span>
                  <span>
                    <span className="block font-bold text-[#536A58] text-sm leading-snug">{p.name}</span>
                    {p.city && <span className="block text-xs text-gray-500 mt-0.5">{p.city.trim()}</span>}
                  </span>
                  <span className={`text-xs font-bold uppercase tracking-wide ${fait ? 'text-[#9C4614]' : 'text-[#8A9781]'}`}>
                    {fait ? 'Poinçonné!' : 'Toucher pour poinçonner'}
                  </span>

                  {fait && (
                    <span
                      key={dernier === p.id ? `t-${faits.length}` : 'tampon'}
                      aria-hidden="true"
                      className="anim-tampon absolute top-3 right-3 w-16 h-16 rounded-full border-[3px] border-[#9C4614] text-[#9C4614] flex items-center justify-center font-display uppercase font-bold text-sm leading-none bg-white/60"
                    >
                      Bu!
                    </span>
                  )}
                </button>
                <Link
                  to={`/producteurs/${p.slug}`}
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 text-xs font-semibold text-[#536A58] hover:text-[#9C4614] underline underline-offset-2"
                >
                  Fiche <ArrowUpRight className="w-3 h-3" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-4 text-xs text-gray-500 text-center">
        Ce carnet est juste pour le plaisir : c'est le poinçon de la brasserie sur ta vraie carte qui compte.
      </p>
    </div>
  );
}
