# Fonctionnalités de Géolocalisation

## Vue d'ensemble

La fonctionnalité de géolocalisation a été améliorée pour offrir une expérience utilisateur optimale lors de la planification d'itinéraires.

## Fonctionnalités implémentées

### 1. Auto-détection de la position

- **Détection automatique au chargement** : Le système vérifie automatiquement les permissions de géolocalisation au chargement de la page
- **Consentement utilisateur** : Si les permissions sont accordées, la position est détectée automatiquement sans intervention
- **Respect de la vie privée** : Aucune géolocalisation forcée, l'utilisateur garde le contrôle

### 2. Bouton "Utiliser ma position actuelle"

- **Bouton dédié** : Icône de navigation visible à côté du champ d'adresse
- **Action instantanée** : Un clic active la géolocalisation
- **Visual feedback** : Animation de chargement pendant la détection

### 3. Affichage de la ville détectée

- **Géocodage inversé** : Conversion automatique des coordonnées GPS en nom de ville
- **Affichage visuel** : Carte verte avec icône de navigation montrant la position détectée
- **Possibilité de modification** : Bouton pour effacer et revenir à la saisie manuelle

### 4. Gestion UX avancée

#### États de chargement
- Loader avec animation pendant la détection GPS
- Désactivation du champ de saisie pendant le chargement
- Messages contextuels clairs

#### Messages d'erreur clairs
- **Permission refusée** : "Vous avez refusé l'accès à votre position"
- **Position indisponible** : "Votre position est temporairement indisponible"
- **Timeout** : "La demande de position a expiré"
- **Navigateur non supporté** : "La géolocalisation n'est pas supportée par votre navigateur"

#### Fallback vers saisie manuelle
- Toujours possible de saisir une adresse manuellement
- Effacement simple de la position détectée
- Basculement fluide entre les deux modes

### 5. Logique de priorisation

#### Tri par distance
- **Algorithme du plus proche voisin** : Les itinéraires sont optimisés pour minimiser les distances
- **Calcul depuis la position de l'utilisateur** : Point de départ personnalisé
- **Optimisation multi-jours** : Chaque journée est optimisée individuellement

#### Priorisation des suggestions
- Les producteurs les plus proches sont visités en premier
- Calcul de distance en temps réel depuis le point de départ
- Réduction du temps de trajet total

### 6. Implémentation technique

#### Hook personnalisé `useGeolocation`
```typescript
- getCurrentPosition() : Récupère la position avec gestion d'erreurs complète
- reverseGeocode() : Convertit les coordonnées en nom de ville
- reset() : Réinitialise l'état de géolocalisation
- État complet : latitude, longitude, city, isLoading, error
```

#### Options de géolocalisation
- `enableHighAccuracy: true` : Précision maximale
- `timeout: 10000` : 10 secondes maximum
- `maximumAge: 300000` : Cache de 5 minutes pour éviter les requêtes répétées

#### Sécurité et robustesse
- Gestion complète des erreurs à tous les niveaux
- Vérification de la compatibilité du navigateur
- Timeout pour éviter les blocages
- Code propre et modulaire avec séparation des responsabilités

## Code ajouté

### Nouveau fichier
- `/src/hooks/useGeolocation.ts` : Hook réutilisable pour la géolocalisation

### Fichiers modifiés
- `/src/components/ItineraryForm.tsx` : Intégration de la géolocalisation dans le formulaire

## Fonctionnalités backend (existantes, non modifiées)

- ✅ Algorithme d'optimisation par plus proche voisin
- ✅ Calcul de distance avec formule de Haversine
- ✅ Tri automatique des producteurs par proximité
- ✅ Statistiques de distance et temps de trajet

## Expérience utilisateur

1. **Chargement de la page** → Vérification automatique des permissions
2. **Permission accordée** → Détection automatique + affichage de la ville
3. **Utilisateur clique sur le bouton GPS** → Détection manuelle
4. **Erreur ou refus** → Message clair + fallback vers saisie manuelle
5. **Soumission du formulaire** → Utilisation des coordonnées GPS ou géocodage de l'adresse
6. **Génération de l'itinéraire** → Optimisation basée sur la position réelle de l'utilisateur

## Avantages

- 🎯 **Précision** : Utilisation de la vraie position GPS de l'utilisateur
- ⚡ **Rapidité** : Pas besoin de taper une adresse
- 🗺️ **Personnalisation** : Itinéraires adaptés à la position exacte
- 🛡️ **Robustesse** : Gestion complète des erreurs et cas limites
- ♿ **Accessibilité** : Fallback manuel toujours disponible
- 🔒 **Respect de la vie privée** : Aucune géolocalisation sans consentement
