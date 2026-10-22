alter table public.orders add column access_granted_at timestamptz;
alter table public.purchases add column order_id uuid references public.orders(id) on delete set null;
create unique index purchases_order_id_unique on public.purchases(order_id) where order_id is not null;

create or replace function public.orders_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.has_role(auth.uid(),'admin') then return new; end if;
  if (to_jsonb(new) - 'reference') <> (to_jsonb(old) - 'reference') then
    raise exception 'Modification non autorisée';
  end if;
  if auth.uid() = old.user_id and old.status = 'pending'
    and old.method = 'paypal' and old.kind = 'territory'
    and old.access_granted_at is null and coalesce(trim(new.reference), '') <> '' then
    insert into public.purchases(user_id, territory_id, amount, method, order_id)
      values(old.user_id, old.territory_id, old.amount, old.method, old.id);
    new.access_granted_at := now();
  end if;
  return new;
end; $$;

create or replace function public.approve_order(_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare o public.orders; p public.profiles; cur timestamptz;
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Interdit'; end if;
  select * into o from public.orders where id = _order_id for update;
  if o.id is null or o.status <> 'pending' then raise exception 'Commande non en attente'; end if;
  if o.kind = 'territory' then
    if o.access_granted_at is null then
      insert into public.purchases (user_id, territory_id, amount, method, order_id)
        values (o.user_id, o.territory_id, o.amount, o.method, o.id);
    end if;
  else
    select * into p from public.profiles where id = o.user_id;
    select max(active_until) into cur from public.subscriptions where user_id = o.user_id;
    insert into public.subscriptions (user_id, postal_code, lat, lng, active_until, method)
      values (o.user_id, p.postal_code, p.lat, p.lng, greatest(coalesce(cur, now()), now()) + interval '1 month', o.method);
  end if;
  update public.orders set status = 'paid', validated_at = now(), access_granted_at = coalesce(access_granted_at, now()) where id = _order_id;
end; $$;
revoke execute on function public.approve_order(uuid) from public, anon;
grant execute on function public.approve_order(uuid) to authenticated;
comment on column public.orders.access_granted_at is 'Access issuance timestamp, not proof of payment. Persists after admin revocation to prevent buyer regrant.';
comment on column public.purchases.order_id is 'Order that issued this access; admin can delete access independently of payment verification.';