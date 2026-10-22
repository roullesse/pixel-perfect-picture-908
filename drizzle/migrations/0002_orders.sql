create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  kind text not null,
  territory_id uuid references public.territories(id),
  postal_code text,
  amount numeric(10,2) not null,
  method text not null,
  status text not null default 'pending',
  reference text,
  created_at timestamptz not null default now(),
  validated_at timestamptz
);
grant select, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;

create policy "Own orders read" on public.orders for select to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));
create policy "Own pending reference" on public.orders for update to authenticated
  using (auth.uid() = user_id and status = 'pending') with check (auth.uid() = user_id and status = 'pending');
create policy "Admin manages orders" on public.orders for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create or replace function public.create_order(_kind text, _territory_id uuid, _method text)
returns uuid language plpgsql security definer set search_path = public as $$
declare _amount numeric; _tk territory_kind; _pc text; _id uuid;
begin
  if auth.uid() is null then raise exception 'Non connecté'; end if;
  if _method not in ('paypal','sol','stripe') then raise exception 'Moyen de paiement invalide'; end if;
  if _kind = 'subscription' then
    select postal_code into _pc from profiles where id = auth.uid() and lat is not null;
    if _pc is null then raise exception 'Enregistrez d''abord votre code postal dans votre espace'; end if;
    _amount := 5.50;
  elsif _kind = 'territory' then
    select kind into _tk from territories where id = _territory_id and active;
    if _tk is null then raise exception 'Territoire indisponible'; end if;
    _amount := case _tk when 'region' then 15 when 'departement' then 25 else 35 end;
  else raise exception 'Produit invalide'; end if;
  insert into orders (user_id, kind, territory_id, postal_code, amount, method)
    values (auth.uid(), _kind, case when _kind='territory' then _territory_id end, _pc, _amount, _method)
    returning id into _id;
  return _id;
end; $$;

create or replace function public.approve_order(_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare o orders; p profiles; cur timestamptz;
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Interdit'; end if;
  select * into o from orders where id = _order_id for update;
  if o.id is null or o.status <> 'pending' then raise exception 'Commande non en attente'; end if;
  if o.kind = 'territory' then
    insert into purchases (user_id, territory_id, amount, method) values (o.user_id, o.territory_id, o.amount, o.method);
  else
    select * into p from profiles where id = o.user_id;
    select max(active_until) into cur from subscriptions where user_id = o.user_id;
    insert into subscriptions (user_id, postal_code, lat, lng, active_until, method)
      values (o.user_id, p.postal_code, p.lat, p.lng, greatest(coalesce(cur, now()), now()) + interval '1 month', o.method);
  end if;
  update orders set status = 'paid', validated_at = now() where id = _order_id;
end; $$;

grant execute on function public.create_order(text, uuid, text) to authenticated;
grant execute on function public.approve_order(uuid) to authenticated;