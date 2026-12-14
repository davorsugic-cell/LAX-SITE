-- LAX — ISTI BROJ TELEFONA NE MOŽE IMATI DVA KLIJENTA
-- (066 864 406, +387 66 864 406 i 066/864-406 su isti broj)

create or replace function public.lax_phone_key(p text) returns text language sql immutable as $$
  select nullif(regexp_replace(regexp_replace(coalesce(p, ''), '\D', '', 'g'), '^(00387|387|0)', ''), '')
$$;

create or replace function public.lax_clients_phone_check() returns trigger language plpgsql security definer set search_path = public as $$
declare k text := public.lax_phone_key(new.phone); other text;
begin
  if k is null then return new; end if;
  if tg_op = 'UPDATE' and public.lax_phone_key(old.phone) is not distinct from k then return new; end if;
  select name into other from lax_clients where id <> new.id and public.lax_phone_key(phone) = k limit 1;
  if other is not null then
    raise exception 'Broj telefona % već postoji (klijent: %)', new.phone, other using errcode = '23505';
  end if;
  return new;
end $$;

drop trigger if exists lax_clients_phone_unique on public.lax_clients;
create trigger lax_clients_phone_unique before insert or update of phone on public.lax_clients
  for each row execute function public.lax_clients_phone_check();

-- Provjera: klijenti koji VEĆ sada imaju isti broj (spojite ih ručno u adminu — obrišite/izmijenite višak)
select public.lax_phone_key(phone) as broj, string_agg(name || ' (' || phone || ')', ' · ') as klijenti, count(*) as koliko
from public.lax_clients where public.lax_phone_key(phone) is not null
group by 1 having count(*) > 1 order by 3 desc;
