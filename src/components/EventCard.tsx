import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, ArrowRight } from 'lucide-react';
import { SiteEvent, eventImageSrc, formatDateRange, registrationOpen } from '../lib/events';

export function EventCard({ event, past = false }: { event: SiteEvent; past?: boolean }) {
  const img = eventImageSrc(event.image_url);
  const open = !past && registrationOpen(event);

  return (
    <Link
      to={`/evenements/${event.slug}`}
      className={`group flex flex-col bg-white rounded-3xl overflow-hidden shadow-lg border border-[#536A58]/10 transition-all hover:shadow-2xl hover:-translate-y-0.5 ${past ? 'opacity-90' : ''}`}
    >
      <div className="aspect-[16/9] bg-[#536A58] relative overflow-hidden">
        {img ? (
          <img src={img} alt="" loading="lazy" className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full flex items-center justify-center relative">
            <div aria-hidden="true" className="absolute inset-0 topo-sable opacity-20" />
            <img src="/logo-vertical-sable.svg" alt="" className="relative h-24 w-auto opacity-90" />
          </div>
        )}
        {open && (
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#CF9163] text-white text-xs font-extrabold shadow">
            Inscriptions ouvertes
          </span>
        )}
      </div>
      <div className="flex-1 flex flex-col p-5 sm:p-6">
        {event.date_debut && (
          <p className="flex items-center gap-2 font-display uppercase tracking-wide text-lg font-bold text-[#9C4614]">
            <CalendarDays className="w-4 h-4 flex-shrink-0" />
            <span className="first-letter:uppercase">{formatDateRange(event.date_debut, event.date_fin)}</span>
          </p>
        )}
        <h3 className="mt-1 text-2xl font-bold text-[#536A58]">{event.titre}</h3>
        {event.lieu && (
          <p className="mt-1.5 flex items-start gap-2 text-sm text-gray-500">
            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
            {event.lieu}
          </p>
        )}
        {event.resume && <p className="mt-3 text-sm text-gray-600 line-clamp-3">{event.resume}</p>}
        <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#536A58] group-hover:gap-2.5 transition-all">
          {past ? 'Revoir cette édition' : 'En savoir plus'}
          <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}
