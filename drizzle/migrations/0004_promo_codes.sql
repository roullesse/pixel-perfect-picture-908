create table public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text,
  percent_off int not null check (percent_off between 1 and 100),
  max_uses int,
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.promo_codes to authenticated;
grant all on public.promo_codes to service_role;
alter table public.promo_codes enable row level security;
create policy "Admin manages promo" on public.promo_codes for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

alter table public.orders add column promo_code text, add column discount numeric(10,2) not null default 0;

create or replace function public.check_promo(_code text)
returns int language sql stable security definer set search_path = public as $$
  select percent_off from promo_codes p where upper(p.code)=upper(trim(_code)) and active
    and (expires_at is null or expires_at > now())
    and (max_uses is null or (select count(*) from orders o where upper(o.promo_code)=upper(p.code) and o.status <> 'rejected') < max_uses)
$$;
grant execute on function public.check_promo(text) to authenticated, anon;

create or replace function public.create_order(_kind text, _territory_id uuid, _method text, _promo text)
returns uuid language plpgsql security definer set search_path = public as $$
declare _id uuid; _pct int; _amt numeric; _code text;
begin
  _id := public.create_order(_kind, _territory_id, _method);
  if coalesce(trim(_promo),'') <> '' then
    _pct := public.check_promo(_promo);
    if _pct is null then raise exception 'Code promo invalide ou expiré'; end if;
    select code into _code from promo_codes where upper(code)=upper(trim(_promo));
    select amount into _amt from orders where id=_id;
    update orders set promo_code=_code, discount=round(_amt*_pct/100.0,2), amount=greatest(_amt-round(_amt*_pct/100.0,2),0) where id=_id;
  end if;
  return _id;
end; $$;
grant execute on function public.create_order(text, uuid, text, text) to authenticated;