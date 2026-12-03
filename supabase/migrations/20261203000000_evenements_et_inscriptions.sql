/*
  # Événements et inscriptions — Buvons les Laurentides

  À exécuter UNE fois dans Supabase : SQL Editor > New query > coller > Run.

  1. Table `events` : les événements affichés sur le site (concours, festivals, buvette…)
     - statut `brouillon` (invisible), `publie` (visible), `archive` (retiré du site)
     - un événement publié dont la date de fin est passée s'affiche dans « Éditions passées »
     - `en_vedette` : affiché dans le bandeau « À l'affiche » de l'accueil
     - `formulaire` : type de formulaire d'inscription (`aucun` ou `concours_erable`)
  2. Table `event_registrations` : les inscriptions envoyées par les formulaires
  3. Stockage `event-images` : les images des événements
  4. Sécurité (RLS)
     - le public lit seulement les événements publiés
     - le public peut envoyer une inscription seulement si l'événement est publié,
       a un formulaire et que la date limite n'est pas passée ; il ne peut rien lire
     - les administrateurs (rôle admin ou superadmin) peuvent tout gérer
  5. Fiche de départ du Concours de la meilleure bière à l'érable (en brouillon)
*/

-- ── 1. Événements ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  titre text NOT NULL,
  sous_titre text,
  date_debut date,
  date_fin date,
  horaire text,
  lieu text,
  adresse text,
  image_url text,
  resume text,
  contenu text,
  bouton_texte text,
  bouton_lien text,
  formulaire text NOT NULL DEFAULT 'aucun'
    CHECK (formulaire IN ('aucun', 'concours_erable')),
  date_limite_inscription date,
  statut text NOT NULL DEFAULT 'brouillon'
    CHECK (statut IN ('brouillon', 'publie', 'archive')),
  en_vedette boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_statut_dates ON public.events (statut, date_debut);

CREATE OR REPLACE FUNCTION public.events_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_events_updated_at ON public.events;
CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.events_set_updated_at();

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public peut lire les evenements publies" ON public.events;
CREATE POLICY "Public peut lire les evenements publies"
  ON public.events FOR SELECT
  TO anon, authenticated
  USING (statut = 'publie');

DROP POLICY IF EXISTS "Admins peuvent tout lire (evenements)" ON public.events;
CREATE POLICY "Admins peuvent tout lire (evenements)"
  ON public.events FOR SELECT
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));

DROP POLICY IF EXISTS "Admins peuvent creer (evenements)" ON public.events;
CREATE POLICY "Admins peuvent creer (evenements)"
  ON public.events FOR INSERT
  TO authenticated
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));

DROP POLICY IF EXISTS "Admins peuvent modifier (evenements)" ON public.events;
CREATE POLICY "Admins peuvent modifier (evenements)"
  ON public.events FOR UPDATE
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'))
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));

DROP POLICY IF EXISTS "Admins peuvent supprimer (evenements)" ON public.events;
CREATE POLICY "Admins peuvent supprimer (evenements)"
  ON public.events FOR DELETE
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));

-- ── 2. Inscriptions ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.event_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  donnees jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT donnees_taille CHECK (octet_length(donnees::text) < 8000)
);

CREATE INDEX IF NOT EXISTS idx_event_registrations_event ON public.event_registrations (event_id, created_at);

ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public peut s'inscrire si ouvert" ON public.event_registrations;
CREATE POLICY "Public peut s'inscrire si ouvert"
  ON public.event_registrations FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_id
        AND e.statut = 'publie'
        AND e.formulaire <> 'aucun'
        AND (e.date_limite_inscription IS NULL
             OR e.date_limite_inscription >= (now() AT TIME ZONE 'America/Toronto')::date)
    )
  );

DROP POLICY IF EXISTS "Admins peuvent lire (inscriptions)" ON public.event_registrations;
CREATE POLICY "Admins peuvent lire (inscriptions)"
  ON public.event_registrations FOR SELECT
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));

DROP POLICY IF EXISTS "Admins peuvent supprimer (inscriptions)" ON public.event_registrations;
CREATE POLICY "Admins peuvent supprimer (inscriptions)"
  ON public.event_registrations FOR DELETE
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));

-- ── 3. Images des événements ───────────────────────────────────────────────

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('event-images', 'event-images', true, 5242880,
        ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public peut voir les images d'evenements" ON storage.objects;
CREATE POLICY "Public peut voir les images d'evenements"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'event-images' AND name IS NOT NULL);

DROP POLICY IF EXISTS "Admins peuvent televerser des images d'evenements" ON storage.objects;
CREATE POLICY "Admins peuvent televerser des images d'evenements"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'event-images'
              AND (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));

DROP POLICY IF EXISTS "Admins peuvent modifier des images d'evenements" ON storage.objects;
CREATE POLICY "Admins peuvent modifier des images d'evenements"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'event-images'
         AND (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));

DROP POLICY IF EXISTS "Admins peuvent supprimer des images d'evenements" ON storage.objects;
CREATE POLICY "Admins peuvent supprimer des images d'evenements"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'event-images'
         AND (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));

-- ── 4. Fiche de départ : Concours de la meilleure bière à l'érable ──────────
-- Créée en BROUILLON : vérifier la date, le lieu et les textes dans
-- l'administration, puis passer le statut à « Publié ».

INSERT INTO public.events (
  slug, titre, sous_titre, date_debut, date_fin, lieu, resume, contenu,
  formulaire, date_limite_inscription, statut, en_vedette
) VALUES (
  'concours-biere-erable-2027',
  'Concours de la meilleure bière à l''érable',
  '3e édition — au temps des sucres',
  '2027-02-19',
  '2027-02-19',
  'Cabane à sucre Au milieu des champs, Mirabel',
  'Brasseries : inscrivez votre bière à l''érable d''ici le 31 décembre 2026. Le jour du concours, le public déguste toutes les bières en lice, vote pour sa préférée et savoure un repas de cabane à sucre.',
  E'## Un concours qui fait sa place\nLes deux premières éditions du concours se sont tenues dans le cadre du Festival Bière des Bois. Pour sa 3e édition, le concours devient un événement à part entière, présenté dans une cabane à sucre.\n\n## Comment ça se passe\nLes bières en lice sont évaluées par un jury. Le public, lui, les déguste toutes, vote aussi pour sa préférée et profite d''un repas de cabane à sucre.\n\n## Pour inscrire votre bière\n- Un seul critère : la recette doit contenir de l''érable (sirop, eau d''érable ou tout autre ingrédient de l''érable).\n- Date limite d''inscription : 31 décembre 2026.\n- Chaque brasserie fournit au moins une caisse de 24 canettes, pour le jury et les échantillons du public.\n- Les canettes doivent nous parvenir au plus tard le 12 février 2027.\n- Une inscription par bière : remplissez le formulaire une fois pour chacune.\n\n## Les éditions précédentes\n[À compléter : gagnants des éditions 1 et 2, photos]\n\n## Nos partenaires\n[À compléter : commanditaires]',
  'concours_erable',
  '2026-12-31',
  'brouillon',
  true
)
ON CONFLICT (slug) DO NOTHING;
