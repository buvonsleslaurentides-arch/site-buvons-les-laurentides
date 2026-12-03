# Guide de déploiement - Buvons Les Laurentides

Ce guide explique comment déployer l'application en production avec l'interface administrateur.

## Prérequis

- Compte Supabase (gratuit ou payant)
- Node.js 18+
- Git

## Configuration Supabase

### 1. Créer le projet Supabase

Si ce n'est pas déjà fait :

1. Accédez à [https://app.supabase.com](https://app.supabase.com)
2. Créez un nouveau projet
3. Notez l'URL du projet et les clés API

### 2. Appliquer les migrations

Les migrations ont déjà été appliquées si vous avez suivi les étapes précédentes. Sinon :

1. Dans le dashboard Supabase, allez dans **SQL Editor**
2. Exécutez les migrations dans l'ordre :
   - `create_producers_table.sql`
   - `add_admin_features_to_producers.sql`

### 3. Créer le premier administrateur

**Via le Dashboard Supabase :**

1. Allez dans **Authentication** > **Users**
2. Cliquez sur **Add user**
3. Créez l'utilisateur avec email et mot de passe
4. Une fois créé, éditez l'utilisateur
5. Dans **Raw App Meta Data**, ajoutez :
   ```json
   {
     "role": "admin"
   }
   ```
6. Sauvegardez

**Via SQL :**

```sql
-- Après avoir créé l'utilisateur via le dashboard
UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
WHERE email = 'votre-email@example.com';
```

### 4. Configurer les variables d'environnement

Dans votre fichier `.env` :

```env
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON_KEY=votre-anon-key
```

**⚠️ Important :** Ne commitez JAMAIS le fichier `.env` dans Git !

## Déploiement de l'application

### Option 1 : Vercel (Recommandé)

1. **Installer Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Se connecter à Vercel**
   ```bash
   vercel login
   ```

3. **Déployer**
   ```bash
   vercel
   ```

4. **Configurer les variables d'environnement**
   Dans le dashboard Vercel :
   - Allez dans **Settings** > **Environment Variables**
   - Ajoutez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`

5. **Redéployer**
   ```bash
   vercel --prod
   ```

### Option 2 : Netlify

1. **Installer Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Se connecter à Netlify**
   ```bash
   netlify login
   ```

3. **Initialiser le site**
   ```bash
   netlify init
   ```

4. **Configurer les variables d'environnement**
   ```bash
   netlify env:set VITE_SUPABASE_URL "https://votre-projet.supabase.co"
   netlify env:set VITE_SUPABASE_ANON_KEY "votre-anon-key"
   ```

5. **Déployer**
   ```bash
   netlify deploy --prod
   ```

### Option 3 : Build manuel

1. **Build l'application**
   ```bash
   npm run build
   ```

2. **Le dossier `dist/` contient les fichiers à déployer**
   - Uploadez le contenu sur votre hébergeur
   - Configurez les variables d'environnement sur votre hébergeur

## Configuration post-déploiement

### 1. Tester l'accès public

1. Accédez à votre site : `https://votre-site.com`
2. Vérifiez que le formulaire fonctionne
3. Testez la génération d'itinéraire

### 2. Tester l'interface admin

1. Accédez à : `https://votre-site.com/admin/login`
2. Connectez-vous avec vos identifiants admin
3. Vérifiez l'accès au dashboard
4. Testez la création/modification d'un producteur

### 3. Configurer les redirections (SPA)

Pour que le routing fonctionne correctement :

**Vercel** - Créer `vercel.json` :
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

**Netlify** - Créer `public/_redirects` :
```
/*    /index.html   200
```

## Sécurité en production

### Row Level Security (RLS)

Les politiques RLS sont déjà configurées :
- ✅ Les utilisateurs publics voient seulement les producteurs actifs
- ✅ Seuls les admins peuvent créer/modifier/supprimer
- ✅ Les authentifications sont gérées par Supabase

### Recommandations de sécurité

1. **Utilisez HTTPS** : Toujours activer SSL/TLS
2. **Mots de passe forts** : Minimum 12 caractères
3. **Authentification à deux facteurs** : Activez-la sur Supabase
4. **Surveillance** : Activez les logs Supabase
5. **Sauvegardes** : Configurez les backups automatiques

### Variables d'environnement sensibles

- ✅ `VITE_SUPABASE_ANON_KEY` : Peut être publique (côté client)
- ❌ `SUPABASE_SERVICE_ROLE_KEY` : Ne JAMAIS exposer côté client
- ❌ Identifiants admin : Ne jamais coder en dur

## Monitoring et maintenance

### Supabase Dashboard

Surveillez régulièrement :
- **Database** : Utilisation de l'espace
- **Authentication** : Tentatives de connexion
- **API** : Utilisation et erreurs
- **Logs** : Erreurs et activité suspecte

### Métriques à suivre

- Nombre de requêtes API par jour
- Temps de réponse de l'Edge Function
- Nombre d'utilisateurs connectés
- Taille de la base de données

### Sauvegardes

**Automatiques (Supabase Pro+) :**
- Backups quotidiens automatiques
- Rétention de 7 jours minimum

**Manuelles :**
```bash
# Export de la base de données
pg_dump -h db.votre-projet.supabase.co -U postgres -d postgres > backup.sql
```

## Mises à jour

### Processus de mise à jour

1. **Développement local**
   ```bash
   git pull
   npm install
   npm run dev
   ```

2. **Tester les changements**
   - Tester localement
   - Vérifier les migrations de base de données
   - Tester l'interface admin

3. **Déployer**
   ```bash
   npm run build
   vercel --prod  # ou netlify deploy --prod
   ```

### Migrations de base de données

Pour de nouvelles migrations :

1. Créer le fichier de migration
2. Tester localement
3. Appliquer en production via le dashboard Supabase
4. Déployer le nouveau code

## Dépannage

### L'application ne charge pas

1. Vérifiez les variables d'environnement
2. Vérifiez la console du navigateur (F12)
3. Vérifiez les logs Supabase

### Erreurs d'authentification admin

1. Vérifiez que l'utilisateur a le rôle `admin` dans `raw_app_meta_data`
2. Vérifiez que RLS est activé sur la table `producers`
3. Testez la connexion dans le dashboard Supabase

### Les producteurs n'apparaissent pas

1. Vérifiez que les producteurs sont actifs (`active = true`)
2. Vérifiez que `deleted_at IS NULL`
3. Vérifiez les politiques RLS

### Edge Function ne fonctionne pas

1. Vérifiez les logs dans le dashboard Supabase
2. Testez avec curl :
   ```bash
   curl -X POST "https://votre-projet.supabase.co/functions/v1/generate-itinerary" \
     -H "Authorization: Bearer VOTRE_ANON_KEY" \
     -H "Content-Type: application/json" \
     -d '{"days":[{"date":"2024-06-15","startTime":"10:00","endTime":"18:00"}],"startingPoint":{"lat":45.9636,"lng":-74.0547},"producerTypes":["microbrasserie"]}'
   ```

## Performance

### Optimisations recommandées

1. **Images** : Utiliser un CDN (Cloudflare, CloudFront)
2. **Cache** : Configurer le cache HTTP
3. **Database** : Ajouter des index sur les colonnes fréquemment recherchées
4. **Edge Functions** : Optimiser les requêtes SQL

### Limites Supabase

**Plan gratuit :**
- 500 MB de stockage
- 2 GB de bande passante
- 50 000 utilisateurs actifs mensuels
- 500 000 requêtes Edge Functions/mois

**Passage au plan Pro recommandé si :**
- Plus de 100 producteurs
- Plus de 10 000 visiteurs/mois
- Besoin de support prioritaire

## Checklist de déploiement

Avant de mettre en production :

- [ ] Variables d'environnement configurées
- [ ] Migrations appliquées
- [ ] Au moins un admin créé
- [ ] Données de test insérées
- [ ] Tests de l'interface publique
- [ ] Tests de l'interface admin
- [ ] HTTPS activé
- [ ] Redirections SPA configurées
- [ ] Monitoring activé
- [ ] Sauvegardes configurées
- [ ] Documentation à jour

## Support

Pour toute question :
1. Consultez la documentation Supabase
2. Vérifiez les logs d'erreur
3. Contactez le support technique

---

**Guide de déploiement - Version 1.0**
**Dernière mise à jour :** Décembre 2024
