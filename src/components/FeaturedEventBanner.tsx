import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Megaphone } from 'lucide-react';
import { SiteEvent, eventImageSrc, fetchFeaturedEvent, formatDate, formatDateRange, registrationOpen } from '../lib/events';

/** Bandeau « À l'affiche » de l'accueil : l'événement en vedette le plus proche. */
export function FeaturedEventBanner() {
  const [event, setEvent] = useState<SiteEvent | null>(null);

  useEffect(() => {
    fetchFeaturedEvent().then(setEvent).catch(() => setEvent(null));
  }, []);

  if (!event) return null;
  const img = eventImageSrc(event.image_url);
  const open = registrationOpen(event);

  return (
    <section aria-label="À l'affiche" className="max-w-7xl mx-auto px-4 lg:px-8 -mt-8 lg:-mt-12 relative z-10">
      <Link
        to={`/evenements/${event.slug}`}
        className="group flex flex-col sm:flex-row overflow-hidden rounded-3xl bg-white shadow-2xl border border-[#CF9163]/30 hover:border-[#CF9163] transition-colors"
      >
        {img && (
          <div className="sm:w-64 h-40 sm:h-auto flex-shrink-0 overflow-hidden">
            <img src={img} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          </div>
        )}
        <div className="flex-1 p-5 sm:p-7">
          <p className="inline-flex items-center gap-2 font-display text-base font-bold uppercase tracking-wider text-[#9C4614]">
            <Megaphone className="w-4 h-4" /> À l'affiche
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#536A58]">{event.titre}</h2>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600">
            {event.date_debut && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4" />
                <span className="first-letter:uppercase">{formatDateRange(event.date_debut, event.date_fin)}</span>
              </span>
            )}
            {event.lieu && <span>{event.lieu}</span>}
          </div>
          {open && event.date_limite_inscription && (
            <p className="mt-2 text-sm font-bold text-[#9C4614]">
              Inscriptions ouvertes jusqu'au {formatDate(event.date_limite_inscription)}
            </p>
          )}
        </div>
        <div className="hidden sm:flex items-center pr-7">
          <span className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#CF9163] group-hover:bg-[#9C4614] text-white font-extrabold transition-colors">
            Voir <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </Link>
    </section>
  );
}
