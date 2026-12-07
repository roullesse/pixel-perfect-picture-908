-- Additive migration: preserve every existing spot and existing access policy.
ALTER TABLE public.spots
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'urbex',
  ADD COLUMN IF NOT EXISTS commune text,
  ADD COLUMN IF NOT EXISTS source_name text,
  ADD COLUMN IF NOT EXISTS source_url text,
  ADD COLUMN IF NOT EXISTS source_license text,
  ADD COLUMN IF NOT EXISTS source_attribution text,
  ADD COLUMN IF NOT EXISTS verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS public_access boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS public_access_type text,
  ADD COLUMN IF NOT EXISTS public_access_evidence text,
  ADD COLUMN IF NOT EXISTS public_verified_at timestamptz;

ALTER TABLE public.spots
  ADD CONSTRAINT spots_category_allowed
  CHECK (category IN ('urbex', 'friche', 'chateau', 'industriel', 'sanatorium', 'patrimoine', 'autre'));

ALTER TABLE public.spots
  ADD CONSTRAINT spots_public_access_type_allowed
  CHECK (public_access_type IS NULL OR public_access_type IN ('public', 'owner_permission'));

-- A spot cannot be published publicly without a documented basis and a recent verification.
ALTER TABLE public.spots
  ADD CONSTRAINT spots_public_access_requires_evidence
  CHECK (
    NOT public_access
    OR (
      public_access_type IS NOT NULL
      AND length(trim(coalesce(public_access_evidence, ''))) >= 12
      AND public_verified_at IS NOT NULL
    )
  );

CREATE INDEX IF NOT EXISTS spots_category_idx ON public.spots (category);
CREATE INDEX IF NOT EXISTS spots_region_commune_idx ON public.spots (region, commune);
CREATE INDEX IF NOT EXISTS spots_public_catalog_idx
  ON public.spots (public_verified_at DESC)
  WHERE public_access = true;

-- This RPC is the only public entry point for the free map.
-- It intentionally omits paid access tips, exact ownership evidence and any private/admin fields.
CREATE OR REPLACE FUNCTION public.public_free_spots()
RETURNS TABLE (
  id uuid,
  title text,
  description text,
  category text,
  lat double precision,
  lng double precision,
  photos text[],
  country text,
  region text,
  departement text,
  commune text,
  public_access_type text,
  public_verified_at timestamptz,
  source_name text,
  source_url text,
  source_license text,
  source_attribution text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    s.id,
    s.title,
    s.description,
    s.category,
    s.lat,
    s.lng,
    s.photos,
    s.country,
    s.region,
    s.departement,
    s.commune,
    s.public_access_type,
    s.public_verified_at,
    s.source_name,
    s.source_url,
    s.source_license,
    s.source_attribution
  FROM public.spots AS s
  WHERE s.public_access = true
    AND s.public_access_type IS NOT NULL
    AND length(trim(coalesce(s.public_access_evidence, ''))) >= 12
    AND s.public_verified_at >= now() - interval '365 days'
    AND s.status <> 'ferme'
  ORDER BY s.country, s.region NULLS LAST, s.commune NULLS LAST, s.title;
$$;

REVOKE ALL ON FUNCTION public.public_free_spots() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_free_spots() TO anon, authenticated, service_role;

COMMENT ON FUNCTION public.public_free_spots() IS
  'Curated public map only: places explicitly approved as open to visitors or owner-authorized, evidence-backed and verified within 365 days. Never returns private access tips or the evidence text.';
