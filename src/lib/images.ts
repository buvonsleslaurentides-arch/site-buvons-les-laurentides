import { SUPABASE_URL } from './supabase';

/** Photos du site hébergées dans Supabase (dossier event-images/site/). */
const BASE = `${SUPABASE_URL}/storage/v1/object/public/event-images/site/`;

export const IMAGES = {
  passeportRecto: `${BASE}passeport-recto.jpg`,
  passeportVerso: `${BASE}passeport-verso.jpg`,
  buvetteRoulotte: `${BASE}buvette-roulotte.jpg`,
  buvetteService: `${BASE}buvette-service.png`,
  buvetteFenetre: `${BASE}buvette-fenetre.png`,
  kiosqueInterieur: `${BASE}kiosque-interieur.png`,
};
