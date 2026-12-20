-- Existing welcome grants remain unchanged. Reserve 5 out of 50 per region.
-- The other 45 are public heritage listings, never rows of public.spots.
begin;
create table public.welcome_selection (
 slot smallint primary key check (slot between 1 and 5),
 spot_id uuid unique not null references public.spots(id) on delete cascade
);
alter table public.welcome_selection enable row level security;
revoke all on public.welcome_selection from public, anon, authenticated;
grant all on public.welcome_selection to service_role;
-- Freeze one diverse sample, exclusively from already gifted verified records.
with candidates as (
 select s.id, s.country, s.region, s.photos,
 row_number() over (partition by s.country,s.region order by cardinality(s.photos) desc,s.id) regional_rank
 from public.spots s where s.status='verifie' and nullif(trim(s.region),'') is not null
 and exists (select 1 from public.free_spots f where f.spot_id=s.id)
), ranked as (
 select id,row_number() over(order by regional_rank, cardinality(photos) desc,id) slot from candidates
)
insert into public.welcome_selection(slot,spot_id) select slot,id from ranked where slot<=5;
-- Stop before a partial rollout. No member data is modified.
do $$ begin
 if (select count(*) from public.welcome_selection) <> 5 then
 raise exception 'Five verified previously gifted spots required. Review the selection before rollout.';
 end if;
 if exists(select user_id from public.free_spots group by user_id having count(*)>5) then
 raise exception 'Review existing grants before rollout';
 end if;
end $$;
create or replace function public.grant_free_spots(_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
 perform 1 from public.profiles where id=_user_id for update;
 if not found or exists(select 1 from public.free_spots where user_id=_user_id) then return; end if;
 insert into public.free_spots(user_id,spot_id)
 select _user_id,w.spot_id from public.welcome_selection w join public.spots s on s.id=w.spot_id
 where s.status='verifie' order by w.slot on conflict do nothing;
end $$;
revoke execute on function public.grant_free_spots(uuid) from public, anon, authenticated;
revoke insert, update, delete, truncate on public.free_spots from public, anon, authenticated;
-- PayPal, territory purchases, subscriptions and administrator rights remain independent.
alter policy "Spots by access" on public.spots using (
 public.can_view_spot(country,region,departement,lat,lng)
 or id in (select f.spot_id from public.free_spots f where f.user_id=(select auth.uid())
           order by f.created_at,f.spot_id limit 5)
);
commit;
