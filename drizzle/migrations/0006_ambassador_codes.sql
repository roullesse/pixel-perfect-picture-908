create table public.ambassador_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  ambassador_name text,
  ambassador_email text,
  discount_type text not null default 'percent' check (discount_type in ('percent','fixed')),
  discount_value numeric(10,2) not null check (discount_value > 0),
  commission_pct numeric(5,2) not null default 20 check (commission_pct between 0 and 100),
  max_uses int check (max_uses is null or max_uses > 0),
  expires_at timestamptz,
  active boolean not null default true,
  clicks int not null default 0,
  created_at timestamptz not null default now(),
  check (discount_type = 'fixed' or discount_value <= 100)
);
create unique index ambassador_codes_code_upper on public.ambassador_codes (upper(code));
grant select, insert, update, delete on public.ambassador_codes to authenticated;
grant all on public.ambassador_codes to service_role;
alter table public.ambassador_codes enable row level security;
create policy "Admin manages ambassador codes" on public.ambassador_codes for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

alter table public.orders
  add column ambassador_code_id uuid references public.ambassador_codes(id) on delete set null,
  add column ambassador_name text,
  add column ambassador_email text,
  add column base_amount numeric,
  add column commission numeric not null default 0,
  add column commission_paid_at timestamptz;
update public.orders set base_amount = amount + discount where base_amount is null;

comment on table public.coupons is 'DEPRECATED: replaced by ambassador_codes';
comment on column public.orders.coupon_id is 'DEPRECATED: replaced by ambassador_code_id';
comment on function public.coupon_discount(text) is 'DEPRECATED: replaced by promo_lookup';
comment on function public.coupon_click(text) is 'DEPRECATED: replaced by promo_click';
comment on function public.coupon_stats() is 'DEPRECATED: replaced by promo_stats';

-- Pure pricing rule: discount, final price and ambassador commission.
create or replace function public.promo_apply(_amount numeric, _type text, _value numeric, _commission_pct numeric)
returns table(discount numeric, final_amount numeric, commission numeric)
language sql immutable set search_path = public as $$
  with d as (
    select least(_amount, case when _type = 'percent' then round(_amount * _value / 100.0, 2) else round(_value, 2) end) as disc
  )
  select d.disc, _amount - d.disc, round((_amount - d.disc) * _commission_pct / 100.0, 2) from d
$$;
grant execute on function public.promo_apply(numeric, text, numeric, numeric) to anon, authenticated;

create or replace function public.promo_valid_id(_code text)
returns uuid language sql stable security definer set search_path = public as $$
  select c.id from ambassador_codes c
  where upper(c.code) = upper(trim(_code)) and c.active
    and (c.expires_at is null or c.expires_at > now())
    and (c.max_uses is null or (select count(*) from orders o where o.ambassador_code_id = c.id and o.status <> 'rejected') < c.max_uses)
$$;
revoke execute on function public.promo_valid_id(text) from public, anon, authenticated;

create or replace function public.promo_lookup(_code text)
returns table(code text, discount_type text, discount_value numeric)
language sql stable security definer set search_path = public as $$
  select c.code, c.discount_type, c.discount_value from ambassador_codes c where c.id = public.promo_valid_id(_code)
$$;
grant execute on function public.promo_lookup(text) to anon, authenticated;

create or replace function public.promo_click(_code text)
returns void language sql security definer set search_path = public as $$
  update ambassador_codes set clicks = clicks + 1 where upper(code) = upper(trim(_code)) and active
$$;
grant execute on function public.promo_click(text) to anon, authenticated;

