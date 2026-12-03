import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload, Loader2, X, Info } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { supabase } from '../lib/supabase';
import { EventFormulaire, EventStatut, FORMULAIRE_LABELS, SiteEvent, eventImageSrc, slugify } from '../lib/events';

type FormState = {
  titre: string; slug: string; sous_titre: string; date_debut: string; date_fin: string; horaire: string;
  lieu: string; adresse: string; image_url: string; resume: string; contenu: string;
  bouton_texte: string; bouton_lien: string; formulaire: EventFormulaire; date_limite_inscription: string;
  statut: EventStatut; en_vedette: boolean;
};

const EMPTY: FormState = {
  titre: '', slug: '', sous_titre: '', date_debut: '', date_fin: '', horaire: '', lieu: '', adresse: '',
  image_url: '', resume: '', contenu: '', bouton_texte: '', bouton_lien: '', formulaire: 'aucun',
  date_limite_inscription: '', statut: 'brouillon', en_vedette: false,
};

const input = 'w-full rounded-lg border border-gray-300 px-3.5 py-2.5 focus:border-[#536A58] focus:ring-2 focus:ring-[#536A58]/20 outline-none bg-white';
const label = 'block text-sm font-bold text-gray-800 mb-1';
const help = 'text-xs text-gray-500 mt-1';

