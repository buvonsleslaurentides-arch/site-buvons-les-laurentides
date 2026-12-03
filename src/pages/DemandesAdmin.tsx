import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, Trash2, Loader2, Mail, Phone } from 'lucide-react';
import * as XLSX from 'xlsx';
import { AdminLayout } from '../components/AdminLayout';
import { supabase } from '../lib/supabase';
import { BUVETTE_CHAMPS } from '../components/BuvetteForm';
import { CONTACT_CHAMPS } from '../components/ContactForm';

type TypeDemande = 'buvette' | 'contact';
const ONGLETS: Record<TypeDemande, { label: string; champs: { cle: string; label: string }[]; fichier: string; sujet: string }> = {
  buvette: { label: 'Réservations buvette', champs: BUVETTE_CHAMPS, fichier: 'demandes-buvette.xlsx', sujet: 'Votre demande pour la buvette mobile Buvons les Laurentides' },
  contact: { label: 'Messages de contact', champs: CONTACT_CHAMPS, fichier: 'messages-contact.xlsx', sujet: 'Votre message à Buvons les Laurentides' },
};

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
  const [params] = useSearchParams();
  const type: TypeDemande = params.get('type') === 'contact' ? 'contact' : 'buvette';
  const onglet = ONGLETS[type];
  const [nouvelles, setNouvelles] = useState<Record<string, number>>({});
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error: err } = await supabase.from('demandes').select('*').eq('type', type).order('created_at', { ascending: false });
    const { data: toutes } = await supabase.from('demandes').select('type').eq('statut', 'nouvelle');
    const c: Record<string, number> = {};
    (toutes || []).forEach((d: { type: string }) => { c[d.type] = (c[d.type] || 0) + 1; });
    setNouvelles(c);
    if (err) setError(err.message);
    setDemandes((data as Demande[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [type]); // eslint-disable-line react-hooks/exhaustive-deps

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
      onglet.champs.forEach(c => { row[c.label] = d.donnees?.[c.cle] ?? ''; });
      return row;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, onglet.label.slice(0, 30));
    XLSX.writeFile(wb, onglet.fichier);
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8 max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Demandes reçues</h1>
            <p className="text-gray-600 mt-1">Les formulaires de la page Buvette mobile et de la page Contact.</p>
          </div>
          <button onClick={exporter} disabled={demandes.length === 0}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#536A58] hover:bg-[#4B5A43] text-white rounded-xl font-bold disabled:opacity-50">
            <Download className="w-5 h-5" /> Télécharger pour Excel
          </button>
        </div>

        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {(Object.keys(ONGLETS) as TypeDemande[]).map(t => (
            <Link key={t} to={`/admin/demandes?type=${t}`}
                  className={`px-4 py-3 -mb-px border-b-2 font-bold text-sm flex items-center gap-2 ${t === type ? 'border-[#536A58] text-[#536A58]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
              {ONGLETS[t].label}
              {(nouvelles[t] || 0) > 0 && <span className="min-w-[1.25rem] h-5 px-1.5 rounded-full bg-[#CF9163] text-white text-xs flex items-center justify-center">{nouvelles[t]}</span>}
            </Link>
          ))}
        </div>

        {error && <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-800 text-sm">{error}</div>}

        {loading ? (
          <Loader2 className="w-6 h-6 animate-spin text-[#536A58]" />
        ) : demandes.length === 0 ? (
          <div className="bg-white rounded-xl border p-10 text-center text-gray-600">Rien de nouveau pour l'instant.</div>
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
                      <p className="mt-1.5 text-lg font-bold text-gray-900">{type === 'contact' ? v.nom : (v.organisation || '—')} <span className="font-normal text-gray-500">· {type === 'contact' ? (v.organisation || 'particulier') : v.nom}</span></p>
                      <p className="text-sm text-gray-600">{type === 'contact' ? v.sujet : [v.type_organisation, v.formule].filter(Boolean).join(' · ')}</p>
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
                  {type === 'buvette' && <dl className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4 text-sm">
                    {[['Événement', v.evenement], ['Date(s)', v.dates], ['Lieu', v.lieu], ['Participants', v.participants]].map(([k, val]) => (
                      <div key={k}><dt className="text-gray-500">{k}</dt><dd className="font-semibold text-gray-800">{val || '—'}</dd></div>
                    ))}
                  </dl>}
                  {v.message && <p className="mt-3 text-sm text-gray-700 bg-gray-50 rounded-lg p-3 whitespace-pre-line">{v.message}</p>}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {v.courriel && (
                      <a href={`mailto:${v.courriel}?subject=${encodeURIComponent(onglet.sujet)}`}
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
