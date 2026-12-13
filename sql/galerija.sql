-- LAX — GALERIJA RADOVA na stranicama usluga (npr. lax.ba/nokti)
-- Slike dodaje admin u adminu → Galerija. Na sajtu se vide odmah (bez "Objavi izmjene").
create table if not exists public.lax_gallery (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'nokti',
  image_url text not null,
  link_url text,
  caption text,
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists lax_gallery_cat on public.lax_gallery (category, sort);

alter table public.lax_gallery enable row level security;
drop policy if exists lax_gallery_read on public.lax_gallery;
create policy lax_gallery_read on public.lax_gallery for select to anon, authenticated
  using (active or public.lax_is_admin());
drop policy if exists lax_gallery_admin on public.lax_gallery;
create policy lax_gallery_admin on public.lax_gallery for all to authenticated
  using (public.lax_is_admin()) with check (public.lax_is_admin());
grant select on public.lax_gallery to anon;
grant select, insert, update, delete on public.lax_gallery to authenticated;
