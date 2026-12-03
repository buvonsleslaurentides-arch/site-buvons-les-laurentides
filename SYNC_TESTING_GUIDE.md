# Guide de test de synchronisation Admin ↔ Frontend

## Problème résolu

Les producteurs ajoutés ou supprimés par l'admin n'étaient pas correctement visibles dans le frontend public.

### Cause racine identifiée

L'Edge Function `generate-itinerary` ne filtrait pas les producteurs par statut:
- ✗ Pas de filtre `active = true`
- ✗ Pas de filtre `deleted_at IS NULL`

Résultat: Les producteurs inactifs et supprimés apparaissaient dans les suggestions publiques.

### Solution appliquée

**Edge Function `generate-itinerary/index.ts` (ligne 136-143)**

```typescript
// AVANT (incorrect)
let query = supabase.from('producers').select('*');

// APRÈS (correct)
let query = supabase
  .from('producers')
  .select('*')
  .eq('active', true)           // Seulement les producteurs actifs
  .is('deleted_at', null);       // Seulement les producteurs non supprimés
```

## Tests de validation

### Test 1: Création d'un producteur actif

**Étapes:**
1. Connectez-vous à l'admin (`/admin/login`)
2. Allez dans "Producteurs" → "Ajouter un producteur"
3. Remplissez le formulaire:
   - Nom: "Test Brasserie Sync"
   - Adresse: "100 Rue Test, Saint-Jérôme, QC"
   - Ville: "Saint-Jérôme"
   - Types: Cochez "Bière"
   - **Actif: Coché ✓**
   - Mock Opening Hours: Laissez les valeurs par défaut
4. Cliquez sur "Géolocaliser automatiquement" pour obtenir les coordonnées
5. Cliquez sur "Créer le producteur"

**Résultat attendu:**
- ✓ Le producteur apparaît dans la liste admin
- ✓ En allant sur la page publique (`/`), sélectionnez "Bière" et cherchez un itinéraire
- ✓ "Test Brasserie Sync" apparaît dans les suggestions

### Test 2: Création d'un producteur inactif

**Étapes:**
1. Dans l'admin, créez un nouveau producteur
2. Nom: "Test Cidrerie Inactive"
3. Types: Cochez "Cidre"
4. **Actif: Décoché ✗**
5. Sauvegardez

**Résultat attendu:**
- ✓ Le producteur apparaît dans la liste admin avec le badge "Inactif"
- ✓ Sur la page publique, cherchez des cidreries
- ✗ "Test Cidrerie Inactive" N'APPARAÎT PAS dans les suggestions (comportement correct)

### Test 3: Désactivation d'un producteur

**Étapes:**
1. Dans la liste admin, trouvez "Test Brasserie Sync"
2. Cliquez sur l'icône œil (Eye) pour le désactiver
3. Vérifiez qu'il devient grisé avec le badge "Inactif"

**Résultat attendu:**
- ✓ Sur la page publique, recherchez à nouveau des brasseries
- ✗ "Test Brasserie Sync" N'APPARAÎT PLUS dans les suggestions

### Test 4: Réactivation d'un producteur

**Étapes:**
1. Dans la liste admin, cliquez à nouveau sur l'icône (EyeOff) pour réactiver "Test Brasserie Sync"
2. Le producteur redevient vert sans badge "Inactif"

**Résultat attendu:**
- ✓ Sur la page publique, "Test Brasserie Sync" RÉAPPARAÎT immédiatement dans les suggestions

### Test 5: Suppression (soft delete)

**Étapes:**
1. Dans la liste admin, trouvez "Test Brasserie Sync"
2. Cliquez sur l'icône poubelle (Trash2)
3. Confirmez la suppression

**Résultat attendu:**
- ✓ Le producteur DISPARAÎT de la liste admin (car la liste filtre `deleted_at IS NULL`)
- ✓ Sur la page publique, il N'APPARAÎT PLUS dans les suggestions
- ✓ En base de données, le producteur existe toujours mais avec `deleted_at` renseigné

### Test 6: Modification d'un producteur

**Étapes:**
1. Créez un nouveau producteur "Test Fromagerie"
2. Types: "Fromage"
3. Actif: Oui
4. Sauvegardez
5. Modifiez-le immédiatement en changeant le nom pour "Fromagerie Modifiée"
6. Sauvegardez

**Résultat attendu:**
- ✓ Le nouveau nom apparaît dans la liste admin
- ✓ Sur la page publique, cherchez des fromageries
- ✓ "Fromagerie Modifiée" apparaît avec le nouveau nom (pas l'ancien)

## Vérification en base de données

Pour vérifier directement en base de données:

### Voir tous les producteurs (incluant supprimés et inactifs)
```sql
SELECT id, name, active, deleted_at, producer_types
FROM producers
ORDER BY created_at DESC;
```

### Voir uniquement les producteurs publics (ce que l'Edge Function retourne)
```sql
SELECT id, name, active, deleted_at, producer_types
FROM producers
WHERE active = true
  AND deleted_at IS NULL
ORDER BY name;
```

### Restaurer un producteur supprimé par erreur
```sql
UPDATE producers
SET deleted_at = NULL
WHERE id = 'uuid-du-producteur';
```

## Garanties du système

Grâce aux corrections apportées:

1. ✓ **Source unique de vérité**: La base de données Supabase
2. ✓ **Pas de cache côté frontend**: Chaque recherche interroge l'Edge Function
3. ✓ **Filtres cohérents**: Admin ET Edge Function filtrent `deleted_at IS NULL`
4. ✓ **Filtres publics**: Edge Function filtre en plus `active = true`
5. ✓ **Rafraîchissement automatique**: L'admin recharge après chaque mutation
6. ✓ **Pas de données hardcodées**: Tout vient de la base de données
7. ✓ **Soft delete**: Les données ne sont jamais perdues, juste marquées

## Architecture des requêtes

### Admin - Liste des producteurs (ProducersList.tsx)
```typescript
supabase
  .from('producers')
  .select('*')
  .is('deleted_at', null)  // Exclut les supprimés
  .order('name');          // Inclut actifs ET inactifs
```

### Admin - Après modification
```typescript
await loadProducers(); // Recharge immédiatement depuis la DB
```

### Public - Génération d'itinéraire (Edge Function)
```typescript
supabase
  .from('producers')
  .select('*')
  .eq('active', true)      // Seulement les actifs
  .is('deleted_at', null)  // Seulement les non supprimés
  .overlaps('producer_types', producerTypes);
```

## Résolution de problèmes

### Un producteur n'apparaît pas dans le frontend public

Vérifiez dans l'admin:
1. Le producteur est-il marqué "Actif" ? (doit être coché)
2. Le producteur a-t-il été supprimé ? (ne doit pas avoir de `deleted_at`)
3. Les types de producteur correspondent-ils à votre recherche ?
4. Les horaires d'ouverture mockés couvrent-ils la plage horaire recherchée ?

### Un producteur supprimé apparaît encore

Ceci ne devrait PLUS arriver grâce à la correction. Si ça se produit:
1. Vérifiez que l'Edge Function est bien déployée (dernière version)
2. Videz le cache du navigateur
3. Vérifiez en base que `deleted_at` est bien renseigné

### Les modifications ne se reflètent pas

1. Dans l'admin: Rafraîchissez la page
2. Dans le frontend public: Relancez une nouvelle recherche
3. Il n'y a PAS de cache, donc les changements doivent être immédiats

## Performance

Le système est optimisé pour:
- Requêtes rapides avec index sur `active` et `deleted_at`
- Pas de cache à invalider
- Modifications visibles immédiatement
- Pas de délai de propagation
