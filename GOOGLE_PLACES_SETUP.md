# Configuration Google Places API - Guide rapide

## Vue d'ensemble

L'application affiche maintenant TOUS les producteurs actifs avec leur statut d'ouverture en temps réel via Google Places API.

### Badges affichés

- 🟢 **Ouvert maintenant** (vert) - Le producteur est actuellement ouvert
- 🔴 **Fermé actuellement** (rouge) - Le producteur est actuellement fermé
- ⚪ **Horaires non disponibles** (gris) - Pas de Google Place ID ou API non configurée

## Configuration en 3 étapes

### Étape 1: Obtenir une clé API Google

1. Accédez à [Google Cloud Console](https://console.cloud.google.com/)
2. Créez un projet ou sélectionnez-en un
3. Activez **Places API (New)**
4. Créez une clé API dans "Identifiants"
5. Copiez votre clé

### Étape 2: Configurer dans Supabase

**Via Dashboard Supabase:**
1. Allez sur [app.supabase.com](https://app.supabase.com)
2. Projet → Edge Functions → Manage secrets
3. Add new secret:
   - Nom: `GOOGLE_MAPS_API_KEY`
   - Valeur: Votre clé API
4. Save

### Étape 3: Tester

1. Créez un itinéraire sur l'application
2. Vérifiez les badges de statut sur les producteurs
3. Les producteurs avec un `google_place_id` afficheront leur statut réel

## Comportement

### Avec clé API configurée ✓

```
Producteur avec google_place_id
  ↓
Appel Google Places API
  ↓
Statut en temps réel affiché
```

### Sans clé API (fallback gracieux)

```
Tous les producteurs s'affichent
  ↓
Badge gris "Horaires non disponibles"
  ↓
Aucune erreur bloquante
```

## Coûts

- **Quota gratuit**: $200/mois (~11,700 requêtes)
- **Coût par requête**: $0.017 (Place Details basic)
- **Pour ce projet**: Négligeable pour usage normal

## Sécurité de la clé API

**Recommandations:**
1. Restreignez aux Places API seulement
2. Ajoutez des restrictions HTTP referrers
3. Surveillez l'utilisation dans Google Cloud Console

## Vérification des producteurs

Pour voir quels producteurs ont un Place ID:

```sql
SELECT name, google_place_id,
  CASE
    WHEN google_place_id IS NOT NULL THEN 'Prêt pour API'
    ELSE 'Place ID manquant'
  END as status
FROM producers
WHERE active = true AND deleted_at IS NULL;
```

## Dépannage

### Badge reste gris malgré la configuration

1. Vérifiez la clé dans Supabase Secrets
2. Vérifiez que le producteur a un `google_place_id`
3. Testez la clé directement:
```bash
curl "https://maps.googleapis.com/maps/api/place/details/json?place_id=PLACE_ID&fields=opening_hours&key=VOTRE_CLE"
```

### Erreur "OVER_QUERY_LIMIT"

- Quota dépassé
- Ajoutez un mode de paiement ou attendez le mois suivant

### Erreur "REQUEST_DENIED"

- API Places pas activée dans Google Cloud
- Vérifiez les restrictions de la clé

## Documentation complète

Voir [INTEGRATION_GOOGLE_API.md](./INTEGRATION_GOOGLE_API.md) pour:
- Architecture détaillée
- Structure des réponses API
- Tests de validation
- Optimisations futures
- Gestion avancée des erreurs
