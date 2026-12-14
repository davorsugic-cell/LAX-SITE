-- LAX — ONLINE PRIJAVA U PROGRAM VJERNOSTI (lax.ba/prijava)
-- Klijentica sama upiše ime, telefon i (po želji) datum rođenja; prijava stiže u admin → Klijenti → "Nove prijave sa sajta".
-- Ako broj telefona već postoji, ne pravi se novi klijent — dopuni se datum rođenja i saglasnost.

alter table public.lax_clients add column if not exists web_signup_at timestamptz;
alter table public.lax_clients add column if not exists web_name text;      -- ime kako ga je klijentica upisala na sajtu
alter table public.lax_clients add column if not exists web_seen boolean not null default true;

-- broj telefona bez razmaka i pozivnog broja: 066 864 406 / +387 66 864 406 → 66864406
create or replace function public.lax_phone_key(p text) returns text language sql immutable as $$
  select nullif(regexp_replace(regexp_replace(coalesce(p, ''), '\D', '', 'g'), '^(00387|387|0)', ''), '')
$$;

create or replace function public.lax_signup(p_name text, p_phone text, p_birthday date default null, p_consent boolean default false)
returns text language plpgsql security definer set search_path = public as $$
declare
  n text := left(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), 80);
  k text := public.lax_phone_key(p_phone);
  b date := case when p_birthday between date '1920-01-01' and current_date - 3650 then p_birthday end;
  cid uuid;
begin
  if length(n) < 3 or position(' ' in n) = 0 then raise exception 'Upišite ime i prezime.'; end if;
  if k is null or length(k) not between 7 and 12 then raise exception 'Provjerite broj telefona.'; end if;
  if not coalesce(p_consent, false) then raise exception 'Potrebna je saglasnost.'; end if;
  -- zaštita od zatrpavanja
  if (select count(*) from lax_clients where web_signup_at > now() - interval '1 hour') >= 60 then
    raise exception 'Trenutno ima puno prijava, pokušajte malo kasnije.';
  end if;

  select id into cid from lax_clients where public.lax_phone_key(phone) = k limit 1;
  if cid is not null then
    update lax_clients set birthday = coalesce(birthday, b), consent = true,
           web_signup_at = now(), web_name = n, web_seen = false
     where id = cid;
  else
    insert into lax_clients (name, phone, birthday, consent, web_signup_at, web_name, web_seen)
    values (n, btrim(p_phone), b, true, now(), n, false);
  end if;
  return 'ok';   -- isti odgovor u oba slučaja (ne otkriva ko je već klijent)
end $$;
revoke all on function public.lax_signup(text, text, date, boolean) from public;
grant execute on function public.lax_signup(text, text, date, boolean) to anon, authenticated;
