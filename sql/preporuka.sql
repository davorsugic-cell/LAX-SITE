-- LAX — PREPORUKA PRIJATELJICE
-- Kod klijenta se upiše ko ju je preporučio. Kad nova klijentica ZAVRŠI prvi tretman koji donosi bodove,
-- obje dobiju bonus (podešava se u Admin → ♥ Vjernost → "Bodovi za preporuku", početno 50).
-- Ako se status tog termina vrati (npr. na "zakazan"), bonus se automatski poništi.

alter table public.lax_clients add column if not exists referred_by uuid references public.lax_clients(id) on delete set null;
alter table public.lax_clients add column if not exists web_ref text;   -- "ko vas je preporučio" upisano na lax.ba/prijava
alter table public.lax_clients drop constraint if exists lax_clients_ref_self;
alter table public.lax_clients add constraint lax_clients_ref_self check (referred_by is null or referred_by <> id);
alter table public.lax_loyalty add column if not exists referral_points int not null default 50 check (referral_points >= 0);

create or replace function public.lax_referral_bonus() returns trigger language plpgsql security definer set search_path = public as $$
declare r uuid; bonus int; nn text; rn text;
begin
  if new.appointment_id is null or new.delta <= 0 or new.reason like 'Preporuka:%' then return new; end if;
  select referred_by, split_part(name, ' ', 1) into r, nn from lax_clients where id = new.client_id;
  if r is null then return new; end if;
  if exists (select 1 from lax_points where client_id = new.client_id and reason like 'Preporuka:%') then return new; end if;
  select coalesce(referral_points, 50) into bonus from lax_loyalty where id;
  if coalesce(bonus, 50) <= 0 then return new; end if;
  select name into rn from lax_clients where id = r;
  insert into lax_points (client_id, delta, reason, appointment_id) values
    (new.client_id, coalesce(bonus, 50), 'Preporuka: dobrodošlica (preporučila ' || coalesce(rn, '—') || ')', new.appointment_id),
    (r,             coalesce(bonus, 50), 'Preporuka: dovela je ' || coalesce(nn, 'novu klijenticu'),          new.appointment_id);
  return new;
end $$;
drop trigger if exists lax_points_referral on public.lax_points;
create trigger lax_points_referral after insert on public.lax_points
  for each row execute function public.lax_referral_bonus();

-- online prijava: dodatno polje "Ko vas je preporučio?" (nije obavezno)
create or replace function public.lax_signup(p_name text, p_phone text, p_birthday date default null, p_consent boolean default false, p_ref text default null)
returns text language plpgsql security definer set search_path = public as $$
declare
  n text := left(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), 80);
  k text := public.lax_phone_key(p_phone);
  b date := case when p_birthday between date '1920-01-01' and current_date - 3650 then p_birthday end;
  rf text := nullif(left(btrim(coalesce(p_ref, '')), 80), '');
  cid uuid;
begin
  if length(n) < 3 or position(' ' in n) = 0 then raise exception 'Upišite ime i prezime.'; end if;
  if k is null or length(k) not between 7 and 12 then raise exception 'Provjerite broj telefona.'; end if;
  if not coalesce(p_consent, false) then raise exception 'Potrebna je saglasnost.'; end if;
  if (select count(*) from lax_clients where web_signup_at > now() - interval '1 hour') >= 60 then
    raise exception 'Trenutno ima puno prijava, pokušajte malo kasnije.';
  end if;
  select id into cid from lax_clients where public.lax_phone_key(phone) = k limit 1;
  if cid is not null then
    update lax_clients set birthday = coalesce(birthday, b), consent = true,
           web_signup_at = now(), web_name = n, web_seen = false, web_ref = coalesce(rf, web_ref)
     where id = cid;
  else
    insert into lax_clients (name, phone, birthday, consent, web_signup_at, web_name, web_seen, web_ref)
    values (n, btrim(p_phone), b, true, now(), n, false, rf);
  end if;
  return 'ok';
end $$;
drop function if exists public.lax_signup(text, text, date, boolean);
revoke all on function public.lax_signup(text, text, date, boolean, text) from public;
grant execute on function public.lax_signup(text, text, date, boolean, text) to anon, authenticated;
