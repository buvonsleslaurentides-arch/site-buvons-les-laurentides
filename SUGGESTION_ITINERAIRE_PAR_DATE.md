# Suggestion d'itinéraire par date

## Vue d'ensemble

Cette fonctionnalité permet aux utilisateurs de choisir une date et de recevoir une suggestion d'itinéraire comprenant entre 2 et 5 producteurs ouverts ce jour-là.

### Fonctionnalités principales

✅ **Sélection de date** - L'utilisateur choisit une date spécifique
✅ **Filtrage intelligent** - Seuls les producteurs ouverts à cette date sont inclus
✅ **Itinéraire optimisé** - 2 à 5 producteurs sélectionnés selon proximité
✅ **Intégration Google Maps** - Lien direct pour ouvrir l'itinéraire dans Google Maps
✅ **Export KML** - Téléchargement du fichier KML pour GPS/Google Earth
✅ **Cache des horaires** - Système de cache pour réduire les appels API Google

## Architecture technique

### Base de données

**Table `opening_hours_cache`** - Cache des horaires Google Places

| Colonne | Type | Description |
|---------|------|-------------|
| `producer_id` | UUID (PK) | Référence vers `producers.id` |
| `weekday_text` | JSONB | Horaires textuels par jour (ex: "Lundi: 10h-18h") |
| `opening_hours` | JSONB | Structure complète des horaires Google |
| `last_fetched` | TIMESTAMPTZ | Date de dernière récupération |
| `fetch_error` | TEXT | Message d'erreur éventuel |
| `created_at` | TIMESTAMPTZ | Date de création |
| `updated_at` | TIMESTAMPTZ | Date de mise à jour |

**Politique de cache:** 24 heures

### Edge Function `/suggest-itinerary`

**Endpoint:** `POST /functions/v1/suggest-itinerary`

**Requête:**

```json
{
  "date": "2026-03-25",
  "startingPoint": {
    "lat": 45.9636,
    "lng": -74.0547,
    "address": "Saint-Jérôme, QC"
  },
  "producerTypes": ["microbrasserie", "vignoble"],
  "minProducers": 2,
  "maxProducers": 5
}
```

**Paramètres:**

- `date` (requis) - Date au format YYYY-MM-DD
- `startingPoint` (optionnel) - Point de départ (défaut: Saint-Jérôme)
- `producerTypes` (optionnel) - Filtrer par types (défaut: tous)
- `minProducers` (optionnel) - Minimum de producteurs (défaut: 2)
- `maxProducers` (optionnel) - Maximum de producteurs (défaut: 5)

**Réponse:**

```json
{
  "success": true,
  "date": "2026-03-25",
  "dayOfWeek": "mercredi",
  "producers": [
    {
      "id": "uuid",
      "name": "Microbrasserie La Veillée",
      "address": "123 Rue Principale, Saint-Jérôme, QC",
      "city": "Saint-Jérôme",
      "latitude": 45.9636,
      "longitude": -74.0547,
      "google_place_id": "ChIJJatnUiNrz0wRROu-kb8VxDU",
      "producer_types": ["microbrasserie"],
      "description": "Microbrasserie artisanale...",
      "phone": "450-XXX-XXXX",
      "website": "https://example.com",
      "distanceFromPrevious": 0,
      "weekdayText": [
        "Monday: 10:00 AM – 6:00 PM",
        "Tuesday: 10:00 AM – 6:00 PM",
        "Wednesday: 10:00 AM – 6:00 PM",
        "Thursday: 10:00 AM – 8:00 PM",
        "Friday: 10:00 AM – 8:00 PM",
        "Saturday: 10:00 AM – 8:00 PM",
        "Sunday: 10:00 AM – 5:00 PM"
      ]
    },
    {
      "id": "uuid2",
      "name": "Vignoble Rivière du Chêne",
      "distanceFromPrevious": 12.3,
      "weekdayText": ["..."]
    }
  ],
  "googleMapsUrl": "https://www.google.com/maps/dir/?api=1&origin=45.9636,-74.0547&destination=place_id:ChIJ...&waypoints=place_id:ChIJ...|place_id:ChIJ...&travelmode=driving",
  "kml": "<?xml version=\"1.0\"...>",
  "stats": {
    "totalProducers": 3,
    "totalDistance": 45.7,
    "estimatedDriveTime": 68
  },
  "message": "Itinéraire suggéré avec 3 producteur(s) ouvert(s) le mercredi 25 mars."
}
```

