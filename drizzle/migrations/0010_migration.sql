-- Tarifs 2026 : Région 25 €, Département 15 €, Pays 35 € (inchangé), Abonnement 5,50 €/mois (inchangé).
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
    _amount := case _tk when 'region' then 25 when 'departement' then 15 else 35 end;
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