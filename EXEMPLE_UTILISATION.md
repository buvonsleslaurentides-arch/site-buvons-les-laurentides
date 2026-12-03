# Exemples d'utilisation

Ce document présente des exemples concrets d'utilisation de l'application.

## Scénario 1 : Week-end de découverte

**Contexte :** Un couple souhaite visiter des microbrasseries et vignobles le samedi et dimanche.

### Paramètres de recherche

**Point de départ :** Saint-Jérôme, Laurentides

**Jours :**
- Samedi 15 juin 2024 : 10h00 - 18h00
- Dimanche 16 juin 2024 : 11h00 - 17h00

**Types de producteurs :**
- Microbrasserie
- Vignoble

### Résultat attendu

L'application va :
1. Identifier les microbrasseries et vignobles ouverts aux heures demandées
2. Calculer la distance depuis Saint-Jérôme
3. Optimiser l'ordre de visite pour minimiser les déplacements
4. Présenter un itinéraire pour chaque jour

**Exemple de résultat :**

**Samedi :**
1. Microbrasserie Cheval Blanc (Saint-Sauveur) - 12 km
2. Distillerie Shefford (Saint-Sauveur) - 2 km
3. Microbrasserie Saint-Arnould (Mont-Tremblant) - 35 km

Total : 49 km, ~74 min de route

**Dimanche :**
1. Vignoble Rivière du Chêne (Saint-Eustache) - 15 km
2. Domaine Labranche (Saint-Joseph-du-Lac) - 8 km

Total : 23 km, ~35 min de route

## Scénario 2 : Journée gastronomique

**Contexte :** Un groupe d'amis veut une journée complète avec plusieurs types de producteurs.

### Paramètres de recherche

**Point de départ :** Sainte-Adèle, Laurentides

**Jours :**
- Samedi 22 juin 2024 : 09h00 - 19h00

**Types de producteurs :**
- Café
- Fromagerie
- Microbrasserie
- Marché public

### Résultat attendu

**Samedi :**
1. Café Brûlerie des Monts (Mont-Tremblant) - 25 km - Départ 9h
2. Marché Public de Sainte-Adèle (Sainte-Adèle) - 20 km - 10h30
3. Fromagerie du Vieux Saint-François (Saint-François-de-Sales) - 15 km - 12h
4. Microbrasserie Cheval Blanc (Saint-Sauveur) - 18 km - 15h
5. Microbrasserie Saint-Arnould (Mont-Tremblant) - 35 km - 17h

Total : 113 km, ~170 min de route

## Scénario 3 : Visite express en semaine

**Contexte :** Une personne en télétravail veut visiter 2-3 producteurs mercredi après-midi.

### Paramètres de recherche

**Point de départ :** Mont-Tremblant, QC

**Jours :**
- Mercredi 19 juin 2024 : 14h00 - 17h00

**Types de producteurs :**
- Distillerie
- Cidrerie

### Résultat attendu

**Mercredi :**
1. Distillerie Shefford (Saint-Sauveur) - 38 km
2. Distillerie Mitis (Sainte-Agathe-des-Monts) - 22 km

Total : 60 km, ~90 min de route

⚠️ Note : Peu de producteurs disponibles car beaucoup sont fermés mercredi.

## Scénario 4 : Circuit complet sur 3 jours

**Contexte :** Touristes qui veulent découvrir un maximum de producteurs.

### Paramètres de recherche

**Point de départ :** Saint-Sauveur, QC

**Jours :**
- Vendredi 28 juin 2024 : 10h00 - 20h00
- Samedi 29 juin 2024 : 09h00 - 20h00
- Dimanche 30 juin 2024 : 09h00 - 17h00

**Types de producteurs :** (tous sélectionnés)
- Microbrasserie
- Vignoble
- Cidrerie
- Distillerie
- Café
- Marché
- Fromagerie

### Résultat attendu

**Vendredi :**
1. Microbrasserie Cheval Blanc (Saint-Sauveur)
2. Distillerie Shefford (Saint-Sauveur)
3. Fromagerie du Vieux Saint-François
4. Vignoble Rivière du Chêne
5. Domaine Labranche
6. Microbrasserie Saint-Arnould

**Samedi :**
1. Café Brûlerie des Monts
2. Marché Public de Sainte-Adèle
3. Distillerie Mitis
4. Cidrerie et Verger Léo Boutin

