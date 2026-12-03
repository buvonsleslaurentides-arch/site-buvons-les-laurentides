# Validation automatique de la synchronisation

## Test SQL - Vérification de la cohérence

### 1. Vérifier que TOUS les producteurs sont bien dans la base

```sql
SELECT
  COUNT(*) as total_producers,
  COUNT(*) FILTER (WHERE active = true) as active_producers,
  COUNT(*) FILTER (WHERE deleted_at IS NULL) as non_deleted_producers,
  COUNT(*) FILTER (WHERE active = true AND deleted_at IS NULL) as public_producers
FROM producers;
```

**Résultat attendu:**
- `total_producers`: Nombre total en base (incluant tout)
- `active_producers`: Producteurs marqués actifs
- `non_deleted_producers`: Producteurs non supprimés
- `public_producers`: Producteurs visibles publiquement (actifs ET non supprimés)

### 2. Lister les producteurs par catégorie

```sql
-- Producteurs visibles publiquement (ce que voit le frontend)
SELECT 'PUBLIC' as category, name, active, deleted_at
FROM producers
WHERE active = true AND deleted_at IS NULL

UNION ALL

-- Producteurs actifs mais supprimés (incohérence à corriger)
SELECT 'ACTIVE_MAIS_SUPPRIMÉ' as category, name, active, deleted_at
FROM producers
WHERE active = true AND deleted_at IS NOT NULL

UNION ALL

-- Producteurs inactifs non supprimés (visibles admin seulement)
SELECT 'INACTIF_NON_SUPPRIMÉ' as category, name, active, deleted_at
FROM producers
WHERE active = false AND deleted_at IS NULL

UNION ALL

-- Producteurs inactifs et supprimés
SELECT 'INACTIF_ET_SUPPRIMÉ' as category, name, active, deleted_at
FROM producers
WHERE active = false AND deleted_at IS NOT NULL

ORDER BY category, name;
```

### 3. Test de création en SQL

```sql
-- Créer un producteur de test
INSERT INTO producers (
  name,
  address,
  city,
  latitude,
  longitude,
  producer_types,
  active,
  mock_opening_hours
) VALUES (
  'TEST - Brasserie Validation',
  '123 Rue Test, Saint-Jérôme, QC',
  'Saint-Jérôme',
  45.7797,
  -74.0038,
  ARRAY['microbrasserie'],
  true,
  '{"0": {"closed": true}, "1": {"open": "10:00", "close": "18:00"}, "2": {"open": "10:00", "close": "18:00"}, "3": {"open": "10:00", "close": "18:00"}, "4": {"open": "10:00", "close": "18:00"}, "5": {"open": "10:00", "close": "18:00"}, "6": {"open": "10:00", "close": "18:00"}}'::jsonb
)
RETURNING id, name, active, deleted_at;
```

**Résultat attendu:**
- Un nouveau producteur créé avec `active = true` et `deleted_at = NULL`

### 4. Test de soft delete en SQL

```sql
-- Récupérer l'ID du producteur test
WITH test_producer AS (
  SELECT id FROM producers WHERE name = 'TEST - Brasserie Validation'
)
-- Le soft delete
UPDATE producers
SET deleted_at = NOW()
WHERE id = (SELECT id FROM test_producer)
RETURNING id, name, deleted_at;
```

**Résultat attendu:**
- Le producteur a maintenant un `deleted_at` renseigné

### 5. Vérification après soft delete

```sql
-- Le producteur ne doit PLUS apparaître dans les producteurs publics
SELECT
  CASE
    WHEN COUNT(*) = 0 THEN '✓ SUCCÈS: Le producteur supprimé n''apparaît pas publiquement'
    ELSE '✗ ÉCHEC: Le producteur supprimé apparaît encore!'
  END as test_result
FROM producers
WHERE name = 'TEST - Brasserie Validation'
  AND active = true
  AND deleted_at IS NULL;
```

### 6. Test de désactivation

```sql
-- Restaurer le producteur test
UPDATE producers
SET deleted_at = NULL
WHERE name = 'TEST - Brasserie Validation';

-- Le désactiver
UPDATE producers
SET active = false
WHERE name = 'TEST - Brasserie Validation'
RETURNING id, name, active, deleted_at;
```

**Résultat attendu:**
- `active = false`, `deleted_at = NULL`

### 7. Vérification après désactivation

```sql
-- Le producteur ne doit PLUS apparaître dans les producteurs publics
SELECT
  CASE
    WHEN COUNT(*) = 0 THEN '✓ SUCCÈS: Le producteur inactif n''apparaît pas publiquement'
    ELSE '✗ ÉCHEC: Le producteur inactif apparaît encore!'
  END as test_result
FROM producers
WHERE name = 'TEST - Brasserie Validation'
  AND active = true
  AND deleted_at IS NULL;
```

