create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  partner text,
  percent_off int not null check (percent_off between 1 and 100),
  max_uses int check (max_uses is null or max_uses > 0),
  expires_at timestamptz,
  active boolean not null default true,
  clicks int not null default 0,
  created_at timestamptz not null default now()
);
create unique index coupons_code_upper on public.coupons (upper(code));
grant select, insert, update, delete on public.coupons to authenticated;
grant all on public.coupons to service_role;
alter table public.coupons enable row level security;
create policy "Admin manages coupons" on public.coupons for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

alter table public.orders add column coupon_id uuid references public.coupons(id) on delete set null;

comment on table public.promo_codes is 'DEPRECATED: replaced by coupons';
comment on column public.orders.promo_code is 'DEPRECATED: replaced by coupon_id';
comment on function public.check_promo(text) is 'DEPRECATED: replaced by coupon_discount';

create or replace function public.coupon_discount(_code text)
returns int language sql stable security definer set search_path = public as $$
  select c.percent_off from coupons c
  where upper(c.code) = upper(trim(_code)) and c.active
    and (c.expires_at is null or c.expires_at > now())
    and (c.max_uses is null or (select count(*) from orders o where o.coupon_id = c.id and o.status <> 'rejected') < c.max_uses)
$$;
grant execute on function public.coupon_discount(text) to anon, authenticated;

create or replace function public.coupon_click(_code text)
returns void language sql security definer set search_path = public as $$
  update coupons set clicks = clicks + 1 where upper(code) = upper(trim(_code)) and active
$$;
grant execute on function public.coupon_click(text) to anon, authenticated;

create or replace function public.create_order(_kind text, _territory_id uuid, _method text, _promo text)
returns uuid language plpgsql security definer set search_path = public as $$
declare _id uuid; _pct int; _amt numeric; _c coupons; _d numeric;
begin
  _id := public.create_order(_kind, _territory_id, _method);
  if coalesce(trim(_promo),'') <> '' then
    _pct := public.coupon_discount(_promo);
    if _pct is null then raise exception 'Code promo invalide ou expiré'; end if;
    select * into _c from coupons where upper(code) = upper(trim(_promo));
    select amount into _amt from orders where id = _id;
    _d := round(_amt * _pct / 100.0, 2);
    update orders set coupon_id = _c.id, promo_code = _c.code, discount = _d, amount = greatest(_amt - _d, 0) where id = _id;
  end if;
  return _id;
end; $$;

create or replace function public.coupon_stats()
returns table(id uuid, code text, partner text, percent_off int, max_uses int, expires_at timestamptz, active boolean, clicks int,
  orders_total bigint, orders_paid bigint, orders_pending bigint, revenue numeric, discount numeric, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(),'admin') then raise exception 'Interdit'; end if;
  return query
  select c.id, c.code, c.partner, c.percent_off, c.max_uses, c.expires_at, c.active, c.clicks,
    count(o.id) filter (where o.status <> 'rejected'),
    count(o.id) filter (where o.status = 'paid'),
    count(o.id) filter (where o.status = 'pending'),
    coalesce(sum(o.amount) filter (where o.status = 'paid'), 0),
    coalesce(sum(o.discount) filter (where o.status = 'paid'), 0),
    c.created_at
  from coupons c left join orders o on o.coupon_id = c.id
  group by c.id order by c.created_at desc;
end; $$;
grant execute on function public.coupon_stats() to authenticated;