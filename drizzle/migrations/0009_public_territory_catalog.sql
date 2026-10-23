CREATE OR REPLACE FUNCTION public.territory_catalog()
RETURNS TABLE (id uuid, kind text, name text, code text, country text, spot_count bigint, latest_spot_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
 SELECT t.id, t.kind::text, t.name, t.code, t.country, count(s.id), max(s.created_at)
 FROM public.territories t
 LEFT JOIN public.spots s ON
 (t.kind = 'pays' AND s.country = t.name) OR
 (t.kind = 'region' AND s.region = t.name) OR
 (t.kind = 'departement' AND s.departement = t.name)
 WHERE t.active
 GROUP BY t.id, t.kind, t.name, t.code, t.country
 ORDER BY t.kind, t.name;
$$;
REVOKE ALL ON FUNCTION public.territory_catalog() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.territory_catalog() TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.territory_catalog() IS 'Public active territory catalogue: aggregate counts and latest addition only; never exposes individual paid spots or coordinates.';