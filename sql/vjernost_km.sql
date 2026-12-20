-- =====================================================================
-- LAX — BODOVI KAO NOVAC NA KARTICI (start 1.1.2027.)
--   • 1 KM potrošen = 1 bod;  100 bodova = 5 KM popusta na bilo koju uslugu (može i djelimično)
--   • dobrodošlica 20 bodova
--   • rođendanski poklon: 200 bodova uz bilo koji završen termin u mjesecu rođendana (1× godišnje)
--   • bonus za dopunu isključen (množilac 1) — može se uključiti kasnije u adminu
-- Sve vrijednosti se kasnije mijenjaju u Admin → ♥ Vjernost → Pravila bodovanja.
-- Pokreće se JEDNOM u Supabase SQL Editoru (nakon vjernost_start.sql).
-- =====================================================================

alter table public.lax_loyalty add column if not exists km_per_100 numeric(10,2) not null default 5 check (km_per_100 > 0);   -- koliko KM vrijedi 100 bodova
alter table public.lax_loyalty add column if not exists birthday_points int not null default 200 check (birthday_points >= 0); -- rođendanski bodovi (0 = bez)

-- pravila za početak
update public.lax_loyalty set km_per_point = 1, km_per_100 = 5, welcome_points = 20, double_mult = 1,
  birthday_points = 200, updated_at = now() where id;

-- ---------------------------------------------------------------------
-- bodovi za završen termin + rođendanski poklon
-- ---------------------------------------------------------------------
create or replace function public.lax_set_status(p_id uuid, p_status text, p_price numeric default null)
returns jsonb language plpgsql security definer set search_path = public as $f$
declare a record; L record; pts int := 0; dbl boolean := false; started boolean; bday int := 0; bd date; yr text;
begin
  if not public.lax_is_staff() then raise exception 'Nemate pristup'; end if;
  select * into a from lax_appointments where id = p_id for update;
  if not found then raise exception 'Termin ne postoji'; end if;
  if p_status not in ('zakazan','zavrsen','otkazan','nije_dosla') then raise exception 'Nepoznat status'; end if;
  select * into L from lax_loyalty where id;
  started := (a.starts_at at time zone 'Europe/Sarajevo')::date >= coalesce(L.start_date, date '2027-01-01');
  update lax_appointments set status = p_status, price = coalesce(p_price, price) where id = p_id;
  delete from lax_points where appointment_id = p_id;
  if p_status = 'zavrsen' and a.client_id is not null and started
     and not (coalesce(a.category,'') = any(coalesce(L.excluded_categories, '{edukacije}'))) then
    dbl := coalesce(L.double_mult, 1) > 1
      and a.category = any(coalesce(L.double_categories, '{nokti,trepavice,kosa}'))
      and exists (select 1 from lax_appointments b where b.client_id = a.client_id and b.category = a.category
        and b.status = 'zavrsen' and b.id <> a.id
        and b.starts_at < a.starts_at and b.starts_at >= a.starts_at - make_interval(days => coalesce(L.double_days, 28)));
    pts := floor(coalesce(p_price, a.price, 0) / coalesce(L.km_per_point, 1)
                 * (case when dbl then coalesce(L.double_mult, 1) else 1 end))::int;
    if pts > 0 then
      insert into lax_points (client_id, delta, reason, appointment_id)
      values (a.client_id, pts, a.service_name || case when dbl then ' (dopuna na vrijeme ×' || trim(to_char(L.double_mult, 'FM990.##')) || ')' else '' end, a.id);
    end if;
    -- postojeća klijentica koja još nema dobrodošlicu dobije je uz prvi termin od početka programa
    if coalesce(L.welcome_points, 20) > 0
       and not exists (select 1 from lax_points where client_id = a.client_id and reason = 'Dobrodošlica') then
      insert into lax_points (client_id, delta, reason) values (a.client_id, coalesce(L.welcome_points, 20), 'Dobrodošlica');
    end if;
    -- rođendanski poklon: termin u mjesecu rođendana, jednom godišnje
    select birthday into bd from lax_clients where id = a.client_id;
    yr := to_char(a.starts_at at time zone 'Europe/Sarajevo', 'YYYY');
    if coalesce(L.birthday_points, 0) > 0 and bd is not null
       and extract(month from bd) = extract(month from (a.starts_at at time zone 'Europe/Sarajevo'))
       and not exists (select 1 from lax_points where client_id = a.client_id and reason = 'Rođendanski poklon ' || yr) then
      bday := L.birthday_points;
      insert into lax_points (client_id, delta, reason, appointment_id) values (a.client_id, bday, 'Rođendanski poklon ' || yr, a.id);
    end if;
  end if;
  if a.client_id is not null and (select coalesce(sum(delta),0) from lax_points where client_id = a.client_id) < 0 then
    raise exception 'Bodovi za ovaj termin su već iskorišteni, pa se status ne može vratiti';
  end if;
  return jsonb_build_object('points', pts, 'double', dbl, 'mult', L.double_mult, 'started', started, 'birthday', bday,
    'balance', (select coalesce(sum(delta),0) from lax_points where client_id = a.client_id),
    'km_per_100', coalesce(L.km_per_100, 5));
