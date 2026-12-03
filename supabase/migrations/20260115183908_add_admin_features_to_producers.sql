/*
  # Ajout des fonctionnalités administrateur

  1. Modifications de la table producers
    - Ajout de `active` (boolean) - Pour activer/désactiver temporairement
    - Ajout de `internal_notes` (text) - Notes internes non visibles publiquement
    - Ajout de `google_place_id` (text) - Place ID Google pour API
    - Ajout de `google_maps_url` (text) - URL Google Maps directe
    - Ajout de `city` (text) - Ville/région pour faciliter les recherches
    - Ajout de `deleted_at` (timestamptz) - Soft delete

  2. Sécurité
    - Mise à jour des politiques RLS pour accès admin
    - Les utilisateurs publics ne voient que les producteurs actifs
    - Les admins voient tout

  3. Index
    - Index sur `active` pour les requêtes publiques
    - Index sur `deleted_at` pour le soft delete
*/

-- Ajouter les nouvelles colonnes
ALTER TABLE producers ADD COLUMN IF NOT EXISTS active boolean DEFAULT true;
ALTER TABLE producers ADD COLUMN IF NOT EXISTS internal_notes text;
ALTER TABLE producers ADD COLUMN IF NOT EXISTS google_place_id text;
ALTER TABLE producers ADD COLUMN IF NOT EXISTS google_maps_url text;
ALTER TABLE producers ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE producers ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

-- Créer un index pour les requêtes publiques (producteurs actifs et non supprimés)
CREATE INDEX IF NOT EXISTS idx_producers_active ON producers (active) WHERE deleted_at IS NULL;

-- Créer un index pour le soft delete
CREATE INDEX IF NOT EXISTS idx_producers_deleted ON producers (deleted_at);

-- Mettre à jour la politique de lecture publique pour exclure les producteurs inactifs et supprimés
DROP POLICY IF EXISTS "Producers are viewable by everyone" ON producers;

CREATE POLICY "Active producers are viewable by everyone"
  ON producers FOR SELECT
  USING (active = true AND deleted_at IS NULL);

-- Politique pour les admins : tout voir
CREATE POLICY "Admins can view all producers"
  ON producers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

-- Politique pour les admins : créer des producteurs
CREATE POLICY "Admins can insert producers"
  ON producers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

-- Politique pour les admins : modifier des producteurs
CREATE POLICY "Admins can update producers"
  ON producers FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

-- Politique pour les admins : supprimer des producteurs (soft delete)
CREATE POLICY "Admins can delete producers"
  ON producers FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_app_meta_data->>'role' = 'admin'
    )
  );

-- Mettre à jour les producteurs existants pour ajouter les villes
UPDATE producers SET city = 'Saint-Sauveur' WHERE name = 'Microbrasserie Cheval Blanc';
UPDATE producers SET city = 'Saint-Eustache' WHERE name = 'Vignoble Rivière du Chêne';
UPDATE producers SET city = 'Saint-Sauveur' WHERE name = 'Distillerie Shefford';
UPDATE producers SET city = 'Mont-Saint-Grégoire' WHERE name = 'Cidrerie et Verger Léo Boutin';
UPDATE producers SET city = 'Mont-Tremblant' WHERE name = 'Café Brûlerie des Monts';
UPDATE producers SET city = 'Mont-Tremblant' WHERE name = 'Microbrasserie Saint-Arnould';
UPDATE producers SET city = 'Saint-François-de-Sales' WHERE name = 'Fromagerie du Vieux Saint-François';
UPDATE producers SET city = 'Sainte-Adèle' WHERE name = 'Marché Public de Sainte-Adèle';
UPDATE producers SET city = 'Saint-Joseph-du-Lac' WHERE name = 'Domaine Labranche';
UPDATE producers SET city = 'Sainte-Agathe-des-Monts' WHERE name = 'Distillerie Mitis';
