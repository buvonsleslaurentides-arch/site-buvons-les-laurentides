/*
  # Fix Security Issues
  
  ## Changes Made
  
  1. **Remove Unused Indexes**
     - Drop `idx_producers_active` (unused)
     - Drop `idx_producers_deleted` (unused)
     - Drop `idx_producers_types` (unused GIN index on producer_types)
     - Drop `idx_producers_location` (unused geospatial index)
     - Drop `idx_opening_hours_cache_last_fetched` (unused)
  
  2. **Fix Multiple Permissive Policies**
     - Combine producers SELECT policies into single policy
     - Combine opening_hours_cache SELECT policies into single policy
  
  3. **Fix RLS Policy Always True**
     - Replace overly permissive "Authenticated users can update cache" (ALL with true/true)
     - Split into specific INSERT/UPDATE/DELETE policies with proper constraints
  
  4. **Fix Function Search Path**
     - Add SECURITY INVOKER and SET search_path to update_opening_hours_cache_updated_at function
  
  ## Security Improvements
  
  - Reduced attack surface by removing unused indexes
  - Eliminated policy conflicts and ambiguity
  - Restricted cache modifications to edge functions only
  - Protected functions from search_path manipulation attacks
*/

-- ============================================================================
-- 1. Remove Unused Indexes
-- ============================================================================

DROP INDEX IF EXISTS idx_producers_active;
DROP INDEX IF EXISTS idx_producers_deleted;
DROP INDEX IF EXISTS idx_producers_types;
DROP INDEX IF EXISTS idx_producers_location;
DROP INDEX IF EXISTS idx_opening_hours_cache_last_fetched;

-- ============================================================================
-- 2. Fix Multiple Permissive Policies on producers table
-- ============================================================================

-- Drop existing SELECT policies
DROP POLICY IF EXISTS "Active producers are viewable by everyone" ON producers;
DROP POLICY IF EXISTS "Admins can view all producers" ON producers;

-- Create single combined SELECT policy
-- Public users can see active, non-deleted producers
-- Admins can see all producers
CREATE POLICY "Users can view producers"
  ON producers
  FOR SELECT
  USING (
    (active = true AND deleted_at IS NULL) 
    OR 
    is_admin_or_superadmin()
  );

-- ============================================================================
-- 3. Fix Multiple Permissive Policies on opening_hours_cache table
-- ============================================================================

-- Drop existing SELECT policies
DROP POLICY IF EXISTS "Anyone can view opening hours cache" ON opening_hours_cache;

-- Drop the overly permissive ALL policy
DROP POLICY IF EXISTS "Authenticated users can update cache" ON opening_hours_cache;

-- Create single SELECT policy for public access
CREATE POLICY "Opening hours cache is publicly viewable"
  ON opening_hours_cache
  FOR SELECT
  TO public
  USING (true);

-- Create restrictive INSERT policy - only service role can insert
CREATE POLICY "Service role can insert cache entries"
  ON opening_hours_cache
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Create restrictive UPDATE policy - only service role can update
CREATE POLICY "Service role can update cache entries"
  ON opening_hours_cache
  FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Create restrictive DELETE policy - only service role can delete
CREATE POLICY "Service role can delete cache entries"
  ON opening_hours_cache
  FOR DELETE
  TO service_role
  USING (true);

-- ============================================================================
-- 4. Fix Function Search Path Mutability
-- ============================================================================

-- Drop existing function
DROP FUNCTION IF EXISTS update_opening_hours_cache_updated_at() CASCADE;

-- Recreate with SECURITY INVOKER and immutable search_path
CREATE OR REPLACE FUNCTION update_opening_hours_cache_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER set_opening_hours_cache_updated_at
  BEFORE UPDATE ON opening_hours_cache
  FOR EACH ROW
  EXECUTE FUNCTION update_opening_hours_cache_updated_at();

-- ============================================================================
-- Verification Comments
-- ============================================================================

-- All unused indexes have been removed to reduce maintenance overhead
-- RLS policies are now consolidated and more restrictive
-- Cache modifications are restricted to edge functions (service_role)
-- Function is protected against search_path manipulation