## Logique métier

### 1. Récupération des horaires

```typescript
// 1. Vérifier le cache (< 24h)
const cached = await supabase
  .from('opening_hours_cache')
  .select('*')
  .eq('producer_id', producer.id)
  .maybeSingle();

if (cached && isCacheValid(cached.last_fetched)) {
  return cached.weekday_text;
}

// 2. Sinon, appeler Google Places API
const hours = await fetchPlaceOpeningHours(placeId, apiKey);

// 3. Mettre à jour le cache
await supabase
  .from('opening_hours_cache')
  .upsert({
    producer_id: producer.id,
    weekday_text: hours.weekday_text,
    last_fetched: new Date().toISOString()
  });
```

### 2. Filtrage par date

```typescript
// Conversion: Date JavaScript → Jour de la semaine
const targetDate = new Date("2026-03-25");
const dayOfWeek = targetDate.getDay(); // 3 (mercredi)

// Vérification des horaires
function isOpenOnDay(weekdayText: string[], dayOfWeek: number): boolean {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday',
                    'Thursday', 'Friday', 'Saturday'];
  const targetDay = dayNames[dayOfWeek];

  const daySchedule = weekdayText.find(text => text.startsWith(targetDay));

  // Vérifie si "Closed" ou "Fermé" est présent
  return daySchedule && !/closed|fermé/i.test(daySchedule);
}

// Filtre les producteurs ouverts
const openProducers = producers.filter(p =>
  isOpenOnDay(p.weekdayText, dayOfWeek)
);
```

### 3. Optimisation de l'itinéraire

Algorithme du **plus proche voisin** (Nearest Neighbor):

```typescript
function optimizeRoute(producers, startLat, startLng) {
  const route = [];
  let currentLat = startLat;
  let currentLng = startLng;
  const remaining = [...producers];

  while (remaining.length > 0) {
    // Trouve le producteur le plus proche
    let nearestIndex = 0;
    let minDistance = Infinity;

    remaining.forEach((producer, index) => {
      const distance = calculateDistance(
        currentLat, currentLng,
        producer.latitude, producer.longitude
      );

      if (distance < minDistance) {
        minDistance = distance;
        nearestIndex = index;
      }
    });

    // Ajoute à l'itinéraire
    const nearest = remaining.splice(nearestIndex, 1)[0];
    route.push({ ...nearest, distanceFromPrevious: minDistance });

    // Met à jour la position courante
    currentLat = nearest.latitude;
    currentLng = nearest.longitude;
  }

  return route;
}
```

### 4. Sélection des producteurs (2-5)

```typescript
// Après optimisation, sélectionne les N premiers
const fullRoute = optimizeRoute(openProducers, startLat, startLng);

const selectedCount = Math.min(
  maxProducers,
  Math.max(minProducers, fullRoute.length)
);

const selectedProducers = fullRoute.slice(0, selectedCount);
```

### 5. Génération du lien Google Maps

```typescript
function generateGoogleMapsUrl(producers, startingPoint) {
  let url = 'https://www.google.com/maps/dir/?api=1';

  // Point de départ
  url += `&origin=${startingPoint.lat},${startingPoint.lng}`;

  // Destination (dernier producteur)
  const last = producers[producers.length - 1];
  url += `&destination=place_id:${last.google_place_id}`;

  // Waypoints (producteurs intermédiaires)
  if (producers.length > 1) {
    const waypoints = producers.slice(0, -1)
      .map(p => `place_id:${p.google_place_id}`)
      .join('|');
    url += `&waypoints=${waypoints}`;
  }

  url += '&travelmode=driving';

  return url;
}
```

**URL générée:**

```
https://www.google.com/maps/dir/?api=1
  &origin=45.9636,-74.0547
  &destination=place_id:ChIJVa4DJ1IuyUwRaKdQnIHVlEQ
  &waypoints=place_id:ChIJJatnUiNrz0wRROu-kb8VxDU|place_id:ChIJ...
  &travelmode=driving
```

### 6. Génération du fichier KML

Le fichier KML contient:
- Point de départ (icône verte)
- Chaque producteur (icône rouge numérotée)
- Description complète (nom, types, adresse, téléphone, site web)
- Ligne d'itinéraire reliant tous les points

