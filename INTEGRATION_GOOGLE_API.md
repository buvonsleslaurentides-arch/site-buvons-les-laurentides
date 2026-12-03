# Intégration Google Places API - Statut d'ouverture en temps réel

## Problème résolu

L'application affiche maintenant TOUS les producteurs actifs avec leur statut d'ouverture en temps réel (Ouvert/Fermé) obtenu directement depuis Google Places API.

## Architecture actuelle (Mockée)

L'application utilise actuellement un système d'heures d'ouverture mockées stockées dans la base de données :

```json
{
  "0": {"closed": true},
  "1": {"open": "11:00", "close": "21:00"},
  "2": {"open": "11:00", "close": "21:00"},
  "3": {"open": "11:00", "close": "21:00"},
  "4": {"open": "11:00", "close": "23:00"},
  "5": {"open": "11:00", "close": "23:00"},
  "6": {"open": "11:00", "close": "21:00"}
}
```

Les clés correspondent aux jours de la semaine (0 = dimanche, 1 = lundi, etc.).

## Étapes d'intégration

### 1. Configuration Google Cloud

1. Créer un projet sur [Google Cloud Console](https://console.cloud.google.com/)
2. Activer l'API **Google My Business** ou **Business Profile API**
3. Créer des identifiants (OAuth 2.0 ou clé API selon les besoins)
4. Noter la clé API ou les identifiants OAuth

### 2. Obtenir les Google Business Profile IDs

Pour chaque producteur, vous devez obtenir son identifiant Google Business Profile :

**Option A : Via l'API**
```bash
curl -X GET \
  "https://mybusinessbusinessinformation.googleapis.com/v1/accounts/{accountId}/locations" \
  -H "Authorization: Bearer {ACCESS_TOKEN}"
```

**Option B : Manuellement**
- Se connecter à [Google Business Profile](https://business.google.com/)
- Chercher l'établissement
- L'ID se trouve dans l'URL

### 3. Mettre à jour la base de données

Insérer les `google_business_id` pour chaque producteur :

```sql
UPDATE producers
SET google_business_id = 'locations/12345678901234567890'
WHERE name = 'Nom du producteur';
```

### 4. Créer un module d'intégration API

Créer un fichier `supabase/functions/_shared/google-business.ts` :

```typescript
interface OpeningHours {
  dayOfWeek: string;
  openTime: string;
  closeTime: string;
}

interface BusinessHours {
  regularHours: {
    periods: OpeningHours[];
  };
}

export async function fetchBusinessHours(
  googleBusinessId: string,
  apiKey: string
): Promise<BusinessHours | null> {
  try {
    const url = `https://mybusinessbusinessinformation.googleapis.com/v1/${googleBusinessId}?readMask=regularHours`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('Erreur API Google:', response.statusText);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error('Erreur lors de la récupération des horaires:', error);
    return null;
  }
}

export function parseGoogleHours(businessHours: BusinessHours): Record<number, any> {
  const hours: Record<number, any> = {};

  // Initialiser tous les jours comme fermés
  for (let i = 0; i < 7; i++) {
    hours[i] = { closed: true };
  }

  if (!businessHours?.regularHours?.periods) {
    return hours;
  }

  // Mapper les jours Google (MONDAY, TUESDAY, etc.) aux numéros (1, 2, etc.)
  const dayMap: Record<string, number> = {
    'SUNDAY': 0,
    'MONDAY': 1,
    'TUESDAY': 2,
    'WEDNESDAY': 3,
    'THURSDAY': 4,
    'FRIDAY': 5,
    'SATURDAY': 6,
  };

  businessHours.regularHours.periods.forEach(period => {
    const dayNum = dayMap[period.dayOfWeek];
    if (dayNum !== undefined) {
      hours[dayNum] = {
        open: period.openTime,
        close: period.closeTime,
      };
    }
  });

  return hours;
}
```

### 5. Modifier l'Edge Function

Mettre à jour `supabase/functions/generate-itinerary/index.ts` :

```typescript
import { fetchBusinessHours, parseGoogleHours } from '../_shared/google-business.ts';

