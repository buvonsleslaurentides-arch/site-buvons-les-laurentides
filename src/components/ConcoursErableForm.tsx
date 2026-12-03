import { FormEvent, useState } from 'react';
import { CheckCircle2, Send, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

/** Champs du formulaire, dans l'ordre de l'export Excel. */
export const CONCOURS_ERABLE_CHAMPS: { cle: string; label: string }[] = [
  { cle: 'prenom', label: 'Prénom' },
  { cle: 'nom', label: 'Nom' },
  { cle: 'brasserie', label: 'Brasserie' },
  { cle: 'biere', label: 'Nom de la bière' },
  { cle: 'style', label: 'Style de bière' },
  { cle: 'alcool', label: '% alcool' },
  { cle: 'ingredient_erable', label: "Ingrédient d'érable" },
  { cle: 'courriel', label: 'Courriel' },
  { cle: 'telephone', label: 'Téléphone' },
  { cle: 'commentaires', label: 'Commentaires' },
];

const INGREDIENTS = ["Sirop d'érable", "Eau d'érable (sève)", "Sucre ou tire d'érable", 'Plusieurs ingrédients', 'Autre (précisez en commentaire)'];

const EMPTY = Object.fromEntries(CONCOURS_ERABLE_CHAMPS.map(c => [c.cle, ''])) as Record<string, string>;

const inputCls =
  'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-[#536A58] focus:ring-2 focus:ring-[#536A58]/20 outline-none';
const labelCls = 'block text-sm font-bold text-[#3C3C3C] mb-1.5';

export function ConcoursErableForm({ eventId }: { eventId: string }) {
  const [values, setValues] = useState<Record<string, string>>(EMPTY);
  const [piege, setPiege] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set = (k: string) => (e: { target: { value: string } }) =>
    setValues(v => ({ ...v, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (piege) return; // robot
    setSending(true);
    try {
      const donnees = Object.fromEntries(
        Object.entries(values).map(([k, v]) => [k, v.trim().slice(0, 1000)])
      );
      const { error: err } = await supabase.from('event_registrations').insert({ event_id: eventId, donnees });
      if (err) throw err;
      setDone(values.biere);
      setValues(v => ({ ...EMPTY, prenom: v.prenom, nom: v.nom, brasserie: v.brasserie, courriel: v.courriel, telephone: v.telephone }));
    } catch {
      setError("L'inscription n'a pas pu être envoyée. Vérifiez votre connexion et réessayez, ou écrivez-nous directement.");
    } finally {
      setSending(false);
    }
  };

  if (done !== null) {
    return (
      <div className="text-center py-6">
        <CheckCircle2 className="w-14 h-14 text-[#536A58] mx-auto mb-3" />
        <p className="text-xl font-extrabold text-[#536A58]">Inscription reçue, merci!</p>
        <p className="text-gray-600 mt-2">
          La bière <strong>{done}</strong> est inscrite au concours. Nous vous écrirons pour la suite
          (livraison des canettes et déroulement de la journée).
        </p>
        <button
          type="button"
          onClick={() => setDone(null)}
          className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-[#536A58] text-[#536A58] font-bold hover:bg-[#536A58] hover:text-white transition-colors"
        >
          Inscrire une autre bière
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="prenom" className={labelCls}>Prénom *</label>
          <input id="prenom" required autoComplete="given-name" className={inputCls} value={values.prenom} onChange={set('prenom')} />
        </div>
        <div>
          <label htmlFor="nom" className={labelCls}>Nom *</label>
          <input id="nom" required autoComplete="family-name" className={inputCls} value={values.nom} onChange={set('nom')} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="brasserie" className={labelCls}>Nom de la brasserie *</label>
          <input id="brasserie" required autoComplete="organization" className={inputCls} value={values.brasserie} onChange={set('brasserie')} />
        </div>
        <div>
          <label htmlFor="biere" className={labelCls}>Nom de la bière *</label>
          <input id="biere" required className={inputCls} value={values.biere} onChange={set('biere')} />
        </div>
        <div>
          <label htmlFor="style" className={labelCls}>Style de bière *</label>
          <input id="style" required placeholder="ex. Stout, Scotch ale, Saison…" className={inputCls} value={values.style} onChange={set('style')} />
        </div>
        <div>
          <label htmlFor="alcool" className={labelCls}>% d'alcool *</label>
          <input id="alcool" required type="number" inputMode="decimal" min="0" max="25" step="0.1" placeholder="ex. 6.5" className={inputCls} value={values.alcool} onChange={set('alcool')} />
        </div>
        <div>
          <label htmlFor="ingredient" className={labelCls}>Ingrédient d'érable utilisé *</label>
          <select id="ingredient" required className={inputCls} value={values.ingredient_erable} onChange={set('ingredient_erable')}>
            <option value="" disabled>Choisir…</option>
            {INGREDIENTS.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="courriel" className={labelCls}>Courriel *</label>
          <input id="courriel" required type="email" autoComplete="email" className={inputCls} value={values.courriel} onChange={set('courriel')} />
        </div>
        <div>
          <label htmlFor="telephone" className={labelCls}>Téléphone *</label>
          <input id="telephone" required type="tel" autoComplete="tel" className={inputCls} value={values.telephone} onChange={set('telephone')} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="commentaires" className={labelCls}>Commentaires</label>
          <textarea id="commentaires" rows={4} className={inputCls} value={values.commentaires} onChange={set('commentaires')} />
        </div>
      </div>

      {/* Champ piège invisible pour bloquer les robots */}
      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label htmlFor="site_web">Ne pas remplir</label>
        <input id="site_web" tabIndex={-1} autoComplete="off" value={piege} onChange={e => setPiege(e.target.value)} />
      </div>

      {error && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl px-4 py-3">{error}</p>}

      <button
        type="submit"
        disabled={sending}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-extrabold shadow-lg transition-colors disabled:opacity-60"
      >
        {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        {sending ? 'Envoi…' : 'Inscrire ma bière'}
      </button>
      <p className="text-xs text-gray-500">* Champs obligatoires. Une inscription par bière.</p>
    </form>
  );
}
