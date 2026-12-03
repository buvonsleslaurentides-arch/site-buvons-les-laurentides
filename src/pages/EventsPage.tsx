import { useEffect, useState } from 'react';
import { CalendarX } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { PageHero, usePageTitle } from '../components/PageHero';
import { EventCard } from '../components/EventCard';
import { SiteEvent, fetchPublishedEvents, isPast } from '../lib/events';

export function EventsPage() {
  usePageTitle('Événements');
  const [events, setEvents] = useState<SiteEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchPublishedEvents()
      .then(setEvents)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const upcoming = events.filter(e => !isPast(e));
  const past = events.filter(e => isPast(e)).reverse();

  return (
    <div className="min-h-screen bg-[#F5EDE5]">
      <SiteHeader />
      <PageHero
        titre="Événements"
        sousTitre="Concours, festivals, buvette mobile : venez trinquer avec les producteurs des Laurentides."
      />

      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-10 lg:py-16">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => <div key={i} className="h-96 rounded-3xl bg-white/70 animate-pulse" />)}
          </div>
        ) : error ? (
          <p className="text-center text-gray-600">Les événements n'ont pas pu être chargés. Réessayez dans un instant.</p>
        ) : (
          <>
            <section aria-labelledby="a-venir">
              <h2 id="a-venir" className="text-2xl lg:text-3xl font-extrabold text-[#536A58] mb-6">À venir</h2>
              {upcoming.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center shadow">
                  <CalendarX className="w-10 h-10 text-[#8A9781] mx-auto mb-3" />
                  <p className="font-bold text-[#536A58]">Aucun événement annoncé pour le moment.</p>
                  <p className="text-sm text-gray-500 mt-1">Suivez-nous sur Facebook et Instagram pour ne rien manquer.</p>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {upcoming.map(e => <EventCard key={e.id} event={e} />)}
                </div>
              )}
            </section>

            {past.length > 0 && (
              <section aria-labelledby="passees" className="mt-16">
                <h2 id="passees" className="text-2xl lg:text-3xl font-extrabold text-[#536A58] mb-6">Éditions passées</h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {past.map(e => <EventCard key={e.id} event={e} past />)}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
