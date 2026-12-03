/*
  # Fix opening_hours_cache schema

  1. Modified Tables
    - `opening_hours_cache`
      - Add `is_open_now` (boolean, nullable) - real-time open status from Google API
      - Rename-safe: keep existing columns, just add missing one

  2. Notes
    - ProducerDetail.tsx expects `is_open_now` column
    - The suggest-itinerary and generate-itinerary functions will now persist this value
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'opening_hours_cache' AND column_name = 'is_open_now'
  ) THEN
    ALTER TABLE opening_hours_cache ADD COLUMN is_open_now boolean DEFAULT NULL;
  END IF;
END $$;
