# Guide Administrateur - Buvons Les Laurentides

Ce guide explique comment utiliser l'interface administrateur pour gérer les producteurs.

## Accès à l'interface admin

### URL d'accès
L'interface admin est accessible à l'adresse : **`/admin/login`**

### Connexion

1. Accédez à la page de connexion
2. Entrez votre email et mot de passe administrateur
3. Cliquez sur "Se connecter"

**Important :** Seuls les utilisateurs avec le rôle `admin` peuvent se connecter.

## Configuration initiale

### Créer un compte administrateur

Pour créer le premier compte admin, utilisez le dashboard Supabase :

1. Accédez à votre projet Supabase
2. Allez dans **Authentication** > **Users**
3. Cliquez sur **Add user** > **Create new user**
4. Entrez l'email et le mot de passe
5. Cliquez sur **Create user**
6. Une fois créé, cliquez sur l'utilisateur dans la liste
7. Allez dans l'onglet **Raw App Meta Data**
8. Ajoutez :
   ```json
   {
     "role": "admin"
   }
   ```
9. Cliquez sur **Save**

L'utilisateur peut maintenant se connecter à l'interface admin!

### Méthode alternative via SQL

Vous pouvez aussi créer un admin directement en SQL :

```sql
-- Créer l'utilisateur (via le dashboard Supabase Auth)
-- Puis mettre à jour le rôle :
UPDATE auth.users
SET raw_app_meta_data =
  raw_app_meta_data || '{"role": "admin"}'::jsonb
WHERE email = 'admin@example.com';
```

## Tableau de bord

Le tableau de bord affiche :

- **Total** : Nombre total de producteurs
- **Actifs** : Producteurs visibles publiquement
- **Inactifs** : Producteurs temporairement masqués
- **Répartition par type** : Nombre de producteurs par catégorie

### Actions rapides

- Cliquez sur **"Ajouter un producteur"** pour créer un nouveau producteur
- Cliquez sur **"Producteurs"** dans le menu pour voir la liste complète

## Gestion des producteurs

### Liste des producteurs

La page "Producteurs" affiche tous les producteurs avec :

- Nom et adresse
- Types (tags)
- Statut (actif/inactif)
- Notes internes (si présentes)

#### Recherche

Utilisez la barre de recherche pour filtrer par :
- Nom du producteur
- Ville
- Type de producteur

#### Filtrer les inactifs

Cliquez sur **"Masquer inactifs"** pour afficher seulement les producteurs actifs.

### Ajouter un producteur

1. Cliquez sur **"Ajouter un producteur"**
2. Remplissez le formulaire (voir section ci-dessous)
3. Cliquez sur **"Créer le producteur"**

### Modifier un producteur

1. Dans la liste, cliquez sur l'icône **crayon** (✏️)
2. Modifiez les champs souhaités
3. Cliquez sur **"Mettre à jour"**

### Activer/Désactiver un producteur

Pour masquer temporairement un producteur sans le supprimer :

1. Dans la liste, cliquez sur l'icône **œil** (👁️)
2. Le producteur devient inactif et n'apparaît plus sur le site public
3. Cliquez à nouveau pour réactiver

**Avantages du mode inactif :**
- Le producteur reste dans la base de données
- Toutes les informations sont préservées
- Réactivation instantanée possible
- Utile pour fermetures temporaires ou mises à jour

### Supprimer un producteur

1. Dans la liste, cliquez sur l'icône **poubelle** (🗑️)
2. Confirmez la suppression

**Note :** La suppression est "soft delete" - le producteur est marqué comme supprimé mais reste dans la base de données avec un `deleted_at`. Il peut être restauré manuellement si nécessaire.

## Formulaire de producteur

### Champs obligatoires (*)

- **Nom de l'établissement** : Nom officiel
- **Adresse complète** : Adresse postale complète
- **Latitude / Longitude** : Coordonnées GPS
- **Types de producteur** : Au moins un type doit être sélectionné

### Champs optionnels

