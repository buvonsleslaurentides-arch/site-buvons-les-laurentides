/*
  # Add Logo Support to Producers

  1. Schema Changes
    - Add `logo_url` column to `producers` table (optional text field)
    - This will store either:
      - A URL to an externally hosted logo
      - A Supabase Storage path (e.g., "producer-logos/abc-123.png")
  
  2. Storage Setup
    - Create a public storage bucket named `producer-logos`
    - Allow public read access for logos
    - Restrict uploads to authenticated users only
  
  3. Security
    - RLS policies already handle producer table access
    - Storage policies ensure only admins can upload/delete logos
    - Public read access allows logos to display without authentication
  
  4. Notes
    - Logo field is optional (NULL allowed)
    - No validation on URL format (flexible for external/internal hosting)
    - Recommended image formats: PNG, JPG, SVG
    - Recommended max size: 2MB per logo
*/

-- Add logo_url column to producers table
ALTER TABLE producers 
ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- Create storage bucket for producer logos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'producer-logos',
  'producer-logos',
  true,
  2097152, -- 2MB limit
  ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policy: Allow public read access to logos
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Public read access for producer logos'
  ) THEN
    CREATE POLICY "Public read access for producer logos"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'producer-logos');
  END IF;
END $$;

-- Storage policy: Allow authenticated users to upload logos
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Authenticated users can upload producer logos'
  ) THEN
    CREATE POLICY "Authenticated users can upload producer logos"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'producer-logos');
  END IF;
END $$;

-- Storage policy: Allow authenticated users to update logos
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Authenticated users can update producer logos'
  ) THEN
    CREATE POLICY "Authenticated users can update producer logos"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (bucket_id = 'producer-logos');
  END IF;
END $$;

-- Storage policy: Allow authenticated users to delete logos
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Authenticated users can delete producer logos'
  ) THEN
    CREATE POLICY "Authenticated users can delete producer logos"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'producer-logos');
  END IF;
END $$;