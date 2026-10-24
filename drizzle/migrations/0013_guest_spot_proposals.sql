-- Propositions de spots par des visiteurs sans compte
CREATE TABLE public.guest_spot_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  title text NOT NULL,
  description text,
  departement text,
  region text,
  country text,
  lat double precision,
  lng double precision,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','contacted','converted','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Insertion publique uniquement (formulaire visiteur) ; lecture réservée au service/admin
GRANT INSERT ON public.guest_spot_proposals TO anon;
GRANT SELECT, UPDATE, DELETE ON public.guest_spot_proposals TO authenticated;
GRANT ALL ON public.guest_spot_proposals TO service_role;

ALTER TABLE public.guest_spot_proposals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "guest proposals insert anon"
  ON public.guest_spot_proposals FOR INSERT TO anon
  WITH CHECK (true);

CREATE POLICY "guest proposals admin read"
  ON public.guest_spot_proposals FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "guest proposals admin update"
  ON public.guest_spot_proposals FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Suppression définitive d'un compte par un admin (données applicatives + compte auth)
CREATE OR REPLACE FUNCTION public.admin_delete_user(_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  IF _user_id = auth.uid() THEN
    RAISE EXCEPTION 'cannot_delete_self';
  END IF;
  DELETE FROM public.wallet_entries WHERE user_id = _user_id;
  DELETE FROM public.spot_suggestions WHERE user_id = _user_id;
  DELETE FROM public.purchases WHERE user_id = _user_id;
  DELETE FROM public.subscriptions WHERE user_id = _user_id;
  DELETE FROM public.orders WHERE user_id = _user_id;
  DELETE FROM public.user_roles WHERE user_id = _user_id;
  DELETE FROM public.profiles WHERE id = _user_id;
  DELETE FROM auth.users WHERE id = _user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_delete_user(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_delete_user(uuid) TO authenticated;