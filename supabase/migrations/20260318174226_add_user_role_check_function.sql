/*
  # Fonction pour vérifier le rôle d'un utilisateur
  
  1. Nouvelle fonction
    - `is_admin_or_superadmin()` - Vérifie si l'utilisateur connecté a le rôle admin ou superadmin
    - SECURITY DEFINER pour contourner les RLS sur auth.users
    - Retourne true si l'utilisateur est admin ou superadmin, false sinon
  
  2. Mise à jour des politiques RLS
    - Remplace les SELECT sur auth.users par l'appel à la fonction
    - Plus simple et plus performant
    - Résout le problème de permission denied sur auth.users
*/

-- Créer la fonction pour vérifier le rôle de l'utilisateur
CREATE OR REPLACE FUNCTION is_admin_or_superadmin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role text;
BEGIN
  -- Récupérer le rôle de l'utilisateur connecté
  SELECT raw_app_meta_data->>'role' INTO user_role
  FROM auth.users
  WHERE id = auth.uid();
  
  -- Retourner true si le rôle est admin ou superadmin
  RETURN user_role IN ('admin', 'superadmin');
END;
$$;

-- Supprimer les anciennes politiques
DROP POLICY IF EXISTS "Admins can view all producers" ON producers;
DROP POLICY IF EXISTS "Admins can insert producers" ON producers;
DROP POLICY IF EXISTS "Admins can update producers" ON producers;
DROP POLICY IF EXISTS "Admins can delete producers" ON producers;

-- Recréer les politiques avec la nouvelle fonction
CREATE POLICY "Admins can view all producers"
  ON producers FOR SELECT
  TO authenticated
  USING (is_admin_or_superadmin());

CREATE POLICY "Admins can insert producers"
  ON producers FOR INSERT
  TO authenticated
  WITH CHECK (is_admin_or_superadmin());

CREATE POLICY "Admins can update producers"
  ON producers FOR UPDATE
  TO authenticated
  USING (is_admin_or_superadmin())
  WITH CHECK (is_admin_or_superadmin());

CREATE POLICY "Admins can delete producers"
  ON producers FOR DELETE
  TO authenticated
  USING (is_admin_or_superadmin());
