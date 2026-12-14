-- LAX — PROMJENA PRIJAVE (email / korisničko ime) RADNIKA/CE
-- Admin → Podešavanja → Radnici → "✏ Promijeni prijavu". PIN ostaje isti.
create or replace function public.lax_staff_email(p_staff uuid, p_email text)
returns text language plpgsql security definer set search_path = public, auth as $f$
declare st record; em text := lower(btrim(coalesce(p_email, '')));
begin
  if not public.lax_is_admin() then raise exception 'Samo admin'; end if;
  if em !~ '^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$' then raise exception 'Neispravna prijava (email): %', em; end if;
  select * into st from public.lax_staff where id = p_staff;
  if st.id is null then raise exception 'Radnik ne postoji'; end if;
  if st.user_id is null then raise exception 'Radnik nema prijavu'; end if;
  if exists (select 1 from auth.users where lower(email) = em and id <> st.user_id) then
    raise exception 'Prijava % je već zauzeta', em;
  end if;
  update auth.users set email = em, email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
   where id = st.user_id;
  update auth.identities set identity_data = jsonb_set(coalesce(identity_data, '{}'::jsonb), '{email}', to_jsonb(em)), updated_at = now()
   where user_id = st.user_id and provider = 'email';
  update public.lax_staff set email = em where id = p_staff;
  return em;
end $f$;
revoke all on function public.lax_staff_email(uuid, text) from public, anon;
grant execute on function public.lax_staff_email(uuid, text) to authenticated;