- **Ville / Région** : Facilite les recherches
- **Description** : Texte descriptif visible publiquement
- **Téléphone** : Numéro de contact
- **Site web** : URL complète (https://...)
- **Google Place ID** : Pour future intégration API Google
- **URL Google Maps** : Lien direct Google Maps
- **Notes internes** : Notes privées pour l'équipe admin

### Géolocalisation automatique

Pour trouver automatiquement les coordonnées GPS :

1. Entrez l'adresse complète
2. Cliquez sur **"Géolocaliser automatiquement"**
3. Les coordonnées sont remplies automatiquement

**Sources de coordonnées GPS :**
- Bouton de géolocalisation automatique (OpenStreetMap)
- [Google Maps](https://maps.google.com) : Clic droit > "Plus d'infos sur cet endroit"
- Entrée manuelle

### Types de producteurs

Sélectionnez tous les types applicables :
- Microbrasserie
- Vignoble
- Cidrerie
- Distillerie
- Café / Torréfaction
- Marché public
- Fromagerie
- Autre producteur

Un producteur peut avoir plusieurs types (ex: Cidrerie + Vignoble).

### Statut "Actif"

- ✅ **Actif** : Le producteur apparaît sur le site public
- ❌ **Inactif** : Le producteur est masqué du site public

### Notes internes

Utilisez ce champ pour :
- Raison de désactivation temporaire
- Informations de contact internes
- Notes sur les mises à jour à faire
- Remarques importantes pour l'équipe

**Ces notes ne sont JAMAIS visibles publiquement.**

## Sécurité et bonnes pratiques

### Sécurité des comptes

- Utilisez des mots de passe forts (12+ caractères)
- Ne partagez jamais vos identifiants
- Déconnectez-vous après chaque session
- Changez votre mot de passe régulièrement

### Gestion des données

- Vérifiez toujours l'adresse et les coordonnées GPS
- Ajoutez une description claire pour chaque producteur
- Utilisez les notes internes pour documenter les changements
- Préférez désactiver plutôt que supprimer

### Validation avant publication

Avant d'activer un producteur, vérifiez :
- ✅ Nom correct
- ✅ Adresse complète et précise
- ✅ Coordonnées GPS correctes
- ✅ Au moins un type sélectionné
- ✅ Contacts valides (si fournis)
- ✅ Description sans fautes

## Workflows recommandés

### Ajouter un nouveau membre

1. Collecter les informations du producteur
2. Vérifier les informations avec le producteur
3. Créer la fiche dans l'admin (mode inactif)
4. Vérifier sur une carte que les coordonnées sont correctes
5. Faire valider par le producteur (si possible)
6. Activer le producteur

### Mise à jour d'informations

1. Noter la demande de changement
2. Modifier la fiche
3. Ajouter une note interne avec la date de modification
4. Confirmer avec le producteur si nécessaire

### Fermeture temporaire

1. Désactiver le producteur (ne pas supprimer)
2. Ajouter une note interne : "Fermé temporairement - [raison]"
3. Réactiver quand la situation est résolue

### Gestion des erreurs

Si un producteur apparaît mal placé sur la carte :
1. Vérifier l'adresse dans Google Maps
2. Obtenir les bonnes coordonnées GPS
3. Modifier la fiche
4. Tester la génération d'itinéraire

## Foire aux questions (FAQ)

### Comment puis-je voir le site public ?

Cliquez sur **"Site public"** dans le menu latéral ou accédez à `/` dans votre navigateur.

### Pourquoi un producteur n'apparaît-il pas sur le site ?

Vérifiez que :
- Le producteur est marqué comme **actif**
- Le producteur n'est **pas supprimé**
- Au moins un **type est sélectionné**
- Les **horaires d'ouverture** correspondent aux recherches

### Comment changer mon mot de passe ?

**Option 1 : Mot de passe oublié (Recommandé)**
1. Sur la page de connexion `/admin/login`, cliquez sur **"Mot de passe oublié?"**
2. Entrez votre adresse email
3. Cliquez sur **"Envoyer le lien de réinitialisation"**
4. Consultez votre boîte email et suivez le lien reçu
5. Entrez votre nouveau mot de passe

**Option 2 : Via le dashboard Supabase**
1. Contactez un super-administrateur
2. Dans le dashboard Supabase : **Authentication** > **Users**
3. Cliquez sur l'icône **•••** à droite de votre utilisateur
4. Sélectionnez **Reset Password**

### Puis-je annuler une suppression ?

Oui, mais manuellement. Contactez un développeur pour restaurer un producteur supprimé (soft delete).

### Comment ajouter des horaires d'ouverture ?

Les horaires sont actuellement gérés via le champ `mock_opening_hours` dans la base de données. Une interface graphique sera ajoutée dans une future version.

### Puis-je avoir plusieurs administrateurs ?

Oui ! Créez autant d'utilisateurs admin que nécessaire en suivant la procédure de création.

## Support technique

Pour toute question technique ou problème :

1. Vérifiez que vous êtes bien connecté
2. Essayez de rafraîchir la page (F5)
3. Vérifiez votre connexion internet
4. Contactez le support technique si le problème persiste

## Prochaines fonctionnalités

Fonctionnalités prévues pour les prochaines versions :

- 📅 Gestion graphique des horaires d'ouverture
- 📸 Upload d'images et logos
- 📊 Export CSV de la liste des producteurs
- 📥 Import CSV en masse
- 🔄 Synchronisation automatique avec Google Business
- 📧 Notifications par email
- 📝 Historique des modifications (audit log)
- 👥 Gestion des rôles et permissions avancées
- 📱 Application mobile admin

---

**Version du guide :** 1.0
**Dernière mise à jour :** Décembre 2024
