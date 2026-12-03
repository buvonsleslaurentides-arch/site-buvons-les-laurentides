-- Les demandes peuvent aussi venir du formulaire de contact (appliquée le 3 décembre 2026)
ALTER TABLE public.demandes DROP CONSTRAINT IF EXISTS demandes_type_check;
ALTER TABLE public.demandes ADD CONSTRAINT demandes_type_check CHECK (type IN ('buvette', 'contact'));
