alter table public.profiles add column lat double precision, add column lng double precision;

create type public.territory_kind as enum ('pays','region','departement');
create type public.spot_status as enum ('verifie','a_verifier','ferme');

create table public.territories (
  id uuid primary key default gen_random_uuid(),
  kind territory_kind not null,
  name text not null,
  code text,
  country text not null default 'France',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (kind, name)
);
grant select on public.territories to anon, authenticated;
grant insert, update, delete on public.territories to authenticated;
grant all on public.territories to service_role;
alter table public.territories enable row level security;

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  territory_id uuid not null references public.territories(id),
  amount numeric(10,2) not null default 0,
  method text,
  status text not null default 'paid',
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.purchases to authenticated;
grant all on public.purchases to service_role;
alter table public.purchases enable row level security;

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  postal_code text not null,
  lat double precision not null,
  lng double precision not null,
  active_until timestamptz not null,
  method text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.subscriptions to authenticated;
grant all on public.subscriptions to service_role;
alter table public.subscriptions enable row level security;

create table public.spots (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  difficulty int not null default 1,
  access_tips text,
  status spot_status not null default 'a_verifier',
  lat double precision not null,
  lng double precision not null,
  photos text[] not null default '{}',
  country text not null default 'France',
  region text,
  departement text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.spots to authenticated;
grant all on public.spots to service_role;
alter table public.spots enable row level security;

create or replace function public.can_view_spot(_country text, _region text, _dep text, _lat double precision, _lng double precision)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(auth.uid(),'admin')
  or exists (
    select 1 from purchases p join territories t on t.id = p.territory_id
    where p.user_id = auth.uid() and p.status = 'paid' and (
      (t.kind='pays' and t.name=_country) or (t.kind='region' and t.name=_region) or (t.kind='departement' and t.name=_dep)))
  or exists (
    select 1 from subscriptions s where s.user_id = auth.uid() and s.active_until > now()
    and 6371 * 2 * asin(sqrt(power(sin(radians(_lat - s.lat)/2),2) + cos(radians(s.lat))*cos(radians(_lat))*power(sin(radians(_lng - s.lng)/2),2))) <= 50)
$$;

create policy "Territories readable" on public.territories for select to anon, authenticated using (true);
create policy "Admin manages territories" on public.territories for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create policy "Spots by access" on public.spots for select to authenticated
  using (public.can_view_spot(country, region, departement, lat, lng));
create policy "Admin manages spots" on public.spots for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create policy "Own purchases" on public.purchases for select to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));
create policy "Admin manages purchases" on public.purchases for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create policy "Own subscriptions" on public.subscriptions for select to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));
create policy "Admin manages subscriptions" on public.subscriptions for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));