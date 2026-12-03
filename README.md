# Buvons Les Laurentides - Planificateur d'Itinéraires

Application web complète permettant de générer des suggestions d'itinéraires pour les visiteurs des Laurentides souhaitant visiter les producteurs membres de Buvons Les Laurentides.

## Fonctionnalités principales

### Interface publique

#### Formulaire utilisateur
- Sélection multijour avec dates
- Plages horaires personnalisables par jour
- Lieu de départ (géolocalisé automatiquement)
- Sélection des types de producteurs (microbrasserie, vignoble, distillerie, cidrerie, café, marché, fromagerie)
- Validation complète des champs

#### Génération d'itinéraires intelligente
- Filtrage automatique selon les horaires d'ouverture
- Algorithme d'optimisation de route (plus proche voisin)
- Calcul des distances entre les arrêts
- Estimation du temps de route
- Organisation par journée

#### Interface utilisateur
- Design moderne et épuré
- Affichage en cartes pour chaque producteur
- Liens directs vers Google Maps pour chaque arrêt
- Statistiques globales (nombre d'arrêts, distance totale, temps estimé)
- Responsive design pour mobile et desktop

### Interface administrateur

#### Authentification sécurisée
- Connexion email/mot de passe avec Supabase Auth
- Rôle administrateur requis
- Protection des routes admin
- Session persistante

#### Tableau de bord
- Statistiques en temps réel :
  - Nombre total de producteurs
  - Producteurs actifs vs inactifs
  - Répartition par type de producteur
- Actions rapides d'accès

#### Gestion complète des producteurs (CRUD)

**Création et modification :**
- Nom de l'établissement
- Adresse complète avec ville/région
- Coordonnées GPS (avec géolocalisation automatique)
- Types de producteurs (sélection multiple)
- Description publique
- Contacts (téléphone, site web)
- Google Place ID et URL Maps
- Statut actif/inactif
- Notes internes (privées)

**Liste et recherche :**
- Recherche par nom, ville ou type
- Filtrage actifs/inactifs
- Actions rapides (activer/désactiver, modifier, supprimer)
- Affichage des notes internes

**Sécurité :**
- Soft delete (suppression réversible)
- Row Level Security (RLS) Supabase
- Validation complète des données
- Séparation des notes publiques/privées

## Architecture technique

### Frontend
- **React 18** avec TypeScript
- **React Router** pour la navigation
- **Tailwind CSS** pour le design
- **Lucide React** pour les icônes
- **Vite** comme bundler

### Backend
- **Supabase** pour la base de données PostgreSQL
- **Supabase Auth** pour l'authentification
- **Edge Functions** pour la logique serveur
- **Row Level Security (RLS)** pour la sécurité

### Base de données

#### Table `producers`
Schéma complet incluant :
- Informations de base (nom, adresse, coordonnées)
- Géolocalisation (latitude, longitude)
- Métadonnées Google (Place ID, Maps URL)
- Types de producteurs (array)
- Contacts et description
- Statut actif/inactif
- Notes internes (admin seulement)
- Soft delete avec `deleted_at`
- Timestamps (created_at, updated_at)

## Installation et démarrage

### Prérequis
- Node.js 18+
- Compte Supabase (gratuit)

### Installation
```bash
npm install
```

### Configuration
Les variables d'environnement Supabase sont configurées dans le fichier `.env` :
```env
VITE_SUPABASE_URL=votre-url-supabase
VITE_SUPABASE_ANON_KEY=votre-anon-key
```

### Créer un administrateur
Voir le fichier [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) pour les instructions complètes.

Résumé rapide via SQL :
```sql
-- Après avoir créé l'utilisateur dans le dashboard Supabase
UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
WHERE email = 'admin@example.com';
```

### Démarrage en développement
```bash
npm run dev
```

### Build pour production
```bash
npm run build
```

## Accès à l'application

- **Site public** : `/`
- **Interface admin** : `/admin/login`

## Structure du projet

```
src/
├── components/
│   ├── AdminLayout.tsx            # Layout de l'interface admin
│   ├── ItineraryForm.tsx          # Formulaire public
│   ├── ItineraryResults.tsx       # Résultats d'itinéraire
│   └── ProtectedRoute.tsx         # Route protégée admin
├── contexts/
│   └── AuthContext.tsx            # Contexte d'authentification
├── lib/
│   ├── auth.ts                    # Utilitaires d'authentification
│   └── supabase.ts                # Client Supabase
├── pages/
│   ├── AdminDashboard.tsx         # Dashboard admin
│   ├── AdminLogin.tsx             # Page de connexion admin
│   ├── ProducerForm.tsx           # Formulaire producteur (create/edit)
│   ├── ProducersList.tsx          # Liste des producteurs
│   └── PublicHome.tsx             # Page d'accueil publique
├── types.ts                       # Types TypeScript
└── App.tsx                        # Application principale avec routing
```

## Documentation

- **[ADMIN_GUIDE.md](./ADMIN_GUIDE.md)** - Guide complet de l'interface administrateur
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Guide de déploiement en production
- **[INTEGRATION_GOOGLE_API.md](./INTEGRATION_GOOGLE_API.md)** - Intégration Google Business Profile API
- **[ADDING_PRODUCERS.md](./ADDING_PRODUCERS.md)** - Guide d'ajout de producteurs
- **[EXEMPLE_UTILISATION.md](./EXEMPLE_UTILISATION.md)** - Exemples d'utilisation et scénarios

## Sécurité

### Row Level Security (RLS)

**Politiques publiques :**
- Lecture seule des producteurs actifs et non supprimés
- Aucune modification possible sans authentification

**Politiques admin :**
- Accès complet (lecture, création, modification, suppression)
- Vérification du rôle `admin` dans `raw_app_meta_data`
- Protection au niveau de la base de données

### Authentification
- Supabase Auth (sécurisé et éprouvé)
- Sessions JWT
- Validation du rôle administrateur
- Déconnexion automatique en cas d'accès non autorisé

## Edge Functions

### `generate-itinerary`
Génère un itinéraire optimisé basé sur :
- Les jours et horaires souhaités
- Le point de départ
- Les types de producteurs sélectionnés
- Les heures d'ouverture des établissements

**Endpoint :** `POST /functions/v1/generate-itinerary`

Voir la documentation complète dans [PROJET_COMPLET.md](./PROJET_COMPLET.md)

## Données de test

10 producteurs fictifs sont inclus pour démonstration :
- Microbrasseries
- Vignobles
- Cidreries
- Distilleries
- Cafés/torréfactions
- Fromageries
- Marchés publics

## Prochaines fonctionnalités

### Court terme
- Gestion graphique des horaires d'ouverture
- Upload d'images et logos
- Export PDF des itinéraires
- Export/import CSV des producteurs

### Moyen terme
- Intégration complète Google Business Profile API
- Historique des modifications (audit log)
- Notifications par email
- Système de réservation

### Long terme
- Application mobile (iOS/Android)
- Programme de fidélité
- Mode hors-ligne
- Analytics et statistiques avancées

## Support

Pour toute question technique :
1. Consultez la documentation appropriée
2. Vérifiez les logs Supabase
3. Testez avec les données de démonstration
4. Contactez le support technique

## Licence

Tous droits réservés - Buvons Les Laurentides

---

**Version actuelle :** 2.0.0 (avec interface admin)
**Date de mise à jour :** Décembre 2024
**Technologie :** React + TypeScript + Supabase + React Router + Tailwind CSS
