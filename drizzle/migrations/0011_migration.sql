-- Retire l'ancienne surcharge de create_order (sans code promo) : seule la version à 4 arguments avec les tarifs actuels doit rester.
drop function public.create_order(text, uuid, text);