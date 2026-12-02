-- =============================================================================
-- Corrections de sécurité (audit du 2 décembre 2026)
--
--   1. Photos : chacun ne peut référencer QUE ses propres fichiers (<son uid>/<fichier>).
--      Avant, on pouvait glisser le chemin de la photo d'un autre dans son spot ou son
--      message : la lire (photo privée), ou la faire effacer en supprimant son compte.
--   2. Stockage : 5 Mo au plus par photo, images JPEG, PNG ou WebP seulement.
--   3. Position des spots : les autres membres voient la position arrondie à 20 m ;
--      la position exacte est gardée à part, lisible par le seul créateur.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Photos : uniquement des chemins du dossier de l'auteur
-- -----------------------------------------------------------------------------

-- Lève une erreur si un des chemins n'est pas « <uid de l'auteur>/<nom de fichier simple> ».
create function public.assert_own_photo_paths(p_paths text[], p_owner uuid)
returns void
language plpgsql
immutable
set search_path = ''
as $$
declare
  bad text;
begin
  select x into bad from unnest(coalesce(p_paths, '{}')) as x
    where p_owner is null or x !~ ('^' || p_owner::text || '/[A-Za-z0-9._-]{1,200}$') or x like '%..%'
    limit 1;
  if bad is not null then
    raise exception 'Photo refusée : elle n''est pas dans votre dossier' using errcode = '42501';
  end if;
end;
$$;

-- Spots : à la création, toutes les photos ; à la modification, seulement les photos ajoutées
-- (le spot d'un autre complété par add_spot_items ne touche pas aux photos).
create function public.spots_check_photos()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if coalesce(current_setting('spot.trusted_write', true), '') = 'on' then
    return new;
  end if;
  if tg_op = 'INSERT' then
    perform public.assert_own_photo_paths(new.photos, auth.uid());
  else
    perform public.assert_own_photo_paths(
      array(select x from unnest(new.photos) as x where not (x = any (coalesce(old.photos, '{}')))),
      auth.uid()
    );
  end if;
  return new;
end;
$$;

-- Nommé pour passer APRÈS spots_before_write (ordre alphabétique des triggers).
create trigger spots_check_photos
  before insert or update on public.spots
  for each row execute function public.spots_check_photos();

create function public.spot_messages_check_photos()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform public.assert_own_photo_paths(new.photos, auth.uid());
  return new;
end;
$$;

create trigger spot_messages_check_photos
  before insert on public.spot_messages
  for each row execute function public.spot_messages_check_photos();

-- -----------------------------------------------------------------------------
-- 2. Stockage des photos : taille et type limités
-- -----------------------------------------------------------------------------
update storage.buckets
set file_size_limit = 5242880,  -- 5 Mo
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'spot-photos';

-- -----------------------------------------------------------------------------
-- 3. Position : arrondie à 20 m pour les autres, exacte pour le créateur
-- -----------------------------------------------------------------------------

-- Position exacte des spots, lisible et modifiable par le seul créateur (via le trigger ci-dessous).
-- Clé étrangère « différée » : le trigger écrit la position avant que la ligne du spot existe.
create table public.spot_positions (
  spot_id   text primary key references public.spots (id) on delete cascade deferrable initially deferred,
  latitude  double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180)
);

alter table public.spot_positions enable row level security;

create policy "position exacte de mes spots" on public.spot_positions
  for select to authenticated
  using (exists (select 1 from public.spots s where s.id = spot_id and s.owner_id = auth.uid()));

revoke all on public.spot_positions from anon, authenticated;
grant select on public.spot_positions to authenticated;

-- Position arrondie sur une grille de 20 m (même calcul partout : le résultat est reproductible).
create function public.snap_to_20m(p_lat double precision, p_lon double precision,
                                   out lat double precision, out lon double precision)
language plpgsql
immutable
set search_path = ''
as $$
declare
  lat_step constant double precision := 20.0 / 111320.0;
  lon_step double precision;
begin
  lat := least(90, greatest(-90, round(p_lat / lat_step) * lat_step));
  lon_step := 20.0 / (111320.0 * greatest(cos(radians(lat)), 0.01));
  lon := least(180, greatest(-180, round(p_lon / lon_step) * lon_step));
end;
$$;

-- À chaque écriture du créateur : position exacte rangée à part, position arrondie dans `spots`.
-- Les autres (add_spot_items, suppression de compte) ne peuvent pas changer la position.
create function public.spots_private_position()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  pos public.spot_positions;
  snapped record;
