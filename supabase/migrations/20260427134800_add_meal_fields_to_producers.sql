/*
  # Add meal service fields to producers table

  ## Summary
  Adds support for producers who offer on-site meals as part of their visitor experience.
  This enables the itinerary engine to include a meal stop when users request one.

  ## New Columns on `producers`
  - `repas_sur_place` (boolean, default false) — whether the producer offers on-site meals
  - `type_repas` (text, nullable) — meal type offered: 'dejeuner', 'diner', or 'les_deux'
  - `jours_service` (text, nullable) — free-text or structured days when meals are served
  - `commentaire_repas` (text, nullable) — additional info about the meal service (e.g., reservation required, seasonal)

  ## Notes
  1. All new columns are nullable except `repas_sur_place` which defaults to false for all existing rows.
  2. No RLS changes needed — these columns are on the existing `producers` table which already has RLS policies.
  3. The `type_repas` field is intentionally a free-form text (not an enum) to allow future extension (e.g., brunch, petits-déjeuners).
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'producers' AND column_name = 'repas_sur_place'
  ) THEN
    ALTER TABLE producers ADD COLUMN repas_sur_place boolean NOT NULL DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'producers' AND column_name = 'type_repas'
  ) THEN
    ALTER TABLE producers ADD COLUMN type_repas text DEFAULT NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'producers' AND column_name = 'jours_service'
  ) THEN
    ALTER TABLE producers ADD COLUMN jours_service text DEFAULT NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'producers' AND column_name = 'commentaire_repas'
  ) THEN
    ALTER TABLE producers ADD COLUMN commentaire_repas text DEFAULT NULL;
  END IF;
END $$;
