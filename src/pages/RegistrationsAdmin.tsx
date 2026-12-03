import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Trash2, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { AdminLayout } from '../components/AdminLayout';
import { supabase } from '../lib/supabase';
import { EventRegistration, SiteEvent, slugify } from '../lib/events';
import { CONCOURS_ERABLE_CHAMPS } from '../components/ConcoursErableForm';

function champsPour(event: SiteEvent | null, regs: EventRegistration[]) {
  if (event?.formulaire === 'concours_erable') return CONCOURS_ERABLE_CHAMPS;
  const keys = Array.from(new Set(regs.flatMap(r => Object.keys(r.donnees || {}))));
  return keys.map(k => ({ cle: k, label: k }));
}

const dateHeure = (iso: string) =>
  new Intl.DateTimeFormat('fr-CA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Toronto' }).format(new Date(iso));

export function RegistrationsAdmin() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<SiteEvent | null>(null);
  const [regs, setRegs] = useState<EventRegistration[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [ev, r] = await Promise.all([
      supabase.from('events').select('*').eq('id', id).single(),
      supabase.from('event_registrations').select('*').eq('event_id', id).order('created_at', { ascending: true }),
    ]);
    setEvent((ev.data as SiteEvent) || null);
    setRegs((r.data as EventRegistration[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const champs = champsPour(event, regs);

  const exporter = () => {
    const rows = regs.map(r => {
      const row: Record<string, string> = { 'Reçue le': dateHeure(r.created_at) };
      champs.forEach(c => { row[c.label] = r.donnees?.[c.cle] ?? ''; });
      return row;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 20 }, ...champs.map(c => ({ wch: Math.max(14, c.label.length + 2) }))];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inscriptions');
    XLSX.writeFile(wb, `inscriptions-${slugify(event?.slug || 'evenement')}.xlsx`);
  };

  const supprimer = async (r: EventRegistration) => {
    const nom = r.donnees?.biere || r.donnees?.brasserie || 'cette inscription';
    if (!window.confirm(`Supprimer l'inscription « ${nom} »? C'est définitif.`)) return;
    const { error } = await supabase.from('event_registrations').delete().eq('id', r.id);
    if (error) alert(`Erreur : ${error.message}`);
    else load();
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <Link to="/admin/evenements" className="inline-flex items-center gap-2 text-[#536A58] font-bold mb-4">
          <ArrowLeft className="w-4 h-4" /> Retour aux événements
        </Link>

        {loading ? (
          <Loader2 className="w-6 h-6 animate-spin text-[#536A58]" />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Inscriptions</h1>
                <p className="text-gray-600 mt-1">{event?.titre} — {regs.length} inscription{regs.length > 1 ? 's' : ''}</p>
              </div>
              <button onClick={exporter} disabled={regs.length === 0}
                      className="inline-flex items-center gap-2 px-5 py-3 bg-[#536A58] hover:bg-[#4B5A43] text-white rounded-xl font-bold disabled:opacity-50">
                <Download className="w-5 h-5" /> Télécharger pour Excel
              </button>
            </div>

            {regs.length === 0 ? (
              <div className="bg-white rounded-xl border p-10 text-center text-gray-600">Aucune inscription pour l'instant.</div>
            ) : (
              <div className="bg-white rounded-xl border overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left">
                    <tr>
                      <th className="px-4 py-3 font-bold text-gray-700 whitespace-nowrap">Reçue le</th>
                      {champs.map(c => <th key={c.cle} className="px-4 py-3 font-bold text-gray-700 whitespace-nowrap">{c.label}</th>)}
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {regs.map(r => (
                      <tr key={r.id} className="align-top hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap text-gray-500">{dateHeure(r.created_at)}</td>
                        {champs.map(c => (
                          <td key={c.cle} className="px-4 py-3 text-gray-800 max-w-xs break-words">
                            {c.cle === 'courriel' && r.donnees?.[c.cle]
                              ? <a href={`mailto:${r.donnees[c.cle]}`} className="text-[#3f6970] underline">{r.donnees[c.cle]}</a>
                              : r.donnees?.[c.cle] || ''}
                          </td>
                        ))}
                        <td className="px-4 py-3">
                          <button onClick={() => supprimer(r)} className="text-red-600 hover:bg-red-50 p-1.5 rounded" aria-label="Supprimer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
