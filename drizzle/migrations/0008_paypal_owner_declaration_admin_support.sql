create or replace function public.orders_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(),'admin') and (to_jsonb(new) - 'reference') <> (to_jsonb(old) - 'reference') then
    raise exception 'Modification non autorisée';
  end if;
  if auth.uid() = old.user_id and old.status = 'pending'
    and old.method = 'paypal' and old.kind = 'territory'
    and old.access_granted_at is null and coalesce(trim(new.reference), '') <> ''
    and (to_jsonb(new) - 'reference') = (to_jsonb(old) - 'reference') then
    insert into public.purchases(user_id, territory_id, amount, method, order_id)
      values(old.user_id, old.territory_id, old.amount, old.method, old.id);
    new.access_granted_at := now();
  end if;
  return new;
end; $$;