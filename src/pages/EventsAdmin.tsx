import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Eye, Users, Star, Trash2, CalendarDays } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { supabase } from '../lib/supabase';
import { SiteEvent, STATUT_LABELS, formatDateRange, isPast } from '../lib/events';

const STATUT_STYLES: Record<string, string> = {
  brouillon: 'bg-amber-100 text-amber-800',
  publie: 'bg-green-100 text-green-800',
  archive: 'bg-gray-100 text-gray-600',
};

export function EventsAdmin() {
  const [events, setEvents] = useState<SiteEvent[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const [ev, regs] = await Promise.all([
      supabase.from('events').select('*').order('date_debut', { ascending: false, nullsFirst: true }),
      supabase.from('event_registrations').select('event_id'),
    ]);
    if (ev.error) {
      setError(ev.error.message.includes('does not exist') || ev.error.code === '42P01'
        ? "La table des événements n'existe pas encore : exécutez le fichier SQL d'installation dans Supabase."
        : ev.error.message);
    } else {
      setEvents((ev.data as SiteEvent[]) || []);
    }
    const c: Record<string, number> = {};
    (regs.data || []).forEach((r: { event_id: string }) => { c[r.event_id] = (c[r.event_id] || 0) + 1; });
    setCounts(c);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const remove = async (e: SiteEvent) => {
    const n = counts[e.id] || 0;
    const msg = n > 0
      ? `Supprimer « ${e.titre} » et ses ${n} inscription(s)? C'est définitif. (Astuce : le statut « Archivé » le retire du site sans rien effacer.)`
      : `Supprimer « ${e.titre} »? C'est définitif. (Astuce : le statut « Archivé » le retire du site sans rien effacer.)`;
    if (!window.confirm(msg)) return;
    const { error: err } = await supabase.from('events').delete().eq('id', e.id);
    if (err) alert(`Erreur : ${err.message}`);
    else load();
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Événements</h1>
            <p className="text-gray-600 mt-1">Ajoutez, publiez ou archivez les événements affichés sur le site.</p>
          </div>
          <Link to="/admin/evenements/nouveau" className="inline-flex items-center gap-2 px-5 py-3 bg-[#536A58] hover:bg-[#4B5A43] text-white rounded-xl font-bold">
            <Plus className="w-5 h-5" /> Nouvel événement
          </Link>
        </div>

        {error && <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-800 text-sm">{error}</div>}

        {loading ? (
          <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-200 rounded-xl animate-pulse" />)}</div>
        ) : events.length === 0 && !error ? (
          <div className="bg-white rounded-xl border p-10 text-center text-gray-600">Aucun événement pour l'instant.</div>
        ) : (
          <ul className="space-y-3">
            {events.map(e => (
              <li key={e.id} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${STATUT_STYLES[e.statut]}`}>{STATUT_LABELS[e.statut]}</span>
                    {e.statut === 'publie' && isPast(e) && <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-600">Édition passée</span>}
                    {e.en_vedette && <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#CF9163]/15 text-[#9C4614]"><Star className="w-3 h-3" /> À l'affiche</span>}
                  </div>
                  <p className="font-bold text-gray-900 mt-1.5 truncate">{e.titre}</p>
                  {e.date_debut && (
                    <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
                      <CalendarDays className="w-4 h-4" /> {formatDateRange(e.date_debut, e.date_fin)}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {e.formulaire !== 'aucun' && (
                    <Link to={`/admin/evenements/${e.id}/inscriptions`} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#6B9299]/10 text-[#3f6970] font-bold text-sm hover:bg-[#6B9299]/20">
                      <Users className="w-4 h-4" /> {counts[e.id] || 0} inscription{(counts[e.id] || 0) > 1 ? 's' : ''}
                    </Link>
                  )}
                  <a href={`/evenements/${e.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-gray-700 font-bold text-sm hover:bg-gray-50">
                    <Eye className="w-4 h-4" /> Voir
                  </a>
                  <Link to={`/admin/evenements/${e.id}`} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#536A58] text-white font-bold text-sm hover:bg-[#4B5A43]">
                    <Pencil className="w-4 h-4" /> Modifier
                  </Link>
                  <button onClick={() => remove(e)} className="inline-flex items-center px-3 py-2 rounded-lg text-red-600 hover:bg-red-50" aria-label={`Supprimer ${e.titre}`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminLayout>
  );
}
