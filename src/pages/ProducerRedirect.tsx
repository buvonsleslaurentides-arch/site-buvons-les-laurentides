import { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export function ProducerRedirect() {
  const { id } = useParams<{ id: string }>();
  const [slug, setSlug] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('producers')
      .select('slug')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.slug) {
          setSlug(data.slug);
        } else {
          setNotFound(true);
        }
      });
  }, [id]);

  if (notFound) return <Navigate to="/" replace />;
  if (slug) return <Navigate to={`/producteurs/${slug}`} replace />;
  return null;
}
