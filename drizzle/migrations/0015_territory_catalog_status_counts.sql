DROP FUNCTION public.territory_catalog();
CREATE FUNCTION public.territory_catalog()
 RETURNS TABLE(id uuid, kind text, name text, code text, country text, spot_count bigint, latest_spot_at timestamptz, verified_count bigint, to_check_count bigint, closed_count bigint)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
 SELECT t.id, t.kind::text, t.name, t.code, t.country, count(s.id), max(s.created_at),
   count(s.id) FILTER (WHERE s.status = 'verifie'),
   count(s.id) FILTER (WHERE s.status = 'a_verifier'),
   count(s.id) FILTER (WHERE s.status = 'ferme')
 FROM public.territories t
 LEFT JOIN public.spots s ON
 (t.kind = 'pays' AND s.country = t.name) OR
 (t.kind = 'region' AND s.region = t.name) OR
 (t.kind = 'departement' AND s.departement = t.name)
 WHERE t.active
 GROUP BY t.id, t.kind, t.name, t.code, t.country
 ORDER BY t.kind, t.name;
$$;
GRANT EXECUTE ON FUNCTION public.territory_catalog() TO anon, authenticated, service_role;