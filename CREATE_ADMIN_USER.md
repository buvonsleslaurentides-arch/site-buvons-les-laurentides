# Création de l'utilisateur administrateur

## Utilisateur à créer

- **Email** : buvonsleslaurentides@gmail.com
- **Rôle** : Admin

## Instructions étape par étape

### Étape 1 : Accéder au dashboard Supabase

1. Connectez-vous à [https://app.supabase.com](https://app.supabase.com)
2. Sélectionnez votre projet

### Étape 2 : Créer l'utilisateur

1. Dans le menu de gauche, cliquez sur **Authentication**
2. Cliquez sur **Users**
3. Cliquez sur le bouton **Add user** en haut à droite
4. Sélectionnez **Create new user**
5. Remplissez le formulaire :
   - **Email** : `buvonsleslaurentides@gmail.com`
   - **Password** : Choisissez un mot de passe fort (minimum 12 caractères)
     - Exemple : `BuvonsLaurentides2024!` (changez-le!)
   - **Auto Confirm User** : Cochez cette case
6. Cliquez sur **Create user**

### Étape 3 : Attribuer le rôle admin

1. Dans la liste des utilisateurs, trouvez l'utilisateur `buvonsleslaurentides@gmail.com`
2. Cliquez sur l'utilisateur pour ouvrir les détails
3. Descendez jusqu'à la section **Raw App Meta Data**
4. Cliquez sur le bouton **Edit** à droite
5. Remplacez le contenu par :
   ```json
   {
     "role": "admin"
   }
   ```
6. Cliquez sur **Save**

### Étape 4 : Vérifier la création

1. L'utilisateur devrait maintenant apparaître dans la liste avec l'email `buvonsleslaurentides@gmail.com`
2. Le statut devrait être **Confirmed** (vert)

### Étape 5 : Tester la connexion

1. Accédez à votre application : `/admin/login`
   - En local : `http://localhost:5173/admin/login`
   - En production : `https://votre-site.com/admin/login`

2. Connectez-vous avec :
   - **Email** : `buvonsleslaurentides@gmail.com`
   - **Mot de passe** : Le mot de passe que vous avez choisi

3. Vous devriez être redirigé vers le dashboard admin

## Méthode alternative : Via SQL (après création de l'utilisateur)

Si vous avez déjà créé l'utilisateur mais oublié d'attribuer le rôle admin, vous pouvez le faire via SQL :

1. Dans le dashboard Supabase, allez dans **SQL Editor**
2. Créez une nouvelle requête
3. Exécutez :

```sql
-- Attribuer le rôle admin à l'utilisateur
UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
WHERE email = 'buvonsleslaurentides@gmail.com';

-- Vérifier que le rôle a été attribué
SELECT
  email,
  raw_app_meta_data->>'role' as role,
  created_at,
  confirmed_at
FROM auth.users
WHERE email = 'buvonsleslaurentides@gmail.com';
```

## Changement du mot de passe

### Depuis le dashboard Supabase

1. **Authentication** > **Users**
2. Trouvez l'utilisateur
3. Cliquez sur l'icône **•••** à droite
4. Sélectionnez **Reset Password**
5. Entrez le nouveau mot de passe
6. Cliquez sur **Update user**

### Via email (en production)

1. Sur la page de connexion, cliquez sur "Mot de passe oublié" (si implémenté)
2. Entrez l'email : `buvonsleslaurentides@gmail.com`
3. Un email de réinitialisation sera envoyé

## Sécurité

### Recommandations de mot de passe

Le mot de passe doit contenir :
- ✅ Au moins 12 caractères
- ✅ Des lettres majuscules et minuscules
- ✅ Des chiffres
- ✅ Des caractères spéciaux (!, @, #, $, etc.)

**Exemples de mots de passe forts :**
- `BuvonsLaurentides2024!`
- `Producteurs#Laurentides2024`
- `Admin@BLL2024Secure!`

⚠️ **Important** : Ne partagez jamais ce mot de passe et changez-le régulièrement!

## Créer d'autres administrateurs

Pour créer d'autres utilisateurs admin, répétez les étapes ci-dessus avec des emails différents.

**Exemples d'emails admin potentiels :**
- `admin@buvonsleslaurentides.com`
- `gestion@buvonsleslaurentides.com`
- `direction@buvonsleslaurentides.com`

## Problèmes courants

### "Email already exists"

L'email existe déjà dans la base de données. Vérifiez la liste des utilisateurs ou utilisez un email différent.

### "Invalid email format"

Vérifiez que l'email est correctement formaté avec un @ et un domaine valide.

### L'utilisateur ne peut pas se connecter

Vérifications :
1. ✅ L'utilisateur est confirmé (statut "Confirmed")
2. ✅ Le rôle `admin` est bien dans `raw_app_meta_data`
3. ✅ Le mot de passe est correct
4. ✅ Les variables d'environnement Supabase sont correctes

### "Accès non autorisé"

Le rôle `admin` n'est pas correctement configuré. Vérifiez dans `raw_app_meta_data` que vous avez bien :
```json
{
  "role": "admin"
}
```

## Support

Pour toute question :
1. Consultez le [ADMIN_GUIDE.md](./ADMIN_GUIDE.md)
2. Consultez le [QUICK_START_ADMIN.md](./QUICK_START_ADMIN.md)
3. Vérifiez les logs dans le dashboard Supabase

---

**Email de l'admin** : buvonsleslaurentides@gmail.com
**À créer via** : Dashboard Supabase > Authentication > Users
**Rôle requis** : `{"role": "admin"}` dans Raw App Meta Data
