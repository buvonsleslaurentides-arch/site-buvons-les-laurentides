/*
  # Création de la table des producteurs des Laurentides

  1. Nouvelle table
    - `producers`
      - `id` (uuid, clé primaire)
      - `name` (text) - Nom de l'établissement
      - `address` (text) - Adresse complète
      - `latitude` (numeric) - Coordonnée GPS latitude
      - `longitude` (numeric) - Coordonnée GPS longitude
      - `google_business_id` (text) - Identifiant Google Business Profile
      - `producer_types` (text[]) - Tags: bière, cidre, vin, spiritueux, café, marché
      - `mock_opening_hours` (jsonb) - Heures d'ouverture mockées par jour
      - `description` (text) - Description de l'établissement
      - `phone` (text) - Numéro de téléphone
      - `website` (text) - Site web
      - `created_at` (timestamptz) - Date de création
      - `updated_at` (timestamptz) - Date de mise à jour

  2. Sécurité
    - Enable RLS sur la table `producers`
    - Politique de lecture publique (données accessibles à tous)
*/

CREATE TABLE IF NOT EXISTS producers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  latitude numeric(10, 8) NOT NULL,
  longitude numeric(11, 8) NOT NULL,
  google_business_id text,
  producer_types text[] NOT NULL DEFAULT '{}',
  mock_opening_hours jsonb DEFAULT '{}',
  description text,
  phone text,
  website text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE producers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Producers are viewable by everyone"
  ON producers FOR SELECT
  USING (true);

CREATE INDEX IF NOT EXISTS idx_producers_types ON producers USING GIN (producer_types);
CREATE INDEX IF NOT EXISTS idx_producers_location ON producers (latitude, longitude);
