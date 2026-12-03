import { useEffect, useState } from 'react';
import { Download, Trash2, Loader2, Mail, Phone } from 'lucide-react';
import * as XLSX from 'xlsx';
import { AdminLayout } from '../components/AdminLayout';
import { supabase } from '../lib/supabase';
import { BUVETTE_CHAMPS } from '../components/BuvetteForm';

type Statut = 'nouvelle' | 'en_cours' | 'traitee';
interface Demande { id: string; type: string; donnees: Record<string, string>; statut: Statut; created_at: string; }

const STATUTS: Record<Statut, { label: string; cls: string }> = {
  nouvelle: { label: 'Nouvelle', cls: 'bg-amber-100 text-amber-800' },
  en_cours: { label: 'En cours', cls: 'bg-blue-100 text-blue-800' },
  traitee: { label: 'Traitée', cls: 'bg-green-100 text-green-800' },
};

const dateHeure = (iso: string) =>
  new Intl.DateTimeFormat('fr-CA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Toronto' }).format(new Date(iso));

export function DemandesAdmin() {
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const { data, error: err } = await supabase.from('demandes').select('*').eq('type', 'buvette').order('created_at', { ascending: false });
    if (err) setError(err.message);
    setDemandes((data as Demande[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const changerStatut = async (d: Demande, statut: Statut) => {
    setDemandes(prev => prev.map(x => (x.id === d.id ? { ...x, statut } : x)));
    const { error: err } = await supabase.from('demandes').update({ statut }).eq('id', d.id);
    if (err) { alert(`Erreur : ${err.message}`); load(); }
  };

  const supprimer = async (d: Demande) => {
    if (!window.confirm(`Supprimer la demande de « ${d.donnees.organisation || d.donnees.nom} »? C'est définitif.`)) return;
    const { error: err } = await supabase.from('demandes').delete().eq('id', d.id);
    if (err) alert(`Erreur : ${err.message}`);
    else load();
  };

  const exporter = () => {
    const rows = demandes.map(d => {
      const row: Record<string, string> = { 'Reçue le': dateHeure(d.created_at), Statut: STATUTS[d.statut].label };
      BUVETTE_CHAMPS.forEach(c => { row[c.label] = d.donnees?.[c.cle] ?? ''; });
      return row;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Demandes buvette');
    XLSX.writeFile(wb, 'demandes-buvette.xlsx');
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Réservations de la buvette</h1>
            <p className="text-gray-600 mt-1">Les demandes envoyées par le formulaire de la page Buvette mobile.</p>
          </div>
          <button onClick={exporter} disabled={demandes.length === 0}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#536A58] hover:bg-[#4B5A43] text-white rounded-xl font-bold disabled:opacity-50">
            <Download className="w-5 h-5" /> Télécharger pour Excel
          </button>
        </div>

        {error && <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-800 text-sm">{error}</div>}

        {loading ? (
          <Loader2 className="w-6 h-6 animate-spin text-[#536A58]" />
        ) : demandes.length === 0 ? (
          <div className="bg-white rounded-xl border p-10 text-center text-gray-600">Aucune demande pour l'instant.</div>
        ) : (
          <ul className="space-y-4">
            {demandes.map(d => {
              const v = d.donnees || {};
              return (
                <li key={d.id} className={`bg-white rounded-xl border p-5 ${d.statut === 'nouvelle' ? 'border-amber-300 shadow-md' : 'border-gray-200'}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${STATUTS[d.statut].cls}`}>{STATUTS[d.statut].label}</span>
                        <span className="text-xs text-gray-500">{dateHeure(d.created_at)}</span>
                      </div>
                      <p className="mt-1.5 text-lg font-bold text-gray-900">{v.organisation || '—'} <span className="font-normal text-gray-500">· {v.nom}</span></p>
                      <p className="text-sm text-gray-600">{[v.type_organisation, v.formule].filter(Boolean).join(' · ')}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select value={d.statut} onChange={e => changerStatut(d, e.target.value as Statut)}
                              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold" aria-label="Statut de la demande">
                        {Object.entries(STATUTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
                      </select>
                      <button onClick={() => supprimer(d)} className="p-2 rounded-lg text-red-600 hover:bg-red-50" aria-label="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <dl className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4 text-sm">
                    {[['Événement', v.evenement], ['Date(s)', v.dates], ['Lieu', v.lieu], ['Participants', v.participants]].map(([k, val]) => (
                      <div key={k}><dt className="text-gray-500">{k}</dt><dd className="font-semibold text-gray-800">{val || '—'}</dd></div>
                    ))}
                  </dl>
                  {v.message && <p className="mt-3 text-sm text-gray-700 bg-gray-50 rounded-lg p-3 whitespace-pre-line">{v.message}</p>}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {v.courriel && (
                      <a href={`mailto:${v.courriel}?subject=${encodeURIComponent('Votre demande pour la buvette mobile Buvons les Laurentides')}`}
                         className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#536A58] text-white text-sm font-bold hover:bg-[#4B5A43]">
                        <Mail className="w-4 h-4" /> {v.courriel}
                      </a>
                    )}
                    {v.telephone && (
                      <a href={`tel:${v.telephone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-bold text-gray-700 hover:bg-gray-50">
                        <Phone className="w-4 h-4" /> {v.telephone}
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AdminLayout>
  );
}