begin
  if tg_op = 'UPDATE'
     and (coalesce(current_setting('spot.trusted_write', true), '') = 'on'
          or auth.uid() is null or old.owner_id is distinct from auth.uid()) then
    new.latitude := old.latitude;
    new.longitude := old.longitude;
    return new;
  end if;
  if new.owner_id is distinct from auth.uid() then
    return new;  -- refusé ensuite par les règles RLS
  end if;

  select * into pos from public.spot_positions where spot_id = new.id;
  -- Valeurs déjà arrondies et égales à l'arrondi de la position exacte connue : on garde l'exacte
  -- (cas de l'« upsert » : le trigger INSERT a déjà arrondi avant le trigger UPDATE).
  if pos.spot_id is not null then
    select * into snapped from public.snap_to_20m(pos.latitude, pos.longitude);
    if snapped.lat = new.latitude and snapped.lon = new.longitude then
      return new;
    end if;
  end if;

  insert into public.spot_positions (spot_id, latitude, longitude)
  values (new.id, new.latitude, new.longitude)
  on conflict (spot_id) do update set latitude = excluded.latitude, longitude = excluded.longitude;

  select * into snapped from public.snap_to_20m(new.latitude, new.longitude);
  new.latitude := snapped.lat;
  new.longitude := snapped.lon;
  return new;
end;
$$;

-- Nommé pour passer APRÈS spots_before_write (qui remplit owner_id).
create trigger spots_private_position
  before insert or update on public.spots
  for each row execute function public.spots_private_position();

-- Lecture par l'app : la position exacte pour mes spots, l'arrondie pour ceux des autres.
-- security_invoker : les règles RLS de l'utilisateur connecté s'appliquent aux deux tables.
create view public.spots_with_position with (security_invoker = true) as
select s.id, s.owner_id, s.owner_name, s.owner_photo, s.name,
       coalesce(p.latitude, s.latitude) as latitude,
       coalesce(p.longitude, s.longitude) as longitude,
       s.species_ids, s.bait_ids, s.activity, s.visibility, s.description, s.photos, s.created_at
from public.spots s
left join public.spot_positions p on p.spot_id = s.id;

revoke all on public.spots_with_position from anon;
grant select on public.spots_with_position to authenticated;

-- Suppression du compte : les positions exactes des spots gardés anonymes disparaissent aussi.
create or replace function public.delete_my_data(p_public_content text)
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  removed_photos text[];
begin
  if me is null then
    raise exception 'Non connecté' using errcode = '42501';
  end if;
  if p_public_content not in ('delete', 'anonymize') then
    raise exception 'Choix inconnu : %', p_public_content using errcode = '22023';
  end if;
  perform set_config('spot.trusted_write', 'on', true);

  create temporary table doomed_spots on commit drop as
    select id, photos from public.spots
    where owner_id = me and (p_public_content = 'delete' or visibility = 'private');

  create temporary table doomed_messages on commit drop as
    select id, photos from public.spot_messages
    where spot_id in (select id from doomed_spots)
       or (p_public_content = 'delete' and author_id = me);

  -- Seulement des fichiers de MON dossier : le serveur les efface avec les droits administrateur.
  select coalesce(array_agg(distinct p), '{}') into removed_photos
  from (
    select unnest(photos) as p from doomed_spots
    union
    select unnest(photos) from doomed_messages
  ) all_photos
  where p like me::text || '/%';

  delete from public.message_reactions
  where message_id in (select id from doomed_messages)
     or message_id in (select id || '#post' from doomed_spots);
  delete from public.spot_messages where id in (select id from doomed_messages);
  delete from public.spots where id in (select id from doomed_spots);

  if p_public_content = 'anonymize' then
    delete from public.spot_positions where spot_id in (select id from public.spots where owner_id = me);
    update public.spots set owner_name = '', owner_photo = null where owner_id = me;
    update public.spot_messages m set reply_author = ''
      where m.reply_to_id in (select id from public.spot_messages where author_id = me);
    update public.spot_messages set author_name = '', author_photo = null where author_id = me;
  end if;

  delete from public.message_reactions where user_id = me;
  delete from public.spot_activity_votes where user_id = me;
  delete from public.user_blocks where blocker_id = me or blocked_id = me;
  delete from public.reports where reporter_id = me;

  return removed_photos;
end;
$$;
