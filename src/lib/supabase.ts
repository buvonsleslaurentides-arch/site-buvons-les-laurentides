import { createClient } from '@supabase/supabase-js';

/** Nettoie une valeur collée dans Cloudflare (espaces, guillemets ou « = » en trop). */
function clean(v: string | undefined): string {
  return (v || '').trim().replace(/^=+/, '').replace(/^["']|["']$/g, '').trim();
}

const supabaseUrl = clean(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = clean(import.meta.env.VITE_SUPABASE_ANON_KEY);

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Les variables d\'environnement Supabase ne sont pas configurées');
}

export const SUPABASE_URL = supabaseUrl;
export const SUPABASE_ANON_KEY = supabaseAnonKey;
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
