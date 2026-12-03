import { FormEvent, useState } from 'react';
import { CheckCircle2, Send, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { SITE } from '../lib/site';

/** Champs de la demande de réservation, dans l'ordre de l'export Excel. */
export const BUVETTE_CHAMPS: { cle: string; label: string }[] = [
  { cle: 'nom', label: 'Nom' },
  { cle: 'organisation', label: 'Organisation' },
  { cle: 'type_organisation', label: "Type d'organisation" },
  { cle: 'courriel', label: 'Courriel' },
  { cle: 'telephone', label: 'Téléphone' },
  { cle: 'formule', label: 'Formule souhaitée' },
  { cle: 'evenement', label: "Nom de l'événement" },
  { cle: 'dates', label: 'Date(s)' },
  { cle: 'lieu', label: 'Lieu' },
  { cle: 'participants', label: 'Participants attendus' },
  { cle: 'message', label: 'Message' },
];

const TYPES_ORG = ['Municipalité ou MRC', 'Festival ou organisateur d\'événements', 'Entreprise (corporatif)', 'Marché public', 'Événement privé', 'Autre'];
const FORMULES = ['Buvette mobile (extérieur)', 'Kiosque ou bar intérieur', 'Je ne sais pas encore, conseillez-moi!'];
const PARTICIPANTS = ['Moins de 100', '100 à 500', '500 à 2 000', 'Plus de 2 000', 'Je ne sais pas encore'];

const EMPTY = Object.fromEntries(BUVETTE_CHAMPS.map(c => [c.cle, ''])) as Record<string, string>;

const inputCls =
  'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-[#536A58] focus:ring-2 focus:ring-[#536A58]/20 outline-none';
const labelCls = 'block text-sm font-bold text-[#3C3C3C] mb-1.5';

export function BuvetteForm() {
  const [values, setValues] = useState<Record<string, string>>(EMPTY);
  const [piege, setPiege] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: string) => (e: { target: { value: string } }) => setValues(v => ({ ...v, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (piege) return;
    setSending(true);
    try {
      const donnees = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim().slice(0, 1500)]));
      const { error: err } = await supabase.from('demandes').insert({ type: 'buvette', donnees });
      if (err) throw err;
      setDone(true);
    } catch {
      setError(`La demande n'a pas pu être envoyée. Réessayez dans un instant, ou appelez-nous au ${SITE.telephone}.`);
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="text-center py-10">
        <CheckCircle2 className="w-16 h-16 text-[#536A58] mx-auto mb-4" />
        <p className="font-display uppercase text-3xl font-bold text-[#536A58]">Demande reçue, merci!</p>
        <p className="text-gray-600 mt-3 max-w-md mx-auto">
          On vous revient rapidement pour parler de votre événement. D'ici là, on garde une place au frais pour vous.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="b-nom" className={labelCls}>Votre nom *</label>
          <input id="b-nom" required autoComplete="name" className={inputCls} value={values.nom} onChange={set('nom')} />
        </div>
        <div>
          <label htmlFor="b-org" className={labelCls}>Organisation *</label>
          <input id="b-org" required autoComplete="organization" className={inputCls} value={values.organisation} onChange={set('organisation')} />
        </div>
        <div>
          <label htmlFor="b-type" className={labelCls}>Vous êtes… *</label>
          <select id="b-type" required className={inputCls} value={values.type_organisation} onChange={set('type_organisation')}>
            <option value="" disabled>Choisir…</option>
            {TYPES_ORG.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="b-formule" className={labelCls}>Formule souhaitée *</label>
          <select id="b-formule" required className={inputCls} value={values.formule} onChange={set('formule')}>
            <option value="" disabled>Choisir…</option>
            {FORMULES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="b-courriel" className={labelCls}>Courriel *</label>
          <input id="b-courriel" required type="email" autoComplete="email" className={inputCls} value={values.courriel} onChange={set('courriel')} />
        </div>
        <div>
          <label htmlFor="b-tel" className={labelCls}>Téléphone *</label>
          <input id="b-tel" required type="tel" autoComplete="tel" className={inputCls} value={values.telephone} onChange={set('telephone')} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="b-evt" className={labelCls}>Nom de l'événement</label>
          <input id="b-evt" className={inputCls} value={values.evenement} onChange={set('evenement')} placeholder="ex. Fête de la famille de Sainte-Adèle" />
        </div>
        <div>
          <label htmlFor="b-dates" className={labelCls}>Date(s) *</label>
          <input id="b-dates" required className={inputCls} value={values.dates} onChange={set('dates')} placeholder="ex. 12 et 13 juillet 2027" />
        </div>
        <div>
          <label htmlFor="b-lieu" className={labelCls}>Lieu (ville) *</label>
          <input id="b-lieu" required className={inputCls} value={values.lieu} onChange={set('lieu')} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="b-part" className={labelCls}>Nombre de participants attendus</label>
          <select id="b-part" className={inputCls} value={values.participants} onChange={set('participants')}>
            <option value="">Choisir…</option>
            {PARTICIPANTS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="b-msg" className={labelCls}>Parlez-nous de votre événement</label>
          <textarea id="b-msg" rows={4} className={inputCls} value={values.message} onChange={set('message')}
                    placeholder="Ambiance, horaire, services sur place (électricité, eau), produits souhaités…" />
        </div>
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label htmlFor="b-site">Ne pas remplir</label>
        <input id="b-site" tabIndex={-1} autoComplete="off" value={piege} onChange={e => setPiege(e.target.value)} />
      </div>

      {error && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl px-4 py-3">{error}</p>}

      <button type="submit" disabled={sending}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-display uppercase text-xl font-bold tracking-wide shadow-lg transition-colors disabled:opacity-60">
        {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        {sending ? 'Envoi…' : 'Envoyer ma demande'}
      </button>
      <p className="text-xs text-gray-500">* Champs obligatoires. Une demande n'engage à rien : on en jase d'abord.</p>
    </form>
  );
}
