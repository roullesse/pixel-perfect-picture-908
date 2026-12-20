-- Run as database owner. Aggregate only. No emails, identifiers or payment references.
-- Group sign-ups and orders independently, by creation week in Paris local time.
with weeks as (
 select generate_series(date_trunc('week',now() at time zone 'Europe/Paris') - interval '11 weeks',
                        date_trunc('week',now() at time zone 'Europe/Paris'), interval '1 week') as week
), accounts as (
 select date_trunc('week',created_at at time zone 'Europe/Paris') week,
 count(*) accounts_created, count(email_confirmed_at) confirmed_to_date
 from auth.users group by 1
), sales as (
 select date_trunc('week',created_at at time zone 'Europe/Paris') week,
 count(*) orders_created, count(*) filter(where status='paid') paid_to_date,
 count(*) filter(where status='pending' and access_granted_at is not null) pending_with_access,
 sum(amount) filter(where status='paid') paid_order_value_eur
 from public.orders group by 1
)
select week::date,coalesce(accounts_created,0) signups,coalesce(confirmed_to_date,0) confirmed,
 coalesce(orders_created,0) orders_created,coalesce(paid_to_date,0) paid,
 coalesce(pending_with_access,0) pending_with_access,coalesce(paid_order_value_eur,0) paid_order_value_eur
from weeks left join accounts using(week) left join sales using(week) order by week;
