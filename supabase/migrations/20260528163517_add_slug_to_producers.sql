/*
  # Add slug column to producers

  1. Modified Tables
    - `producers`
      - `slug` (text, unique) - URL-friendly identifier generated from the producer name

  2. Notes
    - Slug is used for public-facing URLs: /producteurs/{slug}
    - Must be unique across all producers
    - Generated from producer name: lowercase, no accents, spaces replaced by hyphens, no special characters
    - A function is provided to auto-generate slugs
*/

-- Add slug column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'producers' AND column_name = 'slug'
  ) THEN
    ALTER TABLE producers ADD COLUMN slug text;
  END IF;
END $$;

-- Create a function to generate a slug from text
CREATE OR REPLACE FUNCTION generate_slug(input_text text)
RETURNS text AS $$
DECLARE
  result text;
BEGIN
  result := lower(input_text);
  -- Remove accents via unaccent extension or manual replacement
  result := translate(result,
    'àáâãäåèéêëìíîïòóôõöùúûüýÿñçœæ',
    'aaaaaaeeeeiiiioooooouuuuyyncoa');
  -- Replace apostrophes and special chars with hyphens
  result := regexp_replace(result, '[''`''´]', '-', 'g');
  -- Replace any non-alphanumeric character (except hyphens) with a hyphen
  result := regexp_replace(result, '[^a-z0-9-]', '-', 'g');
  -- Collapse multiple consecutive hyphens into one
  result := regexp_replace(result, '-+', '-', 'g');
  -- Remove leading/trailing hyphens
  result := trim(both '-' from result);
  RETURN result;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Generate slugs for existing producers that don't have one
DO $$
DECLARE
  rec RECORD;
  base_slug text;
  final_slug text;
  counter integer;
BEGIN
  FOR rec IN SELECT id, name FROM producers WHERE slug IS NULL OR slug = '' ORDER BY created_at ASC
  LOOP
    base_slug := generate_slug(rec.name);
    final_slug := base_slug;
    counter := 1;

    -- Ensure uniqueness
    WHILE EXISTS (SELECT 1 FROM producers WHERE slug = final_slug AND id != rec.id) LOOP
      counter := counter + 1;
      final_slug := base_slug || '-' || counter;
    END LOOP;

    UPDATE producers SET slug = final_slug WHERE id = rec.id;
  END LOOP;
END $$;

-- Add unique constraint after populating
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'producers_slug_key'
  ) THEN
    ALTER TABLE producers ADD CONSTRAINT producers_slug_key UNIQUE (slug);
  END IF;
END $$;
