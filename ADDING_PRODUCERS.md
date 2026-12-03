# Guide d'ajout de producteurs

Ce guide explique comment ajouter de nouveaux producteurs à la base de données.

## Méthode 1 : Via SQL direct

Utilisez le dashboard Supabase ou l'outil `execute_sql` pour insérer un nouveau producteur :

```sql
INSERT INTO producers (
  name,
  address,
  latitude,
  longitude,
  producer_types,
  description,
  phone,
  website,
  mock_opening_hours
) VALUES (
  'Nom du producteur',
  'Adresse complète avec ville et code postal',
  45.1234,  -- Latitude
  -74.5678, -- Longitude
  ARRAY['microbrasserie', 'autre'],  -- Types de producteur
  'Description de l''établissement',
  '450-123-4567',
  'https://www.exemple.com',
  '{
    "0": {"closed": true},
    "1": {"open": "10:00", "close": "18:00"},
    "2": {"open": "10:00", "close": "18:00"},
    "3": {"open": "10:00", "close": "18:00"},
    "4": {"open": "10:00", "close": "20:00"},
    "5": {"open": "10:00", "close": "20:00"},
    "6": {"open": "10:00", "close": "18:00"}
  }'::jsonb
);
```

## Méthode 2 : Format JSON pour import en lot

Créez un fichier JSON avec vos producteurs :

```json
[
  {
    "name": "Nom du producteur",
    "address": "123 Rue Exemple, Ville, QC J0X 1X0",
    "latitude": 45.1234,
    "longitude": -74.5678,
    "producer_types": ["microbrasserie"],
    "description": "Description de l'établissement",
    "phone": "450-123-4567",
    "website": "https://www.exemple.com",
    "google_business_id": null,
    "mock_opening_hours": {
      "0": {"closed": true},
      "1": {"open": "10:00", "close": "18:00"},
      "2": {"open": "10:00", "close": "18:00"},
      "3": {"open": "10:00", "close": "18:00"},
      "4": {"open": "10:00", "close": "20:00"},
      "5": {"open": "10:00", "close": "20:00"},
      "6": {"open": "10:00", "close": "18:00"}
    }
  }
]
```

## Obtenir les coordonnées GPS

