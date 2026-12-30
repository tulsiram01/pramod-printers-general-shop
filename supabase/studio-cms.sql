-- Run after database.sql and studio-requests.sql, in Supabase SQL Editor.
-- Keeps existing customer records and the public submission RPC.
begin;
grant insert(id,kind,customer_name,reply,service,variant,quantity,preferred_date,slot,details,status),
      update(kind,customer_name,reply,service,variant,quantity,preferred_date,slot,details,status)
  on public.studio_requests to authenticated;
drop policy if exists studio_add on public.studio_requests;
create policy studio_add on public.studio_requests for insert to authenticated
  with check ((select public.is_admin()));
-- studio_read and studio_status already restrict reads and updates to admins.

create table if not exists public.studio_posts (
  id uuid primary key,
  title text not null check (length(trim(title)) between 1 and 150),
  category text not null check (length(trim(category)) between 1 and 80),
  blocks jsonb not null check (jsonb_typeof(blocks)='array' and jsonb_array_length(blocks) between 1 and 100 and length(blocks::text)<=140000),
  published boolean not null default false,
  updated_at timestamptz not null default now()
);
create index if not exists studio_latest on public.studio_posts(updated_at desc);
create index if not exists studio_post_images on public.studio_posts using gin(blocks jsonb_path_ops) where published;
alter table public.studio_posts enable row level security;
revoke all on public.studio_posts from public,anon,authenticated;
grant select on public.studio_posts to anon,authenticated;
grant insert,update on public.studio_posts to authenticated;
drop policy if exists studio_feed on public.studio_posts;
create policy studio_feed on public.studio_posts for select to anon,authenticated using (published);
drop policy if exists studio_editor on public.studio_posts;
create policy studio_editor on public.studio_posts for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('studio-blog','studio-blog',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists studio_add_image on storage.objects;
create policy studio_add_image on storage.objects for insert to authenticated
  with check (bucket_id='studio-blog' and (select public.is_admin()));
drop policy if exists studio_gallery_admin on storage.objects;
create policy studio_gallery_admin on storage.objects for select to authenticated
  using (bucket_id='studio-blog' and (select public.is_admin()));
drop policy if exists studio_post_images on storage.objects;
create policy studio_post_images on storage.objects for select to anon,authenticated
  using (bucket_id='studio-blog' and exists (
    select 1 from public.studio_posts p where p.published
      and p.blocks @> jsonb_build_array(jsonb_build_object('type','image','src',storage.objects.name))
  ));
commit;
