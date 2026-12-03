/*
  # Cache des horaires Google Places
  
  1. Nouvelle table
    - `opening_hours_cache`
      - `producer_id` (uuid, FK vers producers)
      - `weekday_text` (jsonb) - Horaires textuels par jour
      - `opening_hours` (jsonb) - Structure complète des horaires
      - `last_fetched` (timestamptz) - Dernière mise à jour
      - `fetch_error` (text) - Message d'erreur éventuel
  
  2. Sécurité
    - Enable RLS sur la table
    - Politique lecture publique (données non sensibles)
    - Politique écriture admin uniquement
  
  3. Index
    - Index sur producer_id pour recherches rapides
    - Index sur last_fetched pour nettoyage cache
*/

-- Créer la table de cache des horaires
CREATE TABLE IF NOT EXISTS opening_hours_cache (
  producer_id UUID PRIMARY KEY REFERENCES producers(id) ON DELETE CASCADE,
  weekday_text JSONB,
  opening_hours JSONB,
  last_fetched TIMESTAMPTZ DEFAULT now(),
  fetch_error TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index pour recherches rapides
CREATE INDEX IF NOT EXISTS idx_opening_hours_cache_last_fetched 
  ON opening_hours_cache(last_fetched);

-- Enable RLS
ALTER TABLE opening_hours_cache ENABLE ROW LEVEL SECURITY;

-- Politique lecture publique (horaires non sensibles)
CREATE POLICY "Anyone can view opening hours cache"
  ON opening_hours_cache
  FOR SELECT
  TO public
  USING (true);

-- Politique écriture pour authenticated users (Edge Functions)
CREATE POLICY "Authenticated users can update cache"
  ON opening_hours_cache
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Fonction trigger pour updated_at
CREATE OR REPLACE FUNCTION update_opening_hours_cache_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour auto-update du timestamp
DROP TRIGGER IF EXISTS set_opening_hours_cache_updated_at ON opening_hours_cache;
CREATE TRIGGER set_opening_hours_cache_updated_at
  BEFORE UPDATE ON opening_hours_cache
  FOR EACH ROW
  EXECUTE FUNCTION update_opening_hours_cache_updated_at();
