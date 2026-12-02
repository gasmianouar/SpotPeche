-- =============================================================================
-- Market : vente de matériel de pêche entre pêcheurs (remise en main propre, aucun paiement dans l'app)
--
--   - une annonce : 1 à 3 photos (dans le dossier du vendeur), un prix, une description (10 caractères au moins) ;
--   - le vendeur est rempli par le serveur ; après publication, seul « vendu » peut changer ;
--   - au plus 10 annonces en vente par personne, et 20 nouvelles par heure (anti-spam) ;
--   - les annonces des personnes que j'ai bloquées me sont masquées ;
--   - « Contacter le vendeur » : message privé, lisible seulement par l'expéditeur et le vendeur ;
--     impossible si l'annonce est vendue, si c'est la mienne, ou si le vendeur m'a bloqué.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Annonces
-- -----------------------------------------------------------------------------
create table public.market_listings (
  id           text primary key check (id ~ '^[A-Za-z0-9_-]{1,100}$'),
  seller_id    uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  seller_name  text not null default '',
  seller_photo text,
  price_cents  integer not null check (price_cents between 0 and 10000000),
  description  text not null check (char_length(description) >= 10),
  -- Chemins dans le stockage « spot-photos » (dossier du vendeur), signés à la lecture.
  photos       text[] not null check (cardinality(photos) between 1 and 3),
  created_at   timestamptz not null default now(),
  inserted_at  timestamptz not null default now(),
  sold_at      timestamptz
);

create index market_listings_created_idx on public.market_listings (created_at desc);
create index market_listings_seller_idx on public.market_listings (seller_id);

-- Le vendeur vient du compte connecté. Après publication, seule la date de vente change (une fois).
create function public.market_listings_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.profiles;
begin
  if tg_op = 'INSERT' then
    select * into p from public.profiles where id = auth.uid();
    if p.id is null then
      raise exception 'Profil introuvable' using errcode = '42501';
    end if;
    new.seller_id := p.id;
    new.seller_name := p.display_name;
    new.seller_photo := p.photo_url;
    new.inserted_at := now();
    new.created_at := least(coalesce(new.created_at, now()), now());
    new.sold_at := null;
  elsif coalesce(current_setting('spot.trusted_write', true), '') = 'on' then
    null;
  else
    new.id := old.id;
    new.seller_id := old.seller_id;
    new.seller_name := old.seller_name;
    new.seller_photo := old.seller_photo;
    new.price_cents := old.price_cents;
    new.description := old.description;
    new.photos := old.photos;
    new.created_at := old.created_at;
    new.inserted_at := old.inserted_at;
    new.sold_at := coalesce(old.sold_at, case when new.sold_at is null then null else now() end);
  end if;
  return new;
end;
$$;

create trigger market_listings_before_write
  before insert or update on public.market_listings
  for each row execute function public.market_listings_before_write();

-- Uniquement des photos de MON dossier (même règle que les spots et les messages).
create function public.market_listings_check_photos()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform public.assert_own_photo_paths(new.photos, auth.uid());
  return new;
end;
$$;

create trigger market_listings_check_photos
  before insert on public.market_listings
  for each row execute function public.market_listings_check_photos();

create trigger market_listings_hourly_limit
  before insert on public.market_listings
  for each row execute function public.enforce_hourly_limit('seller_id', '20', 'inserted_at');

-- Au plus 10 annonces en vente en même temps par personne.
create function public.market_listings_limit_active()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.market_listings where seller_id = auth.uid() and sold_at is null) >= 10 then
    raise exception 'Vous avez déjà 10 annonces en vente' using errcode = 'P0429';
  end if;
  return new;
end;
$$;

create trigger market_listings_limit_active
  before insert on public.market_listings
  for each row execute function public.market_listings_limit_active();

-- -----------------------------------------------------------------------------
-- 2. Messages aux vendeurs
-- -----------------------------------------------------------------------------
create table public.market_messages (
  id           text primary key check (id ~ '^[A-Za-z0-9_-]{1,100}$'),
  listing_id   text not null references public.market_listings (id) on delete cascade,
  sender_id    uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  sender_name  text not null default '',
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  text         text not null check (char_length(text) between 1 and 500),
  created_at   timestamptz not null default now()
);

