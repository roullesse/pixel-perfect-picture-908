create or replace function public.gift_subscription(_user_id uuid, _months int)
returns void language plpgsql security definer set search_path = public as $$
declare p profiles; cur timestamptz;
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Interdit'; end if;
  select * into p from profiles where id = _user_id;
  if p.postal_code is null or p.lat is null then raise exception 'Ce membre n''a pas encore enregistré de code postal'; end if;
  select max(active_until) into cur from subscriptions where user_id = _user_id;
  insert into subscriptions (user_id, postal_code, lat, lng, active_until, method)
    values (_user_id, p.postal_code, p.lat, p.lng, greatest(coalesce(cur, now()), now()) + make_interval(months => greatest(_months,1)), 'offert');
end; $$;
grant execute on function public.gift_subscription(uuid, int) to authenticated;