-- Core tables for royalty-free music app
create extension if not exists "uuid-ossp";

create table if not exists pending_tracks (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  artist text,
  mood text,
  creator_owned boolean default true,
  audio_path text not null,
  cover_path text,
  created_at timestamptz default now()
);

create table if not exists approved_tracks (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  artist text,
  mood text,
  creator_owned boolean default true,
  audio_path text not null,
  cover_path text,
  approved_at timestamptz default now()
);

create table if not exists recently_played (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id),
  track_url text,
  title text,
  artist text,
  played_at timestamptz default now()
);

create table if not exists track_likes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id),
  track_url text not null,
  created_at timestamptz default now()
);

create table if not exists playlist_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id),
  track_url text not null,
  note text,
  created_at timestamptz default now()
);

create table if not exists ai_playlists (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id),
  name text not null,
  tracks jsonb,
  history_hint text,
  created_at timestamptz default now()
);

-- Storage buckets (configure in Supabase UI/CLI)
-- Create buckets: tracks, covers (public read, authenticated write)
-- Policies:
-- create policy "tracks insert auth" on storage.objects
--   for insert to authenticated
--   with check (bucket_id = 'tracks');
--
-- create policy "covers insert auth" on storage.objects
--   for insert to authenticated
--   with check (bucket_id = 'covers');
--
-- create policy "tracks read public" on storage.objects
--   for select using (bucket_id = 'tracks');
--
-- create policy "covers read public" on storage.objects
--   for select using (bucket_id = 'covers');

