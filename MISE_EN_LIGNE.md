# Mise en ligne — nouveau site Buvons les Laurentides

## 1. Récupérer la base de données (AVANT d'annuler Bolt)
La base a été créée par Bolt : elle appartient au compte de Bolt. Pour la récupérer :
1. Créer un compte gratuit sur supabase.com (idéalement avec le courriel de l'association).
2. Dans Bolt : nom du projet > All project settings > Applications > Supabase > Connect > Authorize Bolt.
3. Dans le projet Bolt : icône Base de données (en haut au centre) > onglet Advanced > Claim.
4. Terminer les étapes dans Supabase. Le projet apparaît dans « Projects ».
⚠️ Ne PAS utiliser « Connect » pour remplacer la base : risque de perte de données. Ne pas supprimer ni dupliquer le projet Bolt.
⚠️ Le « Claim » exige un forfait Bolt payant : le faire avant d'annuler l'abonnement.

## 2. Installer les événements
Supabase > SQL Editor > New query > coller le contenu de
`supabase/migrations/20261203000000_evenements_et_inscriptions.sql` > Run.

## 3. Héberger sur Cloudflare Pages
- Workers & Pages > Create > Pages > Connect to Git > dépôt `site-buvons-les-laurentides`
- Framework preset : Vite (React) · Build command : `npm run build` · Output : `dist`
- Variables d'environnement : VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_GOOGLE_MAPS_API_KEY
  (Supabase > Project Settings > API pour les deux premières)

## 4. Google Maps
Dans Google Cloud Console > Identifiants > la clé Maps : ajouter les sites autorisés
`https://*.pages.dev/*` et `https://buvonsleslaurentides.com/*`, sinon la carte ne s'affiche pas.

## 5. Supabase : adresses autorisées (connexion admin, mot de passe oublié)
Supabase > Authentication > URL Configuration : Site URL = https://buvonsleslaurentides.com,
Redirect URLs : ajouter l'adresse *.pages.dev du projet.

## 6. Bascule du domaine
Cloudflare Pages > Custom domains > ajouter buvonsleslaurentides.com (et www).
Les anciennes adresses Joomla sont redirigées par `public/_redirects`.
Rediriger buvonsleslaurentides.app vers buvonsleslaurentides.com (règle de redirection Cloudflare).
Ensuite seulement : annuler Bolt et l'hébergement Joomla chez GoDaddy.
