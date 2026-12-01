-- LAX — brojanje kontakata sa sajta (klik na Viber, WhatsApp, poziv, Instagram, mapu, recenziju, otvaranje chata)
-- Pokrenuti jednom u Supabase SQL Editoru.

create table if not exists public.lax_web_clicks (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('viber','whatsapp','poziv','instagram','mapa','recenzija','chat','zakazi')),
  page text,
  src text,
  lang text,
  dev text
);
alter table public.lax_web_clicks drop constraint if exists lax_web_clicks_kind_check;
alter table public.lax_web_clicks add constraint lax_web_clicks_kind_check check (kind in ('viber','whatsapp','poziv','instagram','mapa','recenzija','chat','zakazi'));
create index if not exists lax_web_clicks_created on public.lax_web_clicks (created_at);

alter table public.lax_web_clicks enable row level security;
drop policy if exists lax_web_clicks_admin on public.lax_web_clicks;
create policy lax_web_clicks_admin on public.lax_web_clicks for select to authenticated using (public.lax_is_admin());
revoke insert, update, delete on public.lax_web_clicks from anon, authenticated;

-- javni upis ide samo kroz ovu funkciju (bez ličnih podataka, skraćeni tekstovi)
create or replace function public.lax_track(p_kind text, p_page text default null, p_src text default null, p_lang text default null, p_dev text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_kind not in ('viber','whatsapp','poziv','instagram','mapa','recenzija','chat','zakazi') then return; end if;
  -- zaštita od zatrpavanja: najviše 3000 upisa na sat
  if (select count(*) from public.lax_web_clicks where created_at > now() - interval '1 hour') >= 3000 then return; end if;
  insert into public.lax_web_clicks (kind, page, src, lang, dev)
  values (p_kind, left(p_page, 80), left(p_src, 20), left(p_lang, 5), left(p_dev, 10));
end $$;
revoke all on function public.lax_track(text, text, text, text, text) from public;
grant execute on function public.lax_track(text, text, text, text, text) to anon, authenticated;
