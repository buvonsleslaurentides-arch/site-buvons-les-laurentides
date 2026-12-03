import { useState } from 'react';
import { RotateCw } from 'lucide-react';
import { SUPABASE_URL } from '../lib/supabase';

const IMG = `${SUPABASE_URL}/storage/v1/object/public/event-images/site/`;
export const PASSEPORT_RECTO = `${IMG}passeport-recto.jpg`;
export const PASSEPORT_VERSO = `${IMG}passeport-verso.jpg`;

/** La vraie carte Passeport, qui flotte et se retourne au clic. */
export function PassportCard3D() {
  const [verso, setVerso] = useState(false);

  return (
    <div className="relative w-full max-w-[560px] mx-auto">
      <button
        type="button"
        onClick={() => setVerso(v => !v)}
        className="block w-full anim-flotte focus:outline-none focus-visible:ring-4 focus-visible:ring-[#CF9163] rounded-2xl"
        style={{ perspective: '1400px' }}
        aria-label={verso ? 'Voir le recto du passeport' : 'Voir le verso du passeport (les règles)'}
      >
        <div
          className="relative w-full transition-transform duration-700"
          style={{ transformStyle: 'preserve-3d', transform: verso ? 'rotateY(180deg)' : 'rotateY(0deg)', aspectRatio: '1400 / 880' }}
        >
          <img
            src={PASSEPORT_RECTO}
            alt="Le Passeport Buvons les Laurentides : 10 pintes, 10 micros de votre choix, 50 $ plus taxes, avec les logos des brasseries participantes"
            className="absolute inset-0 w-full h-full object-cover rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.55)]"
            style={{ backfaceVisibility: 'hidden' }}
          />
          <img
            src={PASSEPORT_VERSO}
            alt="Verso du passeport : 10 pintes dans 10 brasseries, maximum une par brasserie, la brasserie poinçonne la carte à chaque consommation"
            className="absolute inset-0 w-full h-full object-cover rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.55)]"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          />
        </div>
      </button>

      <div
        aria-hidden="true"
        className="absolute -top-5 -right-3 sm:-right-6 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#CF9163] text-white flex flex-col items-center justify-center shadow-xl rotate-12 border-4 border-[#F5EDE5] pointer-events-none"
      >
        <span className="font-display text-3xl sm:text-4xl font-bold leading-none">50 $</span>
        <span className="text-[11px] font-semibold uppercase tracking-wide">+ taxes</span>
      </div>

      <p className="mt-5 flex items-center justify-center gap-2 text-sm text-[#F5EDE5]/80">
        <RotateCw className="w-4 h-4" />
        Clique sur la carte pour la retourner
      </p>
    </div>
  );
}