end $f$;
grant execute on function public.lax_set_status(uuid, text, numeric) to authenticated;

-- ---------------------------------------------------------------------
-- iskoristi X KM sa kartice (i djelimično)
-- ---------------------------------------------------------------------
create or replace function public.lax_redeem_km(p_client uuid, p_km numeric, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $f$
declare v numeric; bal int; pts int;
begin
  if not public.lax_is_staff() then raise exception 'Nemate pristup'; end if;
  if p_km is null or p_km <= 0 then raise exception 'Upiši iznos u KM'; end if;
  perform 1 from lax_clients where id = p_client for update;
  if not found then raise exception 'Klijent ne postoji'; end if;
  select coalesce(km_per_100, 5) into v from lax_loyalty where id;
  v := coalesce(v, 5);
  pts := ceil(round(p_km * 100 / v, 6))::int;
  select coalesce(sum(delta),0) into bal from lax_points where client_id = p_client;
  if pts > bal then
    raise exception 'Na kartici je % KM, ne može se iskoristiti % KM', replace(trim(to_char(bal * v / 100, 'FM999990.00')), '.', ','), replace(trim(to_char(p_km, 'FM999990.00')), '.', ',');
  end if;
  insert into lax_points (client_id, delta, reason)
  values (p_client, -pts, 'Iskorišteno ' || replace(trim(to_char(p_km, 'FM999990.00')), '.', ',') || ' KM'
                          || coalesce(' · ' || nullif(left(btrim(p_note), 80), ''), ''));
  return jsonb_build_object('points', pts, 'balance', bal - pts, 'km_left', round((bal - pts) * v / 100, 2));
end $f$;
grant execute on function public.lax_redeem_km(uuid, numeric, text) to authenticated;

-- ---------------------------------------------------------------------
-- javna kartica: stanje u KM + pravila
-- ---------------------------------------------------------------------
create or replace function public.lax_card(p_token text)
returns jsonb language sql stable security definer set search_path = public as $f$
  select case when c.id is null then null else jsonb_build_object(
    'name', split_part(c.name, ' ', 1),
    'points', coalesce((select sum(delta) from lax_points where client_id = c.id), 0),
    'km', round(greatest(coalesce((select sum(delta) from lax_points where client_id = c.id), 0), 0) * coalesce(L.km_per_100, 5) / 100, 2),
    'valid_until', (coalesce((select max(starts_at) from lax_appointments where client_id = c.id and status = 'zavrsen'), c.created_at)
                    + make_interval(months => coalesce(L.valid_months, 12)))::date,
    'rewards', '[]'::jsonb,
    'rules', jsonb_build_object('km_per_point', L.km_per_point, 'km_per_100', coalesce(L.km_per_100, 5), 'double_mult', L.double_mult,
      'double_days', L.double_days, 'welcome_points', L.welcome_points, 'birthday_points', coalesce(L.birthday_points, 0),
      'start_date', L.start_date)
  ) end
  from (select 1) d left join lax_clients c on c.token = p_token and length(p_token) >= 10
  left join lax_loyalty L on L.id;
$f$;
grant execute on function public.lax_card(text) to anon, authenticated;

-- stare nagrade (katalog) više se ne koriste — bodovi se troše kao KM
update public.lax_rewards set active = false;
