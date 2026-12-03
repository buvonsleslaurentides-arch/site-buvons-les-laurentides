/*
  # Suggested Starting Points

  Adds a table for admin-configurable quick-pick starting points shown
  in the itinerary generator form.

  1. New Table
    - `suggested_starting_points`
      - `id` (uuid, primary key)
      - `name` (text) – display label, e.g. "Centre-ville de Saint-Jérôme"
      - `category` (text) – e.g. 'centre_ville', 'bureau_touristique', 'stationnement', 'attrait'
      - `address` (text) – human-readable address
      - `latitude` (float8) – pre-resolved coordinates
      - `longitude` (float8)
      - `active` (boolean, default true)
      - `sort_order` (int, default 0) – controls display order
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS
    - Public SELECT for active rows (needed by the public form)
    - Authenticated admin INSERT/UPDATE/DELETE
*/

CREATE TABLE IF NOT EXISTS suggested_starting_points (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'attrait',
  address text NOT NULL DEFAULT '',
  latitude float8 NOT NULL,
  longitude float8 NOT NULL,
  active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE suggested_starting_points ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read active starting points"
  ON suggested_starting_points FOR SELECT
  USING (active = true);

CREATE POLICY "Authenticated users can insert starting points"
  ON suggested_starting_points FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update starting points"
  ON suggested_starting_points FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete starting points"
  ON suggested_starting_points FOR DELETE
  TO authenticated
  USING (true);

-- Seed with a few well-known Laurentides spots
INSERT INTO suggested_starting_points (name, category, address, latitude, longitude, sort_order) VALUES
  ('Centre-ville de Saint-Jérôme', 'centre_ville', '1 Rue du Palais, Saint-Jérôme, QC', 45.7794, -74.0024, 1),
  ('Centre-ville de Mont-Tremblant', 'centre_ville', '1000 Chemin des Voyageurs, Mont-Tremblant, QC', 46.1179, -74.5975, 2),
  ('Bureau touristique de Saint-Sauveur', 'bureau_touristique', '60 Av. de l''Église, Saint-Sauveur, QC', 45.8963, -74.1697, 3),
  ('Station touristique Tremblant', 'attrait', '3005 Chemin de la Chapelle, Mont-Tremblant, QC', 46.2123, -74.5862, 4),
  ('Centre-ville de Sainte-Agathe-des-Monts', 'centre_ville', '50 Rue Saint-Vincent, Sainte-Agathe-des-Monts, QC', 46.0484, -74.2836, 5);
