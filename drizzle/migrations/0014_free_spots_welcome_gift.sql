CREATE TABLE public.free_spots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  spot_id uuid not null references public.spots(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, spot_id)
);
GRANT SELECT ON public.free_spots TO authenticated;
GRANT ALL ON public.free_spots TO service_role;
ALTER TABLE public.free_spots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own free spots read" ON public.free_spots FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.grant_free_spots(_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _lat double precision;
  _lng double precision;
BEGIN
  SELECT lat, lng INTO _lat, _lng FROM public.profiles WHERE id = _user_id;
  DELETE FROM public.free_spots WHERE user_id = _user_id;
  IF _lat IS NOT NULL AND _lng IS NOT NULL THEN
    INSERT INTO public.free_spots (user_id, spot_id)
    SELECT _user_id, s.id FROM public.spots s
    ORDER BY (s.lat - _lat) * (s.lat - _lat) + (s.lng - _lng) * (s.lng - _lng)
    LIMIT 3;
  ELSE
    INSERT INTO public.free_spots (user_id, spot_id)
    SELECT _user_id, s.id FROM public.spots s
    ORDER BY random()
    LIMIT 3;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email) VALUES (new.id, new.email);
  INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'user');
  IF lower(new.email) = 'pub.phantomblack@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'admin');
  END IF;
  PERFORM public.grant_free_spots(new.id);
  RETURN new;
END;
$$;

DROP POLICY "Spots by access" ON public.spots;
CREATE POLICY "Spots by access" ON public.spots FOR SELECT TO authenticated
USING (
  public.can_view_spot(country, region, departement, lat, lng)
  OR EXISTS (SELECT 1 FROM public.free_spots fs WHERE fs.user_id = auth.uid() AND fs.spot_id = spots.id)
);