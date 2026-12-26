create table public.submissions(
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 mcq jsonb not null check (jsonb_typeof(mcq)='array' and jsonb_array_length(mcq)=30),
 written jsonb not null check (jsonb_typeof(written)='array' and jsonb_array_length(written)=10),
 answered int not null check (answered between 1 and 40),
 check (length(mcq::text)+length(written::text) < 30000));
alter table public.submissions enable row level security;
revoke all on public.submissions from anon, authenticated;
grant insert(mcq,written,answered) on public.submissions to anon, authenticated;
grant select, delete on public.submissions to authenticated;
create policy "anyone can send" on public.submissions for insert to anon, authenticated with check (true);
-- Replace with your owner user's UID (Authentication > Users)
create policy "owner reads" on public.submissions for select to authenticated using (auth.uid()='2240ffb3-f5f8-4e64-bcfa-a5cba5445431');
create policy "owner deletes" on public.submissions for delete to authenticated using (auth.uid()='2240ffb3-f5f8-4e64-bcfa-a5cba5445431');

create table if not exists public.site_settings(
 id text primary key,
 value jsonb not null,
 updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
drop policy if exists "anyone reads site settings" on public.site_settings;
drop policy if exists "owner saves site settings" on public.site_settings;
create policy "anyone reads site settings" on public.site_settings for select to anon, authenticated using (true);
create policy "owner saves site settings" on public.site_settings for insert, update to authenticated
 using (auth.uid()='2240ffb3-f5f8-4e64-bcfa-a5cba5445431')
 with check (auth.uid()='2240ffb3-f5f8-4e64-bcfa-a5cba5445431');

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('site-assets','site-assets',true,20971520,array['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/mp4','audio/wav','audio/ogg','audio/webm'])
on conflict (id) do update set public=true,file_size_limit=20971520;

drop policy if exists "public reads site assets" on storage.objects;
drop policy if exists "owner uploads site assets" on storage.objects;
create policy "public reads site assets" on storage.objects for select using (bucket_id='site-assets');
create policy "owner uploads site assets" on storage.objects for insert to authenticated
 with check (bucket_id='site-assets' and auth.uid()='2240ffb3-f5f8-4e64-bcfa-a5cba5445431');
create policy "owner updates site assets" on storage.objects for update to authenticated
 using (bucket_id='site-assets' and auth.uid()='2240ffb3-f5f8-4e64-bcfa-a5cba5445431')
 with check (bucket_id='site-assets' and auth.uid()='2240ffb3-f5f8-4e64-bcfa-a5cba5445431');
