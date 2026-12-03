# Démarrage rapide - Interface Admin

Ce guide vous permet de créer votre premier compte administrateur et de commencer à utiliser l'interface admin en quelques minutes.

## Étape 1 : Accéder au dashboard Supabase

1. Connectez-vous à [https://app.supabase.com](https://app.supabase.com)
2. Sélectionnez votre projet "Buvons Les Laurentides"

## Étape 2 : Créer votre premier administrateur

### Option A : Via l'interface Supabase (Recommandé)

1. Dans le menu de gauche, cliquez sur **Authentication**
2. Cliquez sur **Users**
3. Cliquez sur le bouton **Add user** en haut à droite
4. Sélectionnez **Create new user**
5. Remplissez :
   - **Email** : Votre adresse email (ex: admin@buvonsleslaurentides.com)
   - **Password** : Un mot de passe fort (12+ caractères)
   - Cochez **Auto Confirm User** pour éviter de confirmer l'email
6. Cliquez sur **Create user**

7. **Important** : Maintenant, attribuez le rôle admin :
   - Dans la liste des utilisateurs, trouvez l'utilisateur que vous venez de créer
   - Cliquez sur l'utilisateur
   - Descendez jusqu'à la section **Raw App Meta Data**
   - Cliquez sur **Edit**
   - Remplacez `{}` par :
     ```json
     {
       "role": "admin"
     }
     ```
   - Cliquez sur **Save**

✅ **Votre administrateur est créé !**

### Option B : Via SQL

Si vous préférez utiliser SQL :

1. Dans le menu de gauche, cliquez sur **SQL Editor**
2. Cliquez sur **New query**
3. **Première étape** : Créez d'abord l'utilisateur via l'interface (étapes 1-6 ci-dessus)
4. **Deuxième étape** : Exécutez ce SQL pour attribuer le rôle :
   ```sql
   UPDATE auth.users
   SET raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
   WHERE email = 'admin@buvonsleslaurentides.com';
   ```
5. Cliquez sur **Run**

## Étape 3 : Se connecter à l'interface admin

1. Ouvrez votre application
2. Accédez à : **`/admin/login`**
   - En local : `http://localhost:5173/admin/login`
   - En production : `https://votre-site.com/admin/login`
3. Entrez votre email et mot de passe
4. Cliquez sur **Se connecter**

🎉 **Vous êtes connecté au dashboard admin !**

## Étape 4 : Explorer le dashboard

Vous arrivez sur le tableau de bord qui affiche :
- Le nombre total de producteurs
- Les producteurs actifs et inactifs
- La répartition par type

**Actions disponibles :**
- Cliquer sur **"Ajouter un producteur"** pour créer un nouveau producteur
- Cliquer sur **"Producteurs"** dans le menu pour voir la liste complète

## Étape 5 : Ajouter votre premier producteur

1. Cliquez sur le bouton **"Ajouter un producteur"**
2. Remplissez le formulaire :

**Obligatoire :**
- Nom : `Microbrasserie Exemple`
- Adresse : `123 Rue Principale, Saint-Sauveur, QC J0R 1R0`
- Cliquez sur **"Géolocaliser automatiquement"** pour obtenir les coordonnées GPS
- Sélectionnez au moins un type : `Microbrasserie`

**Optionnel :**
- Ville : `Saint-Sauveur`
- Description : `Une microbrasserie artisanale...`
- Téléphone : `450-123-4567`
- Site web : `https://www.exemple.com`

**Administration :**
- Cochez **"Actif"** pour que le producteur soit visible publiquement
- Notes internes : `Producteur ajouté le [date]`

3. Cliquez sur **"Créer le producteur"**

✅ **Votre premier producteur est créé !**

## Étape 6 : Vérifier sur le site public

1. Dans le menu admin, cliquez sur **"Site public"**
2. Vous revenez sur le site public
3. Générez un itinéraire pour vérifier que votre producteur apparaît

## Actions courantes

### Modifier un producteur

1. Allez dans **Producteurs**
2. Trouvez le producteur à modifier
3. Cliquez sur l'icône **crayon** ✏️
4. Modifiez les champs
5. Cliquez sur **"Mettre à jour"**

### Désactiver temporairement un producteur

1. Dans la liste des producteurs
2. Cliquez sur l'icône **œil** 👁️
3. Le producteur devient inactif (masqué du site public)
4. Cliquez à nouveau pour réactiver

### Rechercher un producteur

1. Dans la page Producteurs
2. Utilisez la barre de recherche
3. Tapez le nom, la ville ou le type
4. Les résultats se filtrent automatiquement

### Se déconnecter

1. En bas du menu latéral
2. Cliquez sur **"Déconnexion"** 🚪
3. Vous êtes redirigé vers la page de connexion

## Conseils pour débuter

### Bonnes pratiques

1. **Vérifiez les données** : Toujours vérifier l'adresse et les coordonnées GPS
2. **Utilisez les notes internes** : Documentez vos ajouts et modifications
3. **Désactivez plutôt que supprimer** : Plus facile à annuler
4. **Testez publiquement** : Vérifiez que le producteur apparaît bien

### Géolocalisation

Pour trouver les coordonnées GPS :
- **Automatique** : Bouton "Géolocaliser automatiquement" dans le formulaire
- **Google Maps** : Clic droit sur le lieu > "Plus d'infos sur cet endroit"
- **Manuel** : Latitude/Longitude au format décimal (ex: 45.8936, -74.1660)

### Types de producteurs

Sélectionnez tous les types applicables :
- Un établissement peut avoir plusieurs types
- Exemple : Domaine peut être `Cidrerie` + `Vignoble`

## Résolution de problèmes

### Je ne peux pas me connecter

**Si vous avez oublié votre mot de passe :**
1. Sur la page de connexion, cliquez sur **"Mot de passe oublié?"**
2. Entrez votre adresse email
3. Consultez votre boîte email pour le lien de réinitialisation
4. Suivez le lien et créez un nouveau mot de passe

**Si le problème persiste :**
1. Vérifiez votre email et mot de passe
2. Vérifiez que le rôle `admin` est bien configuré dans Supabase
3. Vérifiez dans le dashboard Supabase : Authentication > Users > [votre utilisateur] > Raw App Meta Data

### Le bouton "Géolocaliser" ne fonctionne pas

1. Vérifiez que l'adresse est complète
2. Essayez d'ajouter "Quebec, Canada" à la fin
3. En dernier recours, entrez les coordonnées manuellement

### Un producteur n'apparaît pas sur le site public

Vérifiez que :
- Le producteur est marqué comme **Actif** ✅
- Au moins un **type** est sélectionné
- Le producteur n'est **pas supprimé**

### J'ai supprimé un producteur par erreur

La suppression est "soft delete". Contactez un développeur pour restaurer les données via SQL :
```sql
UPDATE producers
SET deleted_at = NULL
WHERE id = 'uuid-du-producteur';
```

## Support

### Documentation complète

- **[ADMIN_GUIDE.md](./ADMIN_GUIDE.md)** - Guide détaillé de l'interface
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Déploiement
- **[ADMIN_FEATURES_SUMMARY.md](./ADMIN_FEATURES_SUMMARY.md)** - Résumé des fonctionnalités

### Aide technique

Si vous rencontrez un problème :
1. Consultez d'abord ce guide
2. Vérifiez la documentation complète
3. Vérifiez les logs dans le dashboard Supabase
4. Contactez le support technique

## Prochaines étapes

Une fois familiarisé avec l'interface :

1. **Ajoutez tous vos producteurs membres**
2. **Vérifiez les données** régulièrement
3. **Testez la génération d'itinéraires**
4. **Documentez vos changements** dans les notes internes
5. **Désactivez les producteurs** temporairement fermés

---

**Temps estimé pour le premier démarrage :** 10-15 minutes

**Besoin d'aide ?** Consultez le [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) pour plus de détails.

**Prêt pour la production ?** Consultez le [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md).

---

🎉 **Bon travail avec l'interface admin de Buvons Les Laurentides !**
