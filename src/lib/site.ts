/** Coordonnées et liens du site — un seul endroit à modifier. */
export const SITE = {
  nom: 'Buvons les Laurentides',
  slogan: 'Trinquons à notre région',
  courriel: 'gestion@buvonsleslaurentides.com',
  telephone: '819 323-7333',
  adresse: '195, rue Brissette',
  ville: 'Sainte-Agathe-des-Monts (Québec) J8C 3S4',
  facebook: 'https://www.facebook.com/buvonsleslaurentides',
  instagram: 'https://www.instagram.com/buvonsleslaurentides',
  hashtag: '#BuvonsLesLaurentides',
};

export const NAV_LINKS = [
  { to: '/producteurs', label: 'Découvrir' },
  { to: '/passeport', label: 'Passeport' },
  { to: '/evenements', label: 'Événements' },
  { to: '/buvette-mobile', label: 'Buvette mobile' },
  { to: '/association', label: "L'association" },
];

/** Liens du pied de page (le menu + planificateur + contact). */
export const FOOTER_LINKS = [
  { to: '/', label: 'Accueil' },
  { to: '/planifier', label: 'Planifier ma tournée' },
  ...NAV_LINKS,
  { to: '/contact', label: 'Contact' },
];
