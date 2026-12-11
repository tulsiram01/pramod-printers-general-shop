-- Apply after database.sql; public bucket is for non-sensitive published design assets only.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('mobile-designs','mobile-designs',true,10485760,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
drop policy if exists "Mobile admin upload" on storage.objects;
create policy "Mobile admin upload" on storage.objects for insert to authenticated
with check (bucket_id='mobile-designs' and (select public.is_admin()) and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Mobile admin delete" on storage.objects;
create policy "Mobile admin delete" on storage.objects for delete to authenticated
using (bucket_id='mobile-designs' and (select public.is_admin()));
-- Public bucket URLs are accessible even before a design is published. Never upload private customer data.