create or replace function public.create_order(_kind text, _territory_id uuid, _method text, _promo text)
returns uuid language plpgsql security definer set search_path = public as $$
declare _amount numeric; _tk territory_kind; _pc text; _id uuid; _cid uuid; _c ambassador_codes; _r record;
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

  if coalesce(trim(_promo),'') <> '' then
    _cid := public.promo_valid_id(_promo);
    if _cid is null then raise exception 'Code promo invalide ou expiré'; end if;
    select * into _c from ambassador_codes where id = _cid;
    select * into _r from public.promo_apply(_amount, _c.discount_type, _c.discount_value, _c.commission_pct);
    insert into orders (user_id, kind, territory_id, postal_code, base_amount, amount, discount, method,
        promo_code, ambassador_code_id, ambassador_name, ambassador_email, commission)
      values (auth.uid(), _kind, case when _kind='territory' then _territory_id end, _pc, _amount, _r.final_amount, _r.discount, _method,
        _c.code, _c.id, _c.ambassador_name, lower(_c.ambassador_email), _r.commission)
      returning id into _id;
  else
    insert into orders (user_id, kind, territory_id, postal_code, base_amount, amount, method)
      values (auth.uid(), _kind, case when _kind='territory' then _territory_id end, _pc, _amount, _amount, _method)
      returning id into _id;
  end if;
  return _id;
end; $$;

-- Buyers may only change the payment reference on their own orders; prices and tracking are locked.
create or replace function public.orders_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.has_role(auth.uid(),'admin') then return new; end if;
  if (to_jsonb(new) - 'reference') <> (to_jsonb(old) - 'reference') then
    raise exception 'Modification non autorisée';
  end if;
  return new;
end; $$;
create trigger orders_guard before update on public.orders for each row execute function public.orders_guard();

create or replace function public.promo_stats()
returns table(id uuid, code text, ambassador_name text, ambassador_email text, discount_type text, discount_value numeric,
  commission_pct numeric, max_uses int, expires_at timestamptz, active boolean, clicks int,
  uses bigint, sales_paid bigint, sales_pending bigint, buyers bigint, revenue numeric, discounts numeric,
  commission_due numeric, commission_paid numeric, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Interdit'; end if;
  return query
  select c.id, c.code, c.ambassador_name, c.ambassador_email, c.discount_type, c.discount_value, c.commission_pct,
    c.max_uses, c.expires_at, c.active, c.clicks,
    count(o.id) filter (where o.status <> 'rejected'),
    count(o.id) filter (where o.status = 'paid'),
    count(o.id) filter (where o.status = 'pending'),
    count(distinct o.user_id) filter (where o.status = 'paid'),
    coalesce(sum(o.amount) filter (where o.status = 'paid'), 0),
    coalesce(sum(o.discount) filter (where o.status = 'paid'), 0),
    coalesce(sum(o.commission) filter (where o.status = 'paid' and o.commission_paid_at is null), 0),
    coalesce(sum(o.commission) filter (where o.status = 'paid' and o.commission_paid_at is not null), 0),
    c.created_at
  from ambassador_codes c left join orders o on o.ambassador_code_id = c.id
  group by c.id order by c.created_at desc;
end; $$;
grant execute on function public.promo_stats() to authenticated;

create or replace function public.promo_sales()
returns table(id uuid, created_at timestamptz, buyer_email text, kind text, territory text, promo_code text,
  ambassador_key text, ambassador_name text, ambassador_email text, base_amount numeric, discount numeric, amount numeric,
  commission numeric, status text, method text, commission_paid_at timestamptz, ambassador_code_id uuid)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Interdit'; end if;
  return query
  select o.id, o.created_at, p.email, o.kind, t.name, o.promo_code,
    coalesce(lower(o.ambassador_email), 'code:' || upper(o.promo_code)), o.ambassador_name, o.ambassador_email,
    coalesce(o.base_amount, o.amount + o.discount), o.discount, o.amount, o.commission, o.status, o.method,
    o.commission_paid_at, o.ambassador_code_id
  from orders o
  left join profiles p on p.id = o.user_id
  left join territories t on t.id = o.territory_id
  where o.ambassador_code_id is not null or o.ambassador_email is not null
  order by o.created_at desc;
end; $$;
grant execute on function public.promo_sales() to authenticated;

create or replace function public.mark_commission_paid(_ambassador_key text)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Interdit'; end if;
  update orders set commission_paid_at = now()
  where status = 'paid' and commission_paid_at is null and commission > 0
    and (ambassador_code_id is not null or ambassador_email is not null)
    and coalesce(lower(ambassador_email), 'code:' || upper(promo_code)) = _ambassador_key;
  get diagnostics n = row_count;
  return n;
end; $$;
grant execute on function public.mark_commission_paid(text) to authenticated;