create index market_messages_recipient_idx on public.market_messages (recipient_id, created_at);
create index market_messages_sender_idx on public.market_messages (sender_id, created_at);

-- Expéditeur, nom et destinataire remplis par le serveur, à partir du compte connecté et de l'annonce.
create function public.market_messages_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.profiles;
  l public.market_listings;
begin
  select * into p from public.profiles where id = auth.uid();
  if p.id is null then
    raise exception 'Profil introuvable' using errcode = '42501';
  end if;
  select * into l from public.market_listings where id = new.listing_id;
  if l.id is null or public.is_blocked_by_me(l.seller_id) then
    raise exception 'Annonce introuvable' using errcode = 'P0002';
  end if;
  if l.seller_id = p.id then
    raise exception 'C''est votre annonce' using errcode = '22023';
  end if;
  if l.sold_at is not null then
    raise exception 'Ce matériel est déjà vendu' using errcode = '22023';
  end if;
  if public.has_blocked_me(l.seller_id) then
    raise exception 'Action impossible sur cette annonce' using errcode = '42501';
  end if;
  new.sender_id := p.id;
  new.sender_name := p.display_name;
  new.recipient_id := l.seller_id;
  new.created_at := now();
  return new;
end;
$$;

create trigger market_messages_before_insert
  before insert on public.market_messages
  for each row execute function public.market_messages_before_insert();

create trigger market_messages_hourly_limit
  before insert on public.market_messages
  for each row execute function public.enforce_hourly_limit('sender_id', '30', 'created_at');

-- -----------------------------------------------------------------------------
-- 3. Sécurité ligne par ligne (RLS) et droits
-- -----------------------------------------------------------------------------
alter table public.market_listings enable row level security;
alter table public.market_messages enable row level security;

create policy "voir les annonces (sauf personnes bloquées)" on public.market_listings
  for select to authenticated
  using (seller_id = auth.uid() or not public.is_blocked_by_me(seller_id));
create policy "publier mes annonces" on public.market_listings
  for insert to authenticated with check (seller_id = auth.uid());
create policy "marquer mes annonces vendues" on public.market_listings
  for update to authenticated using (seller_id = auth.uid()) with check (seller_id = auth.uid());
create policy "supprimer mes annonces" on public.market_listings
  for delete to authenticated using (seller_id = auth.uid());

create policy "écrire à un vendeur" on public.market_messages
  for insert to authenticated with check (sender_id = auth.uid());
create policy "lire mes messages du Market" on public.market_messages
  for select to authenticated using (sender_id = auth.uid() or recipient_id = auth.uid());

revoke all on public.market_listings, public.market_messages from anon;
grant select, insert, delete on public.market_listings to authenticated;
grant update (sold_at) on public.market_listings to authenticated;
grant select, insert on public.market_messages to authenticated;

-- -----------------------------------------------------------------------------
-- 4. Photos des annonces : lisibles par ceux qui voient l'annonce
-- -----------------------------------------------------------------------------
create policy "voir les photos des annonces visibles" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'spot-photos'
    and exists (select 1 from public.market_listings l where objects.name = any (l.photos))
  );

-- -----------------------------------------------------------------------------
-- 5. Signalements : une annonce peut être signalée (son identifiant va dans spot_id)
-- -----------------------------------------------------------------------------
alter table public.reports drop constraint reports_target_kind_check;
alter table public.reports add constraint reports_target_kind_check
  check (target_kind in ('spot', 'message', 'listing'));

-- -----------------------------------------------------------------------------
-- 6. Suppression du compte : mes annonces, leurs photos et mes messages du Market aussi
-- -----------------------------------------------------------------------------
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
    union
    -- Mes annonces du Market : toujours supprimées (une vente est personnelle, rien à garder en public).
    select unnest(photos) from public.market_listings where seller_id = me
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
  delete from public.market_messages where sender_id = me or recipient_id = me;
  delete from public.market_listings where seller_id = me;

  return removed_photos;
end;
$$;