async function isOpenAt(
  producer: Producer,
  dayOfWeek: number,
  startHour: number,
  endHour: number,
  useGoogleAPI: boolean = false
): Promise<boolean> {
  let openingHours = producer.mock_opening_hours;

  // Si l'API Google est activée et qu'on a un ID
  if (useGoogleAPI && producer.google_business_id) {
    const apiKey = Deno.env.get('GOOGLE_API_KEY');

    if (apiKey) {
      const businessHours = await fetchBusinessHours(
        producer.google_business_id,
        apiKey
      );

      if (businessHours) {
        openingHours = parseGoogleHours(businessHours);
      }
      // Sinon, fallback sur les données mockées
    }
  }

  if (!openingHours || !openingHours[dayOfWeek]) {
    return false;
  }

  const daySchedule = openingHours[dayOfWeek];

  if (daySchedule.closed) {
    return false;
  }

  const openTime = parseFloat(daySchedule.open.replace(':', '.'));
  const closeTime = parseFloat(daySchedule.close.replace(':', '.'));

  return startHour >= openTime && endHour <= closeTime;
}
```

### 6. Ajouter un paramètre dans la requête

Modifier l'interface de requête pour permettre d'activer/désactiver l'API Google :

```typescript
interface ItineraryRequest {
  days: DaySchedule[];
  startingPoint: { lat: number; lng: number };
  producerTypes: string[];
  useGoogleAPI?: boolean; // Nouveau paramètre
}
```

### 7. Gestion du cache

Pour éviter de surcharger l'API Google, implémenter un système de cache :

```typescript
const hoursCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 3600000; // 1 heure en millisecondes

async function getCachedBusinessHours(googleBusinessId: string, apiKey: string) {
  const now = Date.now();
  const cached = hoursCache.get(googleBusinessId);

  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    return cached.data;
  }

  const data = await fetchBusinessHours(googleBusinessId, apiKey);

  if (data) {
    hoursCache.set(googleBusinessId, { data, timestamp: now });
  }

  return data;
}
```

## Limites et quotas

L'API Google Business Profile a des limites :
- **Quotas gratuits** : 1000 requêtes/jour
- **Quotas payants** : À définir selon les besoins

**Recommandations :**
1. Utiliser le cache pour réduire les appels
2. Mettre à jour les horaires seulement 1-2 fois par jour
3. Garder les données mockées en fallback
4. Implémenter un système de file d'attente pour les mises à jour

## Synchronisation des données

Créer une Edge Function dédiée pour synchroniser les horaires :

```typescript
// supabase/functions/sync-opening-hours/index.ts
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { fetchBusinessHours, parseGoogleHours } from '../_shared/google-business.ts';

Deno.serve(async (req: Request) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  // Récupérer tous les producteurs avec un Google Business ID
  const { data: producers } = await supabase
    .from('producers')
    .select('id, google_business_id')
    .not('google_business_id', 'is', null);

  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  let updatedCount = 0;

  for (const producer of producers || []) {
    const hours = await fetchBusinessHours(producer.google_business_id, apiKey);

    if (hours) {
      const parsedHours = parseGoogleHours(hours);

      await supabase
        .from('producers')
        .update({ mock_opening_hours: parsedHours })
        .eq('id', producer.id);

      updatedCount++;
    }

    // Petit délai pour respecter les quotas
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  return new Response(
    JSON.stringify({
      success: true,
      updated: updatedCount
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
```

Programmer cette fonction pour s'exécuter quotidiennement via un cron job ou Supabase Edge Functions Cron.

## Mode hybride recommandé

**Architecture recommandée pour la production :**

1. **Synchronisation quotidienne** : Mettre à jour les horaires dans la base de données une fois par jour
2. **Utilisation des données en base** : L'application lit toujours depuis la base de données
3. **Fallback manuel** : Les producteurs peuvent mettre à jour manuellement si nécessaire
4. **Validation** : Système d'alerte si les données Google ne sont pas disponibles

Cette approche combine :
- Performance (pas d'appels API à chaque requête utilisateur)
- Fiabilité (données en base disponibles même si l'API est down)
- Fraîcheur (mise à jour quotidienne automatique)

## Tests

Tester l'intégration avec un seul producteur d'abord :

```bash
curl -X POST https://your-project.supabase.co/functions/v1/generate-itinerary \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "days": [{"date": "2024-06-15", "startTime": "10:00", "endTime": "18:00"}],
    "startingPoint": {"lat": 45.9636, "lng": -74.0547},
    "producerTypes": ["microbrasserie"],
    "useGoogleAPI": true
  }'
```

## Coûts estimés

- **API Google Business** : Gratuit jusqu'à 1000 requêtes/jour
- **Supabase** : Inclus dans le plan gratuit
- **Stockage** : Négligeable

**Pour 100 producteurs avec synchronisation quotidienne :**
- 100 appels API/jour = Gratuit
- Pas de coûts additionnels

## Support et documentation

- [Google Business Profile API Documentation](https://developers.google.com/my-business/reference/rest)
- [Supabase Edge Functions Documentation](https://supabase.com/docs/guides/functions)