### Option 1 : Google Maps
1. Ouvrir [Google Maps](https://maps.google.com)
2. Rechercher l'adresse
3. Clic droit sur le marqueur → "Plus d'infos sur cet endroit"
4. Les coordonnées apparaissent en bas (format : 45.1234, -74.5678)

### Option 2 : OpenStreetMap Nominatim API
```bash
curl "https://nominatim.openstreetmap.org/search?q=123+Rue+Exemple+Ville+QC&format=json&limit=1"
```

### Option 3 : Script automatique

Créer un fichier `scripts/geocode.js` :

```javascript
async function geocode(address) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;

  const response = await fetch(url);
  const data = await response.json();

  if (data && data.length > 0) {
    return {
      latitude: parseFloat(data[0].lat),
      longitude: parseFloat(data[0].lon)
    };
  }

  return null;
}

// Exemple d'utilisation
const coords = await geocode("123 Rue Exemple, Ville, QC");
console.log(coords);
```

## Types de producteurs disponibles

Les valeurs possibles pour `producer_types` :
- `microbrasserie` - Microbrasserie / Brasserie artisanale
- `vignoble` - Vignoble / Domaine viticole
- `cidrerie` - Cidrerie / Producteur de cidre
- `distillerie` - Distillerie / Producteur de spiritueux
- `café` - Café / Torréfaction
- `marché` - Marché public / Marché fermier
- `fromagerie` - Fromagerie artisanale
- `autre` - Autre type de producteur

Un producteur peut avoir plusieurs types (ex: `ARRAY['cidrerie', 'vignoble']`).

## Format des heures d'ouverture

Le champ `mock_opening_hours` utilise un format JSON avec les clés suivantes :
- `0` = Dimanche
- `1` = Lundi
- `2` = Mardi
- `3` = Mercredi
- `4` = Jeudi
- `5` = Vendredi
- `6` = Samedi

Pour chaque jour :
- Fermé : `{"closed": true}`
- Ouvert : `{"open": "HH:MM", "close": "HH:MM"}`

### Exemples de configurations

**Fermé dimanche et lundi, ouvert le reste de la semaine :**
```json
{
  "0": {"closed": true},
  "1": {"closed": true},
  "2": {"open": "10:00", "close": "18:00"},
  "3": {"open": "10:00", "close": "18:00"},
  "4": {"open": "10:00", "close": "18:00"},
  "5": {"open": "10:00", "close": "20:00"},
  "6": {"open": "10:00", "close": "20:00"}
}
```

**Horaires variables (restaurant/bar) :**
```json
{
  "0": {"open": "11:00", "close": "21:00"},
  "1": {"open": "11:00", "close": "21:00"},
  "2": {"open": "11:00", "close": "21:00"},
  "3": {"open": "11:00", "close": "21:00"},
  "4": {"open": "11:00", "close": "23:00"},
  "5": {"open": "11:00", "close": "23:00"},
  "6": {"open": "11:00", "close": "21:00"}
}
```

**Ouvert seulement en fin de semaine :**
```json
{
  "0": {"open": "09:00", "close": "16:00"},
  "1": {"closed": true},
  "2": {"closed": true},
  "3": {"closed": true},
  "4": {"closed": true},
  "5": {"closed": true},
  "6": {"open": "09:00", "close": "16:00"}
}
```

## Validation des données

Avant d'ajouter un producteur, vérifier :

✅ **Nom** : Nom officiel de l'établissement
✅ **Adresse** : Adresse complète avec code postal
✅ **GPS** : Coordonnées valides pour le Québec
  - Latitude : entre 45° et 55° Nord
  - Longitude : entre -80° et -70° Ouest (valeur négative)
✅ **Types** : Au moins un type sélectionné parmi la liste
✅ **Horaires** : Format valide avec heures de fin après heures de début
✅ **Téléphone** : Format québécois (optionnel)
✅ **Site web** : URL complète avec https:// (optionnel)

## Script de validation

```javascript
function validateProducer(producer) {
  const errors = [];

  // Validation nom
  if (!producer.name || producer.name.trim().length === 0) {
    errors.push("Le nom est requis");
  }

  // Validation adresse
  if (!producer.address || producer.address.trim().length === 0) {
    errors.push("L'adresse est requise");
  }

  // Validation GPS
  if (producer.latitude < 45 || producer.latitude > 55) {
    errors.push("Latitude invalide pour le Québec");
  }
  if (producer.longitude > -70 || producer.longitude < -80) {
    errors.push("Longitude invalide pour le Québec");
  }

  // Validation types
  const validTypes = ['microbrasserie', 'vignoble', 'cidrerie', 'distillerie', 'café', 'marché', 'fromagerie', 'autre'];
  if (!producer.producer_types || producer.producer_types.length === 0) {
    errors.push("Au moins un type est requis");
  }
  producer.producer_types.forEach(type => {
    if (!validTypes.includes(type)) {
      errors.push(`Type invalide: ${type}`);
    }
  });

  // Validation horaires
  for (let day = 0; day < 7; day++) {
    const hours = producer.mock_opening_hours[day];
    if (!hours.closed) {
      const open = parseFloat(hours.open.replace(':', '.'));
      const close = parseFloat(hours.close.replace(':', '.'));
      if (open >= close) {
        errors.push(`Horaires invalides pour le jour ${day}`);
      }
    }
  }

  return errors;
}
```

## Import CSV

Si vous avez un fichier CSV, voici comment le convertir :

```javascript
// Exemple de conversion CSV → SQL
const csv = `nom,adresse,lat,lng,types,description
Brasserie Exemple,123 Rue Test QC,45.1234,-74.5678,microbrasserie,Une super brasserie`;

const lines = csv.split('\n');
const headers = lines[0].split(',');

for (let i = 1; i < lines.length; i++) {
  const values = lines[i].split(',');
  const producer = {};

  headers.forEach((header, index) => {
    producer[header] = values[index];
  });

  // Générer le SQL
  console.log(`INSERT INTO producers (name, address, latitude, longitude, producer_types, description) VALUES
    ('${producer.nom}', '${producer.adresse}', ${producer.lat}, ${producer.lng}, ARRAY['${producer.types}'], '${producer.description}');`);
}
```

## Mise à jour d'un producteur existant

```sql
UPDATE producers
SET
  name = 'Nouveau nom',
  address = 'Nouvelle adresse',
  phone = '450-999-9999',
  website = 'https://nouveau-site.com',
  description = 'Nouvelle description'
WHERE id = 'uuid-du-producteur';
```

## Suppression d'un producteur

```sql
DELETE FROM producers
WHERE id = 'uuid-du-producteur';
```

⚠️ **Attention** : Cette action est irréversible !

## Bonnes pratiques

1. **Vérifier avant d'insérer** : Assurez-vous que le producteur n'existe pas déjà
2. **Coordonnées précises** : Utilisez les coordonnées exactes du stationnement client
3. **Description utile** : Ajoutez une description qui aide les visiteurs
4. **Horaires à jour** : Vérifiez avec le producteur avant d'ajouter les horaires
5. **Types pertinents** : Sélectionnez tous les types applicables
6. **Contact vérifié** : Validez le téléphone et le site web avant insertion

## Ressources utiles

- [Google Maps](https://maps.google.com) - Pour trouver les coordonnées
- [OpenStreetMap Nominatim](https://nominatim.openstreetmap.org/) - Géocodage gratuit
- [Supabase Dashboard](https://app.supabase.com) - Interface d'administration