export function EventForm() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id;
  const navigate = useNavigate();
  const [f, setF] = useState<FormState>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isNew) return;
    supabase.from('events').select('*').eq('id', id).single().then(({ data, error: err }) => {
      if (err || !data) { setError("Événement introuvable."); setLoading(false); return; }
      const e = data as SiteEvent;
      setF({
        titre: e.titre, slug: e.slug, sous_titre: e.sous_titre || '', date_debut: e.date_debut || '',
        date_fin: e.date_fin || '', horaire: e.horaire || '', lieu: e.lieu || '', adresse: e.adresse || '',
        image_url: e.image_url || '', resume: e.resume || '', contenu: e.contenu || '',
        bouton_texte: e.bouton_texte || '', bouton_lien: e.bouton_lien || '', formulaire: e.formulaire,
        date_limite_inscription: e.date_limite_inscription || '', statut: e.statut, en_vedette: e.en_vedette,
      });
      setSlugTouched(true);
      setLoading(false);
    });
  }, [id, isNew]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF(prev => ({ ...prev, [k]: v }));

  const onTitre = (v: string) => {
    setF(prev => ({ ...prev, titre: v, slug: slugTouched ? prev.slug : slugify(v) }));
  };

  const uploadImage = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const name = `${slugify(f.slug || f.titre || 'evenement')}-${Date.now()}.${ext}`;
      const { error: err } = await supabase.storage.from('event-images').upload(name, file, { cacheControl: '31536000', upsert: false });
      if (err) throw err;
      set('image_url', name);
    } catch (e) {
      setError(`L'image n'a pas pu être téléversée : ${e instanceof Error ? e.message : 'erreur inconnue'}`);
    } finally {
      setUploading(false);
    }
  };

  const save = async (ev: FormEvent) => {
    ev.preventDefault();
    setError(null);
    if (!f.titre.trim()) { setError('Le titre est obligatoire.'); return; }
    const slug = slugify(f.slug || f.titre);
    if (!slug) { setError("L'adresse de la page est invalide."); return; }
    if (f.date_debut && f.date_fin && f.date_fin < f.date_debut) { setError('La date de fin est avant la date de début.'); return; }

    const nullIfEmpty = (s: string) => (s.trim() === '' ? null : s.trim());
    const payload = {
      titre: f.titre.trim(), slug, sous_titre: nullIfEmpty(f.sous_titre),
      date_debut: nullIfEmpty(f.date_debut), date_fin: nullIfEmpty(f.date_fin) || nullIfEmpty(f.date_debut),
      horaire: nullIfEmpty(f.horaire), lieu: nullIfEmpty(f.lieu), adresse: nullIfEmpty(f.adresse),
      image_url: nullIfEmpty(f.image_url), resume: nullIfEmpty(f.resume), contenu: nullIfEmpty(f.contenu),
      bouton_texte: nullIfEmpty(f.bouton_texte), bouton_lien: nullIfEmpty(f.bouton_lien),
      formulaire: f.formulaire, date_limite_inscription: f.formulaire === 'aucun' ? null : nullIfEmpty(f.date_limite_inscription),
      statut: f.statut, en_vedette: f.en_vedette,
    };

    setSaving(true);
    const res = isNew
      ? await supabase.from('events').insert(payload)
      : await supabase.from('events').update(payload).eq('id', id);
    setSaving(false);
    if (res.error) {
      setError(res.error.code === '23505'
        ? 'Cette adresse de page est déjà utilisée par un autre événement : modifiez-la.'
        : `Erreur : ${res.error.message}`);
      return;
    }
    navigate('/admin/evenements');
  };

  const img = eventImageSrc(f.image_url || null);

  if (loading) {
    return <AdminLayout><div className="p-8"><Loader2 className="w-6 h-6 animate-spin text-[#536A58]" /></div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <form onSubmit={save} className="p-6 lg:p-8 max-w-4xl space-y-6">
        <Link to="/admin/evenements" className="inline-flex items-center gap-2 text-[#536A58] font-bold">
          <ArrowLeft className="w-4 h-4" /> Retour aux événements
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">{isNew ? 'Nouvel événement' : 'Modifier l\'événement'}</h1>

        {error && <div className="p-4 rounded-xl bg-red-50 text-red-800 text-sm">{error}</div>}

        {/* Publication */}
        <section className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-bold text-lg text-gray-900">Publication</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="statut">Statut</label>
              <select id="statut" className={input} value={f.statut} onChange={e => set('statut', e.target.value as EventStatut)}>
                <option value="brouillon">Brouillon — invisible sur le site</option>
                <option value="publie">Publié — visible sur le site</option>
                <option value="archive">Archivé — retiré du site</option>
              </select>
              <p className={help}>Une fois la date passée, un événement publié glisse tout seul dans « Éditions passées ».</p>
            </div>
            <div className="flex items-start gap-3 pt-6">
              <input id="vedette" type="checkbox" className="mt-1 w-5 h-5 accent-[#536A58]" checked={f.en_vedette} onChange={e => set('en_vedette', e.target.checked)} />
              <label htmlFor="vedette" className="text-sm">
                <span className="font-bold text-gray-800">À l'affiche sur l'accueil</span>
                <span className="block text-gray-500">Affiché dans le bandeau de la page d'accueil jusqu'à la fin de l'événement.</span>
              </label>
            </div>
          </div>
        </section>

        {/* Infos */}
        <section className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-bold text-lg text-gray-900">Informations</h2>
          <div>
            <label className={label} htmlFor="titre">Titre *</label>
            <input id="titre" required className={input} value={f.titre} onChange={e => onTitre(e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="sous_titre">Sous-titre</label>
            <input id="sous_titre" className={input} value={f.sous_titre} onChange={e => set('sous_titre', e.target.value)} placeholder="ex. 3e édition" />
          </div>
          <div>
            <label className={label} htmlFor="slug">Adresse de la page</label>
            <div className="flex items-center rounded-lg border border-gray-300 bg-gray-50 overflow-hidden focus-within:ring-2 focus-within:ring-[#536A58]/20">
              <span className="px-3 text-sm text-gray-500 whitespace-nowrap">/evenements/</span>
              <input id="slug" className="flex-1 px-2 py-2.5 outline-none bg-white" value={f.slug}
                     onChange={e => { setSlugTouched(true); set('slug', e.target.value); }} onBlur={() => set('slug', slugify(f.slug))} />
            </div>
            <p className={help}>Créée automatiquement à partir du titre. Évitez de la changer une fois l'événement partagé.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={label} htmlFor="date_debut">Date de début</label>
              <input id="date_debut" type="date" className={input} value={f.date_debut} onChange={e => set('date_debut', e.target.value)} />
            </div>
            <div>
              <label className={label} htmlFor="date_fin">Date de fin</label>
              <input id="date_fin" type="date" className={input} value={f.date_fin} onChange={e => set('date_fin', e.target.value)} />
              <p className={help}>Laisser vide si l'événement dure une journée.</p>
            </div>
            <div>
              <label className={label} htmlFor="horaire">Heures</label>
              <input id="horaire" className={input} value={f.horaire} onChange={e => set('horaire', e.target.value)} placeholder="ex. 17 h à 22 h" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="lieu">Lieu</label>
              <input id="lieu" className={input} value={f.lieu} onChange={e => set('lieu', e.target.value)} placeholder="ex. Cabane à sucre…, Mirabel" />
            </div>
            <div>
              <label className={label} htmlFor="adresse">Adresse (pour le lien Google Maps)</label>
              <input id="adresse" className={input} value={f.adresse} onChange={e => set('adresse', e.target.value)} />
            </div>
          </div>
        </section>

        {/* Image */}
        <section className="bg-white rounded-xl border p-5 space-y-3">
          <h2 className="font-bold text-lg text-gray-900">Image</h2>
          {img ? (
            <div className="relative inline-block">
              <img src={img} alt="" className="h-40 rounded-lg object-cover" />
              <button type="button" onClick={() => set('image_url', '')} className="absolute top-2 right-2 bg-white/90 rounded-full p-1 shadow" aria-label="Retirer l'image">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Aucune image. Format horizontal recommandé (au moins 1600 × 900 pixels), 5 Mo maximum.</p>
          )}
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border-2 border-dashed border-gray-300 text-gray-700 font-bold cursor-pointer hover:border-[#536A58]">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {uploading ? 'Téléversement…' : 'Choisir une image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading}
                   onChange={e => { const file = e.target.files?.[0]; if (file) uploadImage(file); e.target.value = ''; }} />
          </label>
        </section>

        {/* Texte */}
        <section className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-bold text-lg text-gray-900">Texte</h2>
          <div>
            <label className={label} htmlFor="resume">Résumé</label>
            <textarea id="resume" rows={3} className={input} value={f.resume} onChange={e => set('resume', e.target.value)} />
            <p className={help}>Deux ou trois phrases : affiché sur les cartes, l'accueil et en haut de la page.</p>
          </div>
          <div>
            <label className={label} htmlFor="contenu">Contenu de la page</label>
            <textarea id="contenu" rows={16} className={`${input} font-mono text-sm`} value={f.contenu} onChange={e => set('contenu', e.target.value)} />
            <div className="mt-2 flex gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg p-3">
              <Info className="w-4 h-4 flex-shrink-0 text-[#6B9299]" />
              <span>
                Ligne vide = nouveau paragraphe · <code>## Titre</code> = sous-titre · <code>- texte</code> = liste à puces ·
                <code> **texte**</code> = gras · les liens https://… deviennent cliquables.
              </span>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="bouton_texte">Bouton : texte</label>
              <input id="bouton_texte" className={input} value={f.bouton_texte} onChange={e => set('bouton_texte', e.target.value)} placeholder="ex. Acheter des billets" />
            </div>
            <div>
              <label className={label} htmlFor="bouton_lien">Bouton : lien</label>
              <input id="bouton_lien" type="url" className={input} value={f.bouton_lien} onChange={e => set('bouton_lien', e.target.value)} placeholder="https://…" />
            </div>
          </div>
        </section>

        {/* Formulaire */}
        <section className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-bold text-lg text-gray-900">Formulaire d'inscription</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="formulaire">Type de formulaire</label>
              <select id="formulaire" className={input} value={f.formulaire} onChange={e => set('formulaire', e.target.value as EventFormulaire)}>
                {Object.entries(FORMULAIRE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            {f.formulaire !== 'aucun' && (
              <div>
                <label className={label} htmlFor="limite">Date limite d'inscription</label>
                <input id="limite" type="date" className={input} value={f.date_limite_inscription} onChange={e => set('date_limite_inscription', e.target.value)} />
                <p className={help}>Le formulaire se ferme automatiquement après cette date.</p>
              </div>
            )}
          </div>
        </section>

        <div className="flex gap-3 sticky bottom-0 bg-gray-50 py-4">
          <button type="submit" disabled={saving || uploading} className="inline-flex items-center gap-2 px-6 py-3 bg-[#536A58] hover:bg-[#4B5A43] text-white rounded-xl font-bold disabled:opacity-60">
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />} Enregistrer
          </button>
          <Link to="/admin/evenements" className="px-6 py-3 rounded-xl border font-bold text-gray-700 hover:bg-white">Annuler</Link>
        </div>
      </form>
    </AdminLayout>
  );
}
