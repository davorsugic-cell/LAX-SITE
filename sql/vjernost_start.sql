-- =====================================================================
-- LAX — PROGRAM VJERNOSTI KREĆE OD 1.1.2027.
-- Bodovi se daju samo za termine od datuma početka (Admin → ♥ Vjernost → "Bodovi se računaju od").
-- Bodovi dobrodošlice: novi klijenti ih dobiju od tog datuma; postojeći klijenti
-- ih dobiju automatski uz prvi završen termin od tog datuma.
-- =====================================================================

alter table public.lax_loyalty add column if not exists start_date date not null default date '2027-01-01';

-- dobrodošlica tek od početka programa
create or replace function public.lax_client_welcome()
returns trigger language plpgsql security definer set search_path = public as $f$
declare w int; sd date;
begin
  select welcome_points, start_date into w, sd from lax_loyalty where id;
  if (now() at time zone 'Europe/Sarajevo')::date < coalesce(sd, date '2027-01-01') then return new; end if;
  w := coalesce(w, 20);
  if w > 0 then
    insert into lax_points (client_id, delta, reason) values (new.id, w, 'Dobrodošlica');
  end if;
  return new;
end $f$;

-- bodovi za završen termin: samo za termine od početka programa
create or replace function public.lax_set_status(p_id uuid, p_status text, p_price numeric default null)
returns jsonb language plpgsql security definer set search_path = public as $f$
declare a record; L record; pts int := 0; dbl boolean := false; started boolean;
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
    dbl := coalesce(L.double_mult, 2) > 1
      and a.category = any(coalesce(L.double_categories, '{nokti,trepavice,kosa}'))
      and exists (select 1 from lax_appointments b where b.client_id = a.client_id and b.category = a.category
        and b.status = 'zavrsen' and b.id <> a.id
        and b.starts_at < a.starts_at and b.starts_at >= a.starts_at - make_interval(days => coalesce(L.double_days, 28)));
    pts := floor(coalesce(p_price, a.price, 0) / coalesce(L.km_per_point, 1)
                 * (case when dbl then coalesce(L.double_mult, 2) else 1 end))::int;
    if pts > 0 then
      insert into lax_points (client_id, delta, reason, appointment_id)
      values (a.client_id, pts, a.service_name || case when dbl then ' (dopuna na vrijeme ×' || trim(to_char(L.double_mult, 'FM990.##')) || ')' else '' end, a.id);
    end if;
    -- postojeća klijentica koja još nema dobrodošlicu dobije je uz prvi termin od početka programa
    if coalesce(L.welcome_points, 20) > 0
       and not exists (select 1 from lax_points where client_id = a.client_id and reason = 'Dobrodošlica') then
      insert into lax_points (client_id, delta, reason) values (a.client_id, coalesce(L.welcome_points, 20), 'Dobrodošlica');
    end if;
  end if;
  if a.client_id is not null and (select coalesce(sum(delta),0) from lax_points where client_id = a.client_id) < 0 then
    raise exception 'Bodovi za ovaj termin su već iskorišteni za nagradu, pa se status ne može vratiti';
  end if;
  return jsonb_build_object('points', pts, 'double', dbl, 'mult', L.double_mult, 'started', started);
end $f$;
grant execute on function public.lax_set_status(uuid, text, numeric) to authenticated;

-- ---------------------------------------------------------------------
-- ČIŠĆENJE: bodovi dodijeljeni prije početka programa (probni period u decembru)
-- Prvo pogledaj šta bi se obrisalo:
select c.name, p.delta, p.reason, p.created_at
from public.lax_points p join public.lax_clients c on c.id = p.client_id
where p.created_at < (select start_date from public.lax_loyalty where id)::timestamp at time zone 'Europe/Sarajevo'
order by p.created_at;
-- Ako je to u redu, ukloni "--" ispred sljedeće linije i pokreni samo nju:
-- delete from public.lax_points where created_at < (select start_date from public.lax_loyalty where id)::timestamp at time zone 'Europe/Sarajevo';