**Dimanche :**
1. Vignoble Rivière du Chêne
2. Domaine Labranche
3. Microbrasserie Cheval Blanc

## Test de l'API

### Test avec curl

```bash
curl -X POST "https://votre-projet.supabase.co/functions/v1/generate-itinerary" \
  -H "Authorization: Bearer VOTRE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "days": [
      {
        "date": "2024-06-15",
        "startTime": "10:00",
        "endTime": "18:00"
      }
    ],
    "startingPoint": {
      "lat": 45.9636,
      "lng": -74.0547
    },
    "producerTypes": ["microbrasserie", "vignoble"]
  }'
```

### Test avec JavaScript (browser)

```javascript
async function testItinerary() {
  const response = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-itinerary`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        days: [
          {
            date: '2024-06-15',
            startTime: '10:00',
            endTime: '18:00'
          }
        ],
        startingPoint: {
          lat: 45.9636,
          lng: -74.0547
        },
        producerTypes: ['microbrasserie']
      })
    }
  );

  const data = await response.json();
  console.log(data);
}

testItinerary();
```

## Cas limites et messages

### Aucun producteur disponible

**Requête :**
- Lundi 10h-12h
- Types : Marché public

**Résultat :**
```json
{
  "success": true,
  "itinerary": [
    {
      "date": "2024-06-17",
      "timeRange": "10:00 - 12:00",
      "producers": [],
      "totalDistance": 0,
      "estimatedDriveTime": 0,
      "availableCount": 0
    }
  ],
  "stats": {
    "totalProducers": 0,
    "totalDistance": 0,
    "totalDriveTime": 0
  },
  "message": "Aucun producteur disponible pour les plages horaires sélectionnées."
}
```

L'interface affiche : "Aucun producteur disponible pour les plages horaires sélectionnées."

### Plage horaire très restreinte

**Requête :**
- Samedi 8h-9h
- Types : Tous

**Résultat :** Seuls les cafés ouvrent aussi tôt, donc résultats limités à 1-2 établissements.

### Distance importante

**Requête :**
- Point de départ : Montréal
- Producteurs : Tous les Laurentides

**Résultat :** L'application calcule correctement les distances (50-100 km depuis Montréal).

## Recommandations d'utilisation

### Pour une journée optimale

✅ **Faire :**
- Planifier 3-5 arrêts maximum par jour
- Prévoir 1-2h par établissement
- Commencer par les plus éloignés
- Vérifier les jours de fermeture (lundi/mardi souvent fermés)
- Appeler à l'avance pour confirmer

❌ **Éviter :**
- Plus de 6 arrêts en une journée
- Des plages horaires trop courtes
- Visiter un seul type de producteur (manquer la diversité)

### Meilleurs jours

1. **Samedi** : Maximum d'options, horaires étendus
2. **Dimanche** : Bon choix, mais fermeture plus tôt
3. **Vendredi** : Bonne option, horaires étendus en soirée
4. **Mercredi-Jeudi** : Options limitées, beaucoup de fermetures

### Temps suggérés par type

- **Microbrasserie/Vignoble** : 1.5 - 2h (dégustation + visite)
- **Distillerie** : 1 - 1.5h (visite guidée + dégustation)
- **Café** : 30min - 1h (pause café)
- **Fromagerie** : 45min - 1h (dégustation + achat)
- **Marché public** : 1 - 2h (flânerie et découverte)

## Astuces

1. **Désigner un conducteur** : Important pour les dégustations d'alcool
2. **Prévoir une glacière** : Pour transporter fromages et produits frais
3. **Budget** : Prévoir 20-50$ par arrêt pour achats/dégustations
4. **Réservation** : Certains établissements nécessitent une réservation
5. **Saison** : L'été et l'automne offrent le plus d'options

## Questions fréquentes

**Q : Pourquoi certains producteurs n'apparaissent pas ?**
R : Ils sont probablement fermés aux horaires sélectionnés. Essayez d'élargir votre plage horaire.

**Q : L'ordre peut-il être modifié ?**
R : Actuellement non, mais vous pouvez utiliser les liens Google Maps pour personnaliser.

**Q : Les distances sont-elles exactes ?**
R : Ce sont des distances à vol d'oiseau. Les distances réelles en voiture peuvent varier de 10-20%.

**Q : Comment sont calculées les heures d'ouverture ?**
R : Actuellement basées sur des données mockées. L'intégration Google Business API est prévue.