### 8. Nettoyage

```sql
-- Supprimer définitivement le producteur test
DELETE FROM producers
WHERE name = 'TEST - Brasserie Validation';
```

## Test Frontend - Vérification manuelle

### Scénario A: Producteur actif nouvellement créé

1. **Admin:** Créez "Test Sync Actif"
   - Actif: ✓ Oui
   - Type: Microbrasserie

2. **Public:** Cherchez des microbrasseries
   - **Attendu:** "Test Sync Actif" apparaît ✓

### Scénario B: Producteur inactif

1. **Admin:** Désactivez "Test Sync Actif" (cliquez sur l'icône Eye)

2. **Public:** Cherchez à nouveau des microbrasseries
   - **Attendu:** "Test Sync Actif" N'apparaît PLUS ✗

### Scénario C: Producteur soft-deleted

1. **Admin:** Réactivez "Test Sync Actif"
2. **Admin:** Supprimez "Test Sync Actif" (icône poubelle)

3. **Public:** Cherchez des microbrasseries
   - **Attendu:** "Test Sync Actif" N'apparaît PLUS ✗

### Scénario D: Modification d'un producteur

1. **Admin:** Créez "Producteur Original"
2. **Public:** Vérifiez qu'il apparaît
3. **Admin:** Modifiez le nom en "Producteur Modifié"
4. **Public:** Relancez une recherche
   - **Attendu:** "Producteur Modifié" apparaît ✓
   - **Attendu:** "Producteur Original" n'existe plus ✗

## Checklist de validation complète

- [ ] **Base de données:** Les filtres SQL retournent les bons producteurs
- [ ] **Edge Function:** Déployée avec les filtres `active = true` et `deleted_at IS NULL`
- [ ] **Admin - Création:** Le producteur créé apparaît immédiatement dans la liste
- [ ] **Admin - Modification:** Les changements sont visibles immédiatement
- [ ] **Admin - Soft delete:** Le producteur disparaît de la liste admin
- [ ] **Admin - Toggle actif/inactif:** Le statut change immédiatement
- [ ] **Public - Création:** Un nouveau producteur actif apparaît dans les suggestions
- [ ] **Public - Inactif:** Un producteur inactif n'apparaît jamais
- [ ] **Public - Supprimé:** Un producteur supprimé n'apparaît jamais
- [ ] **Public - Modification:** Le nom modifié apparaît immédiatement

## Résultats attendus

### États des producteurs

| État | visible_admin | visible_public |
|------|---------------|----------------|
| `active=true, deleted_at=null` | ✓ Oui | ✓ Oui |
| `active=false, deleted_at=null` | ✓ Oui (badge inactif) | ✗ Non |
| `active=true, deleted_at=SET` | ✗ Non | ✗ Non |
| `active=false, deleted_at=SET` | ✗ Non | ✗ Non |

### Flux de synchronisation

```
Création/Modification Admin
         ↓
  Insertion/Update DB
         ↓
  Rechargement liste admin (loadProducers)
         ↓
  Affichage immédiat


Recherche Public
         ↓
  Appel Edge Function
         ↓
  Requête DB avec filtres
  (active=true AND deleted_at IS NULL)
         ↓
  Retour résultats filtrés
         ↓
  Affichage suggestions
```

## Performance attendue

- **Admin:** Rechargement < 500ms après modification
- **Public:** Génération itinéraire < 2s
- **Base de données:** Requêtes < 100ms avec index sur `active` et `deleted_at`

## Troubleshooting

### Le producteur n'apparaît pas après création

1. Vérifier en SQL qu'il existe:
   ```sql
   SELECT * FROM producers WHERE name = 'NomDuProducteur';
   ```

2. Vérifier qu'il est actif et non supprimé:
   ```sql
   SELECT active, deleted_at FROM producers WHERE name = 'NomDuProducteur';
   ```

3. Vérifier les types:
   ```sql
   SELECT producer_types FROM producers WHERE name = 'NomDuProducteur';
   ```

### Le producteur supprimé apparaît encore

1. Vérifier que l'Edge Function est bien déployée (dernière version)
2. Vérifier en SQL:
   ```sql
   SELECT deleted_at FROM producers WHERE name = 'NomDuProducteur';
   ```
3. Si `deleted_at` est NULL, le producteur n'est PAS supprimé

### Les modifications ne sont pas visibles

1. Rafraîchir la page navigateur (Ctrl+F5 pour vider le cache)
2. Vérifier en SQL que la modification est bien en base
3. Relancer une nouvelle recherche (ne pas réutiliser les résultats précédents)
