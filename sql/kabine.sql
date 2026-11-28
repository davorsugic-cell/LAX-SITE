-- LAX — usluge koje koriste kabinu (najviše 2 istovremeno u planu termina)
update public.lax_services set needs_cabin = true
where (category = 'lice' and name not ilike 'Depilacija koncem%')   -- tretmani lica, hidro jelly, masaža lica
   or category = 'tijelo'                                           -- masaže + depilacija voskom
   or category = 'trepavice'                                        -- trepavice i obrve
   or category = 'trajna'                                           -- trajna šminka
   or (category = 'sminkanje' and name ilike 'Spray tan%');         -- spray tan

-- provjera: šta koristi kabinu
select category, name from public.lax_services where active and needs_cabin order by category, sort;
