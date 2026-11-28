-- LAX — trajanje usluga (min) iz dokumenta "Trajanje termina"
-- Mijenja samo trajanje postojećih stavki cjenovnika (cijene i ostalo ostaje).
update public.lax_services s set duration_min = v.min
from (values
  -- trepavice i obrve
  ('Svilene trepavice – prvi set', 120), ('Svilene trepavice – dopuna', 90),
  ('Light volumen – prvi set', 120),    ('Light volumen – dopuna', 90),
  ('Ruski volumen – prvi set', 120),    ('Ruski volumen – dopuna', 90),
  ('Trepavice special – prvi set', 150),('Trepavice special – dopuna', 110),
  ('Mini dopuna', 45),                  ('Uklanjanje trepavica', 20),
  ('Lash lift', 60), ('Brow lift', 40), ('Brow i lash lift', 60),
  ('Oblikovanje obrva', 15), ('Farbanje obrva kanom', 20), ('Farbanje obrva', 20),
  -- trajna šminka
  ('Puder obrve ili microblading', 120), ('Kombinacija', 120), ('Korekcija nakon 30 do 45 dana', 60),
  ('Godišnja korekcija', 90), ('Eyeliner gornji kapak', 120), ('Eyeliner donji kapak', 90), ('Trajni ruž', 150),
  -- kosa
  ('Nadogradnja kose po gramu', 180), ('Korekcija nadogradnje', 300), ('Skidanje kose', 90),
  -- depilacija voskom
  ('Depilacija voskom – nausnice', 5), ('Depilacija voskom – ruke do lakta', 10), ('Depilacija voskom – ruke cijele', 20),
  ('Depilacija voskom – noge do koljena', 15), ('Depilacija voskom – noge cijele', 30), ('Depilacija voskom – prepone', 15),
  ('Depilacija voskom – zadnjica', 15), ('Depilacija voskom – pazuh', 5), ('Depilacija voskom – leđa', 30),
  ('Depilacija voskom – stomak', 10), ('Depilacija voskom – brada', 5),
  -- depilacija koncem
  ('Depilacija koncem – obrve', 15), ('Depilacija koncem – nausnice', 10), ('Depilacija koncem – cijelo lice', 30),
  ('Depilacija koncem – podbradak i brada', 10), ('Depilacija koncem – brada', 5),
  -- lice i tijelo
  ('Higijenski tretman / hidrodermoabrazija', 90), ('Tretman lica special', 90), ('Hidro jelly maska', 20),
  ('Masaža lica', 10), ('Masaža', 30), ('Masaža cijelog tijela', 60),
  -- šminkanje
  ('Šminkanje', 50), ('Šminkanje sa trepavicama', 50), ('Spray tan', 20),
  -- pedikir
  ('Estetski pedikir', 30), ('Trajni lak (pedikir)', 60), ('Trajni lak i estetski pedikir', 90)
) as v(name, min)
where lower(trim(s.name)) = lower(v.name);

-- provjera: aktivne usluge koje i dalje NEMAJU trajanje (u terminu će predložiti 60 min)
select category, name from public.lax_services where active and duration_min is null order by category, sort;
