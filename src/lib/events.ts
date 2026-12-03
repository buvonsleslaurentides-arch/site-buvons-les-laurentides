import { supabase } from './supabase';

export type EventStatut = 'brouillon' | 'publie' | 'archive';
export type EventFormulaire = 'aucun' | 'concours_erable';

export interface SiteEvent {
  id: string;
  slug: string;
  titre: string;
  sous_titre: string | null;
  date_debut: string | null;
  date_fin: string | null;
  horaire: string | null;
  lieu: string | null;
  adresse: string | null;
  image_url: string | null;
  resume: string | null;
  contenu: string | null;
  bouton_texte: string | null;
  bouton_lien: string | null;
  formulaire: EventFormulaire;
  date_limite_inscription: string | null;
  statut: EventStatut;
  en_vedette: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  donnees: Record<string, string>;
  created_at: string;
}

export const STATUT_LABELS: Record<EventStatut, string> = {
  brouillon: 'Brouillon',
  publie: 'Publié',
  archive: 'Archivé',
};

export const FORMULAIRE_LABELS: Record<EventFormulaire, string> = {
  aucun: 'Aucun formulaire',
  concours_erable: 'Inscription au concours de bière à l\'érable',
};

const EVENT_IMAGES_URL = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/event-images/`;

export function eventImageSrc(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) return url;
  return `${EVENT_IMAGES_URL}${url}`;
}

/** Date du jour au Québec, format AAAA-MM-JJ */
export function todayISO(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());
}

/** Un événement est « passé » quand sa date de fin (ou de début) est avant aujourd'hui. */
export function isPast(e: Pick<SiteEvent, 'date_debut' | 'date_fin'>): boolean {
  const end = e.date_fin || e.date_debut;
  if (!end) return false;
  return end < todayISO();
}

export function registrationOpen(e: SiteEvent): boolean {
  if (e.formulaire === 'aucun') return false;
  if (!e.date_limite_inscription) return !isPast(e);
  return e.date_limite_inscription >= todayISO();
}

function parseISODate(d: string): Date {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day, 12);
}

export function formatDate(d: string | null, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }): string {
  if (!d) return '';
  return new Intl.DateTimeFormat('fr-CA', opts).format(parseISODate(d));
}

export function formatDateRange(debut: string | null, fin: string | null): string {
  if (!debut) return '';
  if (!fin || fin === debut) {
    return formatDate(debut, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  const a = parseISODate(debut);
  const b = parseISODate(fin);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()} au ${formatDate(fin)}`;
  }
  return `${formatDate(debut, { day: 'numeric', month: 'long' })} au ${formatDate(fin)}`;
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function fetchPublishedEvents(): Promise<SiteEvent[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('statut', 'publie')
    .order('date_debut', { ascending: true, nullsFirst: false });
  if (error) throw error;
  return (data as SiteEvent[]) || [];
}

export async function fetchEventBySlug(slug: string): Promise<SiteEvent | null> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return (data as SiteEvent) || null;
}

/** Événement à mettre « À l'affiche » : en vedette et pas encore passé, le plus proche d'abord. */
export async function fetchFeaturedEvent(): Promise<SiteEvent | null> {
  const events = await fetchPublishedEvents();
  const upcoming = events.filter(e => e.en_vedette && !isPast(e));
  return upcoming[0] || null;
}
