CREATE TABLE public.spot_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  description text,
  difficulty integer NOT NULL DEFAULT 1 CHECK (difficulty BETWEEN 1 AND 5),
  access_tips text,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  photo_path text,
  country text NOT NULL DEFAULT 'France',
  region text,
  departement text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  spot_id uuid REFERENCES public.spots(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.spot_suggestions TO authenticated;
GRANT ALL ON public.spot_suggestions TO service_role;
ALTER TABLE public.spot_suggestions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own suggestions read" ON public.spot_suggestions FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Own suggestions insert" ON public.spot_suggestions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND status = 'pending' AND spot_id IS NULL AND reviewed_at IS NULL);

CREATE TABLE public.wallet_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount numeric NOT NULL,
  reason text NOT NULL,
  suggestion_id uuid UNIQUE REFERENCES public.spot_suggestions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.wallet_entries TO authenticated;
GRANT ALL ON public.wallet_entries TO service_role;
ALTER TABLE public.wallet_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own wallet read" ON public.wallet_entries FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.review_spot_suggestion(_id uuid, _approve boolean, _photo_url text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.spot_suggestions; new_spot uuid;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO s FROM public.spot_suggestions WHERE id = _id FOR UPDATE;
  IF NOT FOUND OR s.status <> 'pending' THEN RAISE EXCEPTION 'Proposition déjà traitée'; END IF;
  IF _approve THEN
    INSERT INTO public.spots(title, description, difficulty, access_tips, lat, lng, photos, country, region, departement, status)
    VALUES (s.title, s.description, s.difficulty, s.access_tips, s.lat, s.lng,
      CASE WHEN _photo_url IS NULL THEN '{}'::text[] ELSE ARRAY[_photo_url] END,
      s.country, s.region, s.departement, 'a_verifier') RETURNING id INTO new_spot;
    INSERT INTO public.wallet_entries(user_id, amount, reason, suggestion_id)
    VALUES (s.user_id, 0.50, 'Spot validé : ' || s.title, s.id);
    UPDATE public.spot_suggestions SET status='approved', spot_id=new_spot, reviewed_at=now() WHERE id=_id;
  ELSE
    UPDATE public.spot_suggestions SET status='rejected', reviewed_at=now() WHERE id=_id;
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.review_spot_suggestion(uuid, boolean, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.review_spot_suggestion(uuid, boolean, text) TO authenticated;

CREATE POLICY "Members upload own spot photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'spot-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Spot photos read own or admin" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'spot-photos' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(),'admin')));