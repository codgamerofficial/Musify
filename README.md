# Musify (Expo + Supabase)

Royalty-free music streaming app with user uploads, AI playlists, moderation, and Spotify-like UI. Built with Expo React Native, Supabase Auth/DB/Storage, Jamendo and Pixabay Music APIs.

## Features
- Email/password + Google sign-in (Supabase Auth)
- Home: approved tracks, recently played, AI picks, Jamendo/Pixabay browsing, mood cards
- Player: stream royalty-free URLs (Expo AV), play/pause/seek, like, add to playlist, logs recently_played
- Upload: MP3/WAV + cover upload to Supabase Storage with metadata and creator-owned flag
- AI playlists: Jamendo-based generator stored in Supabase
- Admin moderation: approve/reject pending uploads

## Prereqs
- Node 18+ and npm
- Expo CLI (`npx expo` via scripts)
- Supabase project with buckets `tracks`, `covers`

## Env vars
Create `.env` (not committed):
```
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
EXPO_PUBLIC_JAMENDO_CLIENT_ID=your-jamendo-client-id
EXPO_PUBLIC_PIXABAY_API_KEY=your-pixabay-key
EXPO_PUBLIC_GOOGLE_AI_KEY=your-google-ai-key
```

## Install & run
```
npm install
npm start           # or npm run android / ios / web
```

## Supabase setup
1) Run `supabase/schema.sql` in the Supabase SQL editor to create tables:
   - pending_tracks, approved_tracks, recently_played, track_likes, playlist_items, ai_playlists
2) Buckets: create `tracks` and `covers`.
3) Storage policies (public read, authenticated write):
```
create policy "tracks insert auth" on storage.objects
  for insert to authenticated with check (bucket_id = 'tracks');
create policy "covers insert auth" on storage.objects
  for insert to authenticated with check (bucket_id = 'covers');
create policy "tracks read public" on storage.objects
  for select using (bucket_id = 'tracks');
create policy "covers read public" on storage.objects
  for select using (bucket_id = 'covers');
```
4) OAuth redirect for Google: add `musify://auth/callback` to Supabase -> Authentication -> Providers -> Google -> Redirect URLs.

## Notes
- Only royalty-free sources are used (Jamendo, Pixabay, user uploads marked creator-owned).
- Update the sample player URL if desired with another royalty-free stream.
- Snyk scans run clean; rerun after dependency or code changes.

