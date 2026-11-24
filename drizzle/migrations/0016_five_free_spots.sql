CREATE OR REPLACE FUNCTION public.grant_free_spots(_user_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _lat double precision; _lng double precision;
BEGIN
  SELECT lat, lng INTO _lat, _lng FROM public.profiles WHERE id = _user_id;
  DELETE FROM public.free_spots WHERE user_id = _user_id;
  IF _lat IS NOT NULL AND _lng IS NOT NULL THEN
    INSERT INTO public.free_spots (user_id, spot_id)
    SELECT _user_id, s.id FROM public.spots s
    ORDER BY (s.lat - _lat) * (s.lat - _lat) + (s.lng - _lng) * (s.lng - _lng) LIMIT 5;
  ELSE
    INSERT INTO public.free_spots (user_id, spot_id)
    SELECT _user_id, s.id FROM public.spots s ORDER BY random() LIMIT 5;
  END IF;
END; $$;