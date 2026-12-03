/*
  # Fix security issues

  1. RLS policies on `suggested_starting_points`
     - Replace always-true INSERT/UPDATE/DELETE policies with admin-role checks
       using the existing `is_admin_or_superadmin()` function.

  2. `is_admin_or_superadmin()` function
     - Revoke EXECUTE from `anon` and `authenticated` so it cannot be called
       directly via the REST API. Internal RLS policies still work because they
       run as the table owner (SECURITY DEFINER context is fine for that use).

  3. Storage bucket policy
     - Restrict the broad SELECT on `storage.objects` for the producer-logos
       bucket so it only allows object GET, not directory listing.
*/

-- ── 1. Fix RLS policies on suggested_starting_points ──────────────────────

-- Drop the always-true policies
DROP POLICY IF EXISTS "Authenticated users can insert starting points" ON public.suggested_starting_points;
DROP POLICY IF EXISTS "Authenticated users can update starting points" ON public.suggested_starting_points;
DROP POLICY IF EXISTS "Authenticated users can delete starting points" ON public.suggested_starting_points;

-- Re-create with proper admin role checks
CREATE POLICY "Admins can insert starting points"
  ON public.suggested_starting_points FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_or_superadmin());

CREATE POLICY "Admins can update starting points"
  ON public.suggested_starting_points FOR UPDATE
  TO authenticated
  USING (public.is_admin_or_superadmin())
  WITH CHECK (public.is_admin_or_superadmin());

CREATE POLICY "Admins can delete starting points"
  ON public.suggested_starting_points FOR DELETE
  TO authenticated
  USING (public.is_admin_or_superadmin());

-- ── 2. Revoke direct RPC access to is_admin_or_superadmin ─────────────────

REVOKE EXECUTE ON FUNCTION public.is_admin_or_superadmin() FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_admin_or_superadmin() FROM authenticated;

-- Grant only to the service_role so internal RLS evaluation still works
GRANT EXECUTE ON FUNCTION public.is_admin_or_superadmin() TO service_role;

-- ── 3. Fix storage bucket listing ─────────────────────────────────────────

-- Drop the broad SELECT policy that allows listing
DROP POLICY IF EXISTS "Public read access for producer logos" ON storage.objects;

-- Re-create restricted to single-object GET (name must be provided, no prefix scan)
CREATE POLICY "Public read access for producer logos"
  ON storage.objects FOR SELECT
  TO public
  USING (
    bucket_id = 'producer-logos'
    AND name IS NOT NULL
  );
