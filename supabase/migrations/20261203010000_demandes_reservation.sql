-- Demandes reçues par les formulaires du site (ex. réservation de la buvette mobile)
-- (appliquée le 3 décembre 2026 par le connecteur Supabase)
CREATE TABLE IF NOT EXISTS public.demandes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('buvette')),
  donnees jsonb NOT NULL,
  statut text NOT NULL DEFAULT 'nouvelle' CHECK (statut IN ('nouvelle', 'en_cours', 'traitee')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT demandes_taille CHECK (octet_length(donnees::text) < 8000)
);
CREATE INDEX IF NOT EXISTS idx_demandes_type_date ON public.demandes (type, created_at DESC);
ALTER TABLE public.demandes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public peut envoyer une demande" ON public.demandes;
CREATE POLICY "Public peut envoyer une demande" ON public.demandes FOR INSERT TO anon, authenticated WITH CHECK (statut = 'nouvelle');
DROP POLICY IF EXISTS "Admins peuvent lire (demandes)" ON public.demandes;
CREATE POLICY "Admins peuvent lire (demandes)" ON public.demandes FOR SELECT TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));
DROP POLICY IF EXISTS "Admins peuvent modifier (demandes)" ON public.demandes;
CREATE POLICY "Admins peuvent modifier (demandes)" ON public.demandes FOR UPDATE TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin')) WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));
DROP POLICY IF EXISTS "Admins peuvent supprimer (demandes)" ON public.demandes;
CREATE POLICY "Admins peuvent supprimer (demandes)" ON public.demandes FOR DELETE TO authenticated USING ((auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin', 'superadmin'));
