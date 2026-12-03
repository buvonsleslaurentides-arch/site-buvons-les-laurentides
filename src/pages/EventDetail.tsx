import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Clock, MapPin, ExternalLink, EyeOff, Hourglass } from 'lucide-react';
import { SiteHeader } from '../components/SiteHeader';
import { PageHero, usePageTitle } from '../components/PageHero';
import { RichText } from '../components/RichText';
import { ConcoursErableForm } from '../components/ConcoursErableForm';
import {
  SiteEvent, STATUT_LABELS, eventImageSrc, fetchEventBySlug, formatDate, formatDateRange, isPast, registrationOpen,
} from '../lib/events';

export function EventDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [event, setEvent] = useState<SiteEvent | null>(null);
  const [loading, setLoading] = useState(true);
  usePageTitle(event?.titre || 'Événement');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetchEventBySlug(slug)
      .then(setEvent)
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5EDE5]">
        <SiteHeader />
        <div className="h-64 bg-[#536A58]/60 animate-pulse" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#F5EDE5]">
        <SiteHeader />
        <main className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-extrabold text-[#536A58]">Événement introuvable</h1>
          <p className="text-gray-600 mt-2">Il a peut-être été retiré ou son adresse a changé.</p>
          <Link to="/evenements" className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#536A58] text-white rounded-xl font-bold">
            <ArrowLeft className="w-4 h-4" /> Tous les événements
          </Link>
        </main>
      </div>
    );
  }

  const past = isPast(event);
  const open = registrationOpen(event);
  const img = eventImageSrc(event.image_url);

  return (
    <div className="min-h-screen bg-[#F5EDE5]">
      <SiteHeader />

      {event.statut !== 'publie' && (
        <div className="bg-amber-100 text-amber-900 text-sm font-bold px-4 py-2.5 text-center flex items-center justify-center gap-2">
          <EyeOff className="w-4 h-4" />
          Aperçu — statut « {STATUT_LABELS[event.statut]} » : cette page n'est visible que par les administrateurs.
        </div>
      )}

      <PageHero titre={event.titre} sousTitre={event.sous_titre || undefined} />

      <main className="max-w-5xl mx-auto px-4 lg:px-8 py-10 lg:py-14">
        <Link to="/evenements" className="inline-flex items-center gap-2 text-[#536A58] font-bold mb-6 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Tous les événements
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1fr_320px] items-start">
          <article className="bg-white rounded-3xl shadow-lg p-6 sm:p-10 order-2 lg:order-1">
            {past && (
              <p className="mb-6 inline-block px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-sm font-bold">
                Édition passée
              </p>
            )}
            {event.resume && <p className="text-lg text-[#3C3C3C] font-medium leading-relaxed mb-6">{event.resume}</p>}
            <RichText text={event.contenu} />
          </article>

          <aside className="bg-white rounded-3xl shadow-lg p-6 space-y-4 order-1 lg:order-2 lg:sticky lg:top-28">
            {img && (
              <a href={img} target="_blank" rel="noopener noreferrer" className="block -mx-2 -mt-2 mb-2">
                <img src={img} alt={`Affiche : ${event.titre}`} className="w-full rounded-2xl shadow-md" />
              </a>
            )}
            {event.date_debut && (
              <p className="flex gap-3 text-[#3C3C3C]">
                <CalendarDays className="w-5 h-5 text-[#CF9163] flex-shrink-0 mt-0.5" />
                <span className="font-bold first-letter:uppercase">{formatDateRange(event.date_debut, event.date_fin)}</span>
              </p>
            )}
            {event.horaire && (
              <p className="flex gap-3 text-[#3C3C3C]">
                <Clock className="w-5 h-5 text-[#CF9163] flex-shrink-0 mt-0.5" />
                <span>{event.horaire}</span>
              </p>
            )}
            {(event.lieu || event.adresse) && (
              <p className="flex gap-3 text-[#3C3C3C]">
                <MapPin className="w-5 h-5 text-[#CF9163] flex-shrink-0 mt-0.5" />
                <span>
                  {event.lieu && <span className="font-bold block">{event.lieu}</span>}
                  {event.adresse && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.adresse)}`}
                      target="_blank" rel="noopener noreferrer"
                      className="text-sm text-[#9C4614] underline underline-offset-2"
                    >
                      {event.adresse}
                    </a>
                  )}
                </span>
              </p>
            )}
            {open && event.date_limite_inscription && (
              <p className="flex gap-3 text-[#9C4614] font-bold">
                <Hourglass className="w-5 h-5 flex-shrink-0 mt-0.5" />
                Inscriptions jusqu'au {formatDate(event.date_limite_inscription)}
              </p>
            )}
            {open && (
              <a href="#inscription" className="block text-center px-5 py-3 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-extrabold transition-colors">
                S'inscrire
              </a>
            )}
            {event.bouton_lien && event.bouton_texte && !past && (
              <a
                href={event.bouton_lien}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#536A58] hover:bg-[#4B5A43] text-white font-extrabold transition-colors"
              >
                {event.bouton_texte}
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </aside>
        </div>

        {event.formulaire === 'concours_erable' && (
          <section id="inscription" className="mt-10 bg-white rounded-3xl shadow-lg p-6 sm:p-10 scroll-mt-28">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#536A58] mb-2">Inscrire une bière</h2>
            {open ? (
              <>
                <p className="text-gray-600 mb-6">
                  Remplissez ce formulaire pour chaque bière inscrite.
                  {event.date_limite_inscription && <> Date limite : <strong>{formatDate(event.date_limite_inscription)}</strong>.</>}
                </p>
                <ConcoursErableForm eventId={event.id} />
              </>
            ) : (
              <p className="text-gray-600">Les inscriptions sont fermées pour cette édition. Merci aux brasseries participantes!</p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