**Structure KML:**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Itinéraire Buvons Les Laurentides - 2026-03-25</name>

    <Placemark>
      <name>Point de départ</name>
      <Point>
        <coordinates>-74.0547,45.9636,0</coordinates>
      </Point>
    </Placemark>

    <Placemark>
      <name>1. Microbrasserie La Veillée</name>
      <description><![CDATA[
        <b>Microbrasserie La Veillée</b><br/>
        microbrasserie<br/><br/>
        <b>Adresse:</b> 123 Rue Principale<br/>
      ]]></description>
      <Point>
        <coordinates>-74.0547,45.9636,0</coordinates>
      </Point>
    </Placemark>

    <Placemark>
      <name>Itinéraire complet</name>
      <LineString>
        <coordinates>
          -74.0547,45.9636,0
          -74.1234,45.9876,0
          ...
        </coordinates>
      </LineString>
    </Placemark>
  </Document>
</kml>
```

## Interface utilisateur

### Page `/suggest`

**Fonctionnalités:**

1. **Sélection de date** - Input type="date" avec validation
2. **Filtres optionnels** - Checkboxes pour types de producteurs
3. **Bouton de génération** - Lance l'API suggest-itinerary
4. **Résultats affichés:**
   - Statistiques (nombre, distance, temps)
   - Bouton "Ouvrir dans Google Maps" (lien direct)
   - Bouton "Télécharger KML"
   - Liste des producteurs avec horaires détaillés

### Composant `SuggestItinerary.tsx`

**État:**

```typescript
const [selectedDate, setSelectedDate] = useState('');
const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
const [isLoading, setIsLoading] = useState(false);
const [result, setResult] = useState<SuggestItineraryResponse | null>(null);
```

**Appel API:**

```typescript
const response = await fetch(apiUrl, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    date: selectedDate,
    producerTypes: selectedTypes,
    minProducers: 2,
    maxProducers: 5
  })
});

