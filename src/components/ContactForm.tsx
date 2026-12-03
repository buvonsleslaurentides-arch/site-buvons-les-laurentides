import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Send, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { SITE } from '../lib/site';

/** Champs du formulaire de contact, dans l'ordre de l'export Excel. */
export const CONTACT_CHAMPS: { cle: string; label: string }[] = [
  { cle: 'nom', label: 'Nom' },
  { cle: 'courriel', label: 'Courriel' },
  { cle: 'telephone', label: 'Téléphone' },
  { cle: 'organisation', label: 'Organisation' },
  { cle: 'sujet', label: 'Sujet' },
  { cle: 'message', label: 'Message' },
];

export const SUJETS = [
  'Question générale',
  'Le Passeport',
  'Devenir membre',
  'Partenariat ou commandite',
  'Événements',
  'Médias',
  'Autre',
];

const EMPTY = Object.fromEntries(CONTACT_CHAMPS.map(c => [c.cle, ''])) as Record<string, string>;
const inputCls = 'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-[#536A58] focus:ring-2 focus:ring-[#536A58]/20 outline-none';
const labelCls = 'block text-sm font-bold text-[#3C3C3C] mb-1.5';

export function ContactForm({ sujetInitial }: { sujetInitial?: string }) {
  const [values, setValues] = useState<Record<string, string>>(EMPTY);
  const [piege, setPiege] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sujetInitial && SUJETS.includes(sujetInitial)) setValues(v => ({ ...v, sujet: sujetInitial }));
  }, [sujetInitial]);

  const set = (k: string) => (e: { target: { value: string } }) => setValues(v => ({ ...v, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (piege) return;
    setSending(true);
    try {
      const donnees = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim().slice(0, 3000)]));
      const { error: err } = await supabase.from('demandes').insert({ type: 'contact', donnees });
      if (err) throw err;
      setDone(true);
    } catch {
      setError(`Le message n'a pas pu être envoyé. Réessayez dans un instant, ou appelez-nous au ${SITE.telephone}.`);
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="text-center py-12">
        <CheckCircle2 className="w-16 h-16 text-[#536A58] mx-auto mb-4" />
        <p className="font-display uppercase text-3xl font-bold text-[#536A58]">Message reçu, merci!</p>
        <p className="text-gray-600 mt-3 max-w-md mx-auto">On vous répond le plus rapidement possible. Santé!</p>
        <button type="button" onClick={() => { setValues(EMPTY); setDone(false); }}
                className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-[#536A58] text-[#536A58] font-bold hover:bg-[#536A58] hover:text-white transition-colors">
          Écrire un autre message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <p className={labelCls}>C'est à propos de… *</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Sujet du message">
          {SUJETS.map(s => {
            const on = values.sujet === s;
            return (
              <button key={s} type="button" role="radio" aria-checked={on} onClick={() => setValues(v => ({ ...v, sujet: s }))}
                      className={`px-4 py-2 rounded-full text-sm font-bold border-2 transition-all ${on ? 'bg-[#536A58] border-[#536A58] text-white shadow-md' : 'bg-white border-[#536A58]/20 text-[#536A58] hover:border-[#536A58]'}`}>
                {s}
              </button>
            );
          })}
        </div>
        {/* Champ caché pour rendre le choix obligatoire */}
        <input tabIndex={-1} aria-hidden="true" required value={values.sujet} onChange={() => {}} className="sr-only" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-nom" className={labelCls}>Votre nom *</label>
          <input id="c-nom" required autoComplete="name" className={inputCls} value={values.nom} onChange={set('nom')} />
        </div>
        <div>
          <label htmlFor="c-org" className={labelCls}>Organisation</label>
          <input id="c-org" autoComplete="organization" className={inputCls} value={values.organisation} onChange={set('organisation')} />
        </div>
        <div>
          <label htmlFor="c-courriel" className={labelCls}>Courriel *</label>
          <input id="c-courriel" required type="email" autoComplete="email" className={inputCls} value={values.courriel} onChange={set('courriel')} />
        </div>
        <div>
          <label htmlFor="c-tel" className={labelCls}>Téléphone</label>
          <input id="c-tel" type="tel" autoComplete="tel" className={inputCls} value={values.telephone} onChange={set('telephone')} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="c-msg" className={labelCls}>Votre message *</label>
          <textarea id="c-msg" required rows={6} className={inputCls} value={values.message} onChange={set('message')} />
        </div>
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label htmlFor="c-site">Ne pas remplir</label>
        <input id="c-site" tabIndex={-1} autoComplete="off" value={piege} onChange={e => setPiege(e.target.value)} />
      </div>

      {error && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-xl px-4 py-3">{error}</p>}

      <button type="submit" disabled={sending}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-[#CF9163] hover:bg-[#9C4614] text-white font-display uppercase text-xl font-bold tracking-wide shadow-lg transition-colors disabled:opacity-60">
        {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        {sending ? 'Envoi…' : 'Envoyer mon message'}
      </button>
      <p className="text-xs text-gray-500">* Champs obligatoires.</p>
    </form>
  );
}
