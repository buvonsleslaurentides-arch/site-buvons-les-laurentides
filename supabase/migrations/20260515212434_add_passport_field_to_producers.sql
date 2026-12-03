/*
  # Add passport field to producers table

  ## Summary
  Adds a boolean field to track which producers participate in the
  "Passeport Buvons les Laurentides" program. This enables users to
  filter itineraries to include only passport-participating producers.

  ## New Column
  - `passeport_buvons` (boolean, default false) — whether the producer
    participates in the Passeport Buvons les Laurentides program.

  ## Notes
  1. Defaults to false for all existing rows.
  2. No RLS changes needed — column is on the existing `producers` table.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'producers' AND column_name = 'passeport_buvons'
  ) THEN
    ALTER TABLE producers ADD COLUMN passeport_buvons boolean NOT NULL DEFAULT false;
  END IF;
END $$;
