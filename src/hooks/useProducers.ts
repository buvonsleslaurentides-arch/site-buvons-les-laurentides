import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Producer } from '../types';

/** Producteurs membres actifs (optionnellement : seulement ceux du Passeport). */
export function useProducers(onlyPassport = false) {
  const [producers, setProducers] = useState<Producer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = supabase
      .from('producers')
      .select('*')
      .eq('active', true)
      .is('deleted_at', null)
      .order('name');
    if (onlyPassport) q = q.eq('passeport_buvons', true);
    q.then(({ data }) => {
      setProducers((data as Producer[]) || []);
      setLoading(false);
    });
  }, [onlyPassport]);

  return { producers, loading };
}
