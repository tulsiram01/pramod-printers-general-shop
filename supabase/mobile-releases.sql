create table if not exists public.mobile_releases (
 version_code integer primary key check(version_code>0),
 version_name text not null,
 minimum_version_code integer not null default 1 check(minimum_version_code>0 and minimum_version_code<=version_code),
 download_url text not null check(download_url ~ '^https://github[.]com/tulsiram01/pramod-printers-general-shop/releases/download/[^/]+/[^/]+[.]apk$'),
 release_notes text not null default '',
 published boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.mobile_releases enable row level security;
revoke all on public.mobile_releases from anon, authenticated;
grant select on public.mobile_releases to anon, authenticated;
drop policy if exists mobile_release_public_read on public.mobile_releases;
create policy mobile_release_public_read on public.mobile_releases for select to anon, authenticated using (published);
-- Publish only after verifying the signed APK and uploading it to GitHub Releases.
-- Manage rows through Supabase dashboard SQL editor. No client write access.
