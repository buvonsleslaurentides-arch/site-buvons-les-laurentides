# Résolution du problème de création de producteurs

## Diagnostic

### Erreur initiale
```
Erreur lors de la création: permission denied for table users (Code: 42501)
```

### Cause racine
Les politiques RLS (Row Level Security) sur la table `producers` tentaient de lire directement la table `auth.users` pour vérifier le rôle de l'utilisateur :

```sql
EXISTS (
  SELECT 1 FROM auth.users
  WHERE auth.users.id = auth.uid()
  AND auth.users.raw_app_meta_data->>'role' = 'admin'
)
```

La table `auth.users` a elle-même des politiques RLS qui empêchaient les utilisateurs authentifiés de lire leurs propres données, causant l'erreur "permission denied".

## Solution appliquée

### 1. Création d'une fonction sécurisée
Une fonction PostgreSQL avec `SECURITY DEFINER` a été créée pour contourner les RLS sur `auth.users` :

```sql
CREATE OR REPLACE FUNCTION is_admin_or_superadmin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role text;
BEGIN
  SELECT raw_app_meta_data->>'role' INTO user_role
  FROM auth.users
  WHERE id = auth.uid();

  RETURN user_role IN ('admin', 'superadmin');
END;
$$;
```

### 2. Mise à jour des politiques RLS
Toutes les politiques RLS ont été simplifiées pour utiliser cette fonction :

```sql
CREATE POLICY "Admins can insert producers"
  ON producers FOR INSERT
  TO authenticated
  WITH CHECK (is_admin_or_superadmin());
```

## Avantages de cette solution

1. **Sécurisé** : La fonction s'exécute avec les privilèges du propriétaire (SECURITY DEFINER), contournant les RLS de manière contrôlée
2. **Performant** : Une seule requête au lieu d'un EXISTS complexe
3. **Maintenable** : La logique de vérification est centralisée dans une fonction
4. **Extensible** : Facile d'ajouter d'autres rôles à l'avenir

## Test de création de producteur

### Payload valide

```json
{
  "name": "Microbrasserie Example",
  "address": "123 Rue Principale, Saint-Sauveur, QC",
  "city": "Saint-Sauveur",
  "latitude": 45.8981,
  "longitude": -74.1653,
  "producer_types": ["biere", "cidre"],
  "description": "Microbrasserie artisanale des Laurentides",
  "phone": "450-123-4567",
  "website": "https://www.example.com",
  "google_place_id": "ChIJExamplePlaceId",
  "google_maps_url": "https://goo.gl/maps/example",
  "active": true,
  "internal_notes": "Nouveau partenaire, à suivre",
  "mock_opening_hours": {
    "0": {"closed": true},
    "1": {"open": "10:00", "close": "18:00"},
    "2": {"open": "10:00", "close": "18:00"},
    "3": {"open": "10:00", "close": "18:00"},
    "4": {"open": "10:00", "close": "18:00"},
    "5": {"open": "10:00", "close": "18:00"},
    "6": {"open": "10:00", "close": "18:00"}
  }
}
```

### Réponse en cas de succès

```json
{
  "data": [{
    "id": "uuid-généré-automatiquement",
    "name": "Microbrasserie Example",
    "address": "123 Rue Principale, Saint-Sauveur, QC",
    "city": "Saint-Sauveur",
    "latitude": 45.8981,
    "longitude": -74.1653,
    "producer_types": ["biere", "cidre"],
    "description": "Microbrasserie artisanale des Laurentides",
    "phone": "450-123-4567",
    "website": "https://www.example.com",
    "google_place_id": "ChIJExamplePlaceId",
    "google_maps_url": "https://goo.gl/maps/example",
    "active": true,
    "internal_notes": "Nouveau partenaire, à suivre",
    "mock_opening_hours": {
      "0": {"closed": true},
      "1": {"open": "10:00", "close": "18:00"},
      "2": {"open": "10:00", "close": "18:00"},
      "3": {"open": "10:00", "close": "18:00"},
      "4": {"open": "10:00", "close": "18:00"},
      "5": {"open": "10:00", "close": "18:00"},
      "6": {"open": "10:00", "close": "18:00"}
    },
    "created_at": "2026-03-18T17:00:00.000Z",
    "updated_at": "2026-03-18T17:00:00.000Z",
    "deleted_at": null
  }],
  "error": null
}
```

### Réponse en cas d'erreur (utilisateur non autorisé)

Si l'utilisateur n'a pas le rôle admin ou superadmin :

```json
{
  "data": null,
  "error": {
    "message": "new row violates row-level security policy for table \"producers\"",
    "code": "42501"
  }
}
```

### Réponse en cas d'erreur (champs requis manquants)

Si les champs obligatoires sont manquants :

```json
{
  "data": null,
  "error": {
    "message": "null value in column \"name\" violates not-null constraint",
    "code": "23502"
  }
}
```

## Vérification des permissions

### Pour vérifier qu'un utilisateur a les bonnes permissions

```sql
-- Vérifier le rôle de l'utilisateur connecté
SELECT
  id,
  email,
  raw_app_meta_data->>'role' as role
FROM auth.users
WHERE id = auth.uid();
```

### Pour tester la fonction de vérification

```sql
-- Appeler directement la fonction
SELECT is_admin_or_superadmin();
```

Devrait retourner `true` pour les utilisateurs admin/superadmin, `false` sinon.

## Migrations appliquées

1. `20260318173502_fix_rls_policies_for_superadmin.sql` - Ajout du support du rôle superadmin
2. `20260318174247_add_user_role_check_function.sql` - Création de la fonction sécurisée

## Principe du moindre privilège

Cette solution respecte le principe du moindre privilège :

- Aucun GRANT ALL n'a été utilisé
- Les utilisateurs ne peuvent pas lire directement `auth.users`
- La fonction `is_admin_or_superadmin()` est le seul point d'accès contrôlé
- Les politiques RLS vérifient toujours l'authentification ET le rôle
- Les utilisateurs non-admin ne peuvent pas créer/modifier/supprimer des producteurs
