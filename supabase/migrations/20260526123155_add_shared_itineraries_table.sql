/*
  # Create shared itineraries table

  1. New Tables
    - `shared_itineraries`
      - `id` (uuid, primary key) - unique identifier for the shared itinerary
      - `title` (text) - auto-generated title for the itinerary
      - `itinerary_data` (jsonb) - full itinerary response data
      - `stats` (jsonb) - summary stats (totalProducers, totalDistance, totalDriveTime, totalVisitTime)
      - `created_at` (timestamptz) - creation timestamp

  2. Security
    - Enable RLS on `shared_itineraries` table
    - Add policy for anyone to read shared itineraries (public read)
    - Add policy for anonymous/authenticated users to insert itineraries

  3. Notes
    - Shared itineraries are publicly readable by design (sharing feature)
    - Insert is allowed for all users (no auth required to generate itineraries)
    - No update/delete policies (read-only once created)
*/

CREATE TABLE IF NOT EXISTS shared_itineraries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  itinerary_data jsonb NOT NULL,
  stats jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE shared_itineraries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read shared itineraries"
  ON shared_itineraries
  FOR SELECT
  TO anon, authenticated
  USING (id IS NOT NULL);

CREATE POLICY "Anyone can create shared itineraries"
  ON shared_itineraries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (id IS NOT NULL);
