import { Link } from 'react-router-dom';
import { Producer } from '../types';
import { ProducerLogo } from './ProducerLogo';

/** Grille de logos des producteurs, chacun menant à sa fiche. */
export function ProducerGrid({ producers, loading }: { producers: Producer[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-36 rounded-2xl bg-white/70 animate-pulse" />)}
      </div>
    );
  }
  return (
    <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {producers.map(p => (
        <li key={p.id}>
          <Link
            to={`/producteurs/${p.slug}`}
            className="h-full flex flex-col items-center text-center gap-3 p-4 bg-white rounded-2xl shadow border border-[#536A58]/10 hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            <ProducerLogo logoUrl={p.logo_url} producerName={p.name} size="medium" />
            <span>
              <span className="block font-bold text-[#536A58] text-sm leading-snug">{p.name}</span>
              {p.city && <span className="block text-xs text-gray-500 mt-0.5">{p.city}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
