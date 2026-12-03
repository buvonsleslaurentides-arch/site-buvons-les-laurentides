/*
  # Correction des politiques RLS pour supporter superadmin
  
  1. Modifications
    - Mise à jour de toutes les politiques admin pour accepter aussi le rôle 'superadmin'
    - Les utilisateurs avec role='admin' OU role='superadmin' peuvent gérer les producteurs
  
  2. Politiques mises à jour
    - "Admins can view all producers" - Lecture pour admin et superadmin
    - "Admins can insert producers" - Insertion pour admin et superadmin
    - "Admins can update producers" - Modification pour admin et superadmin
    - "Admins can delete producers" - Suppression pour admin et superadmin
*/

-- Supprimer les anciennes politiques
DROP POLICY IF EXISTS "Admins can view all producers" ON producers;
DROP POLICY IF EXISTS "Admins can insert producers" ON producers;
DROP POLICY IF EXISTS "Admins can update producers" ON producers;
DROP POLICY IF EXISTS "Admins can delete producers" ON producers;

-- Politique pour les admins : tout voir (admin OU superadmin)
CREATE POLICY "Admins can view all producers"
  ON producers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (
        auth.users.raw_app_meta_data->>'role' = 'admin'
        OR auth.users.raw_app_meta_data->>'role' = 'superadmin'
      )
    )
  );

-- Politique pour les admins : créer des producteurs (admin OU superadmin)
CREATE POLICY "Admins can insert producers"
  ON producers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (
        auth.users.raw_app_meta_data->>'role' = 'admin'
        OR auth.users.raw_app_meta_data->>'role' = 'superadmin'
      )
    )
  );

-- Politique pour les admins : modifier des producteurs (admin OU superadmin)
CREATE POLICY "Admins can update producers"
  ON producers FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (
        auth.users.raw_app_meta_data->>'role' = 'admin'
        OR auth.users.raw_app_meta_data->>'role' = 'superadmin'
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (
        auth.users.raw_app_meta_data->>'role' = 'admin'
        OR auth.users.raw_app_meta_data->>'role' = 'superadmin'
      )
    )
  );

-- Politique pour les admins : supprimer des producteurs (admin OU superadmin)
CREATE POLICY "Admins can delete producers"
  ON producers FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (
        auth.users.raw_app_meta_data->>'role' = 'admin'
        OR auth.users.raw_app_meta_data->>'role' = 'superadmin'
      )
    )
  );