const data = await response.json();
setResult(data);
```

**Téléchargement KML:**

```typescript
function handleDownloadKML() {
  const blob = new Blob([result.kml], {
    type: 'application/vnd.google-earth.kml+xml'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `itineraire-${result.date}.kml`;
  a.click();
  URL.revokeObjectURL(url);
}
```

## Cas d'usage

### Exemple 1: Utilisateur standard

**Scénario:**
- L'utilisateur visite la page `/suggest`
- Sélectionne samedi 29 mars 2026
- Ne filtre pas par type (tous les producteurs)
- Clique sur "Générer"

**Résultat:**
- 5 producteurs ouverts le samedi
- Itinéraire optimisé de 78 km
- Temps estimé: 117 minutes
- Bouton "Ouvrir dans Google Maps" → Ouvre l'itinéraire complet dans Maps
- Bouton "Télécharger KML" → Fichier `itineraire-2026-03-29.kml`

### Exemple 2: Utilisateur avec préférences

**Scénario:**
- Sélectionne dimanche 30 mars 2026
- Coche uniquement "Vignobles" et "Cidreries"
- Clique sur "Générer"

**Résultat:**
- 3 producteurs (2 vignobles + 1 cidrerie)
- Itinéraire de 42 km
- Seuls les vignobles et cidreries ouverts le dimanche

### Exemple 3: Aucun producteur ouvert

**Scénario:**
- Sélectionne lundi 31 mars 2026
- Plusieurs producteurs fermés le lundi

**Résultat:**
- Message: "Aucun producteur ouvert le lundi 31 mars."
- Suggestion de choisir une autre date

## Configuration requise

### Variables d'environnement

| Variable | Requis | Description |
|----------|--------|-------------|
| `GOOGLE_MAPS_API_KEY` | ⚠️ Recommandé | Clé API Google Places pour horaires réels |
| `SUPABASE_URL` | ✅ Oui | URL du projet Supabase (auto-configuré) |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ Oui | Clé service role (auto-configurée) |

**Sans `GOOGLE_MAPS_API_KEY`:**
- L'application fonctionne avec le cache existant
- Les nouveaux producteurs n'auront pas d'horaires
- Message: "Horaires non disponibles"

### Prérequis base de données

✅ Table `producers` avec colonne `google_place_id` non null
✅ Table `opening_hours_cache` créée (migration appliquée)
✅ Policies RLS configurées

## Optimisations et performances

### Cache des horaires

**Avantages:**
- Réduit les appels API Google (économie de coûts)
- Temps de réponse plus rapide
- Fonctionne même si API Google indisponible

**Politique:**
- Durée de cache: 24 heures
- Invalidation automatique après expiration
- Stockage en base de données (persistant)

### Algorithme d'itinéraire

**Complexité:**
- Nearest Neighbor: O(n²)
- Pour 100 producteurs: ~10,000 calculs
- Temps d'exécution: < 100ms

**Alternative future:**
- 2-opt pour amélioration de route
- Genetic Algorithm pour optimisation globale

### Limites Google Maps API

**Waypoints maximum:** 25 points intermédiaires

Si plus de 26 producteurs sélectionnés:
- Limite automatique à 25 waypoints
- Les 26 producteurs sont affichés
- Seuls les 25 premiers sont dans l'URL Maps

## Gestion des erreurs

### Erreur: Date invalide

```json
{
  "success": false,
  "error": "Invalid date format. Use YYYY-MM-DD."
}
```

**Solution:** Valider le format côté frontend

### Erreur: Aucun producteur avec Place ID

```json
{
  "success": true,
  "producers": [],
  "message": "Aucun producteur disponible avec Google Place ID."
}
```

**Solution:** Ajouter des `google_place_id` aux producteurs

### Erreur: Quota Google dépassé

**Comportement:**
- Utilise le cache existant
- Les nouveaux producteurs affichent une erreur
- L'application reste fonctionnelle

**Solution:**
- Augmenter le quota Google
- Prolonger la durée de cache (48h ou 72h)

## Tests

### Test 1: Génération d'itinéraire standard

```bash
curl -X POST https://VOTRE_URL.supabase.co/functions/v1/suggest-itinerary \
  -H "Authorization: Bearer ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-03-28",
    "minProducers": 2,
    "maxProducers": 5
  }'
```

**Résultat attendu:**
- Status 200
- `success: true`
- 2-5 producteurs retournés
- `googleMapsUrl` valide

### Test 2: Date avec aucun producteur ouvert

```bash
curl -X POST ... -d '{
  "date": "2026-12-25"
}'
```

**Résultat attendu:**
- `producers: []`
- Message explicite

### Test 3: Téléchargement KML

**Étapes:**
1. Générer un itinéraire via l'interface
2. Cliquer sur "Télécharger KML"
3. Ouvrir le fichier dans Google Earth

**Résultat attendu:**
- Fichier KML valide
- Points visibles sur la carte
- Itinéraire tracé

## Maintenance

### Mise à jour du cache

Pour forcer une mise à jour complète:

```sql
-- Invalider tout le cache
UPDATE opening_hours_cache
SET last_fetched = '2020-01-01';

-- Ou supprimer le cache
TRUNCATE opening_hours_cache;
```

### Surveillance

**Requêtes utiles:**

```sql
-- Producteurs sans horaires en cache
SELECT p.name, p.google_place_id
FROM producers p
LEFT JOIN opening_hours_cache c ON p.id = c.producer_id
WHERE p.active = true
  AND p.google_place_id IS NOT NULL
  AND c.producer_id IS NULL;

-- Cache expiré (> 24h)
SELECT COUNT(*)
FROM opening_hours_cache
WHERE last_fetched < NOW() - INTERVAL '24 hours';

-- Producteurs avec erreurs de récupération
SELECT p.name, c.fetch_error
FROM producers p
JOIN opening_hours_cache c ON p.id = c.producer_id
WHERE c.fetch_error IS NOT NULL;
```

## Support

Pour toute question ou problème:

1. Vérifier que `GOOGLE_MAPS_API_KEY` est configurée
2. Vérifier que les producteurs ont des `google_place_id`
3. Consulter les logs de l'Edge Function
4. Vérifier le cache des horaires

## Améliorations futures

### Court terme
- [ ] Ajout de photos des producteurs
- [ ] Partage d'itinéraire par email/SMS
- [ ] Enregistrement d'itinéraires favoris

### Moyen terme
- [ ] Algorithme 2-opt pour meilleure optimisation
- [ ] Estimation du temps de visite par producteur
- [ ] Suggestion de restaurants à proximité

### Long terme
- [ ] Application mobile native
- [ ] Réservation directe chez les producteurs
- [ ] Système de notation et avis
