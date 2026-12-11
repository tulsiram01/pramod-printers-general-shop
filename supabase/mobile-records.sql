begin;
-- Requires database.sql and mobile-releases.sql to be applied first.
create table if not exists public.customers(id uuid primary key default gen_random_uuid(),customer_name text not null check(length(trim(customer_name)) between 1 and 200),phone text not null check(phone ~ '^[0-9+ ()-]{7,20}$'),email text,notes text,created_at timestamptz not null default now());
create table if not exists public.services(id uuid primary key default gen_random_uuid(),title text not null check(length(trim(title)) between 1 and 200),description text not null check(length(description)<=2000),active boolean not null default true,created_at timestamptz not null default now());
create table if not exists public.orders(id uuid primary key default gen_random_uuid(),customer_name text not null check(length(trim(customer_name)) between 1 and 200),phone text not null check(phone ~ '^[0-9+ ()-]{7,20}$'),subject text not null check(length(trim(subject)) between 1 and 200),details text not null check(length(trim(details)) between 1 and 2000),status text not null default 'new' check(status in ('new','confirmed','in_progress','completed','cancelled')),quantity integer not null default 1 check(quantity between 1 and 100000),amount numeric(12,2) check(amount>=0),created_at timestamptz not null default now());
create table if not exists public.enquiries(id uuid primary key default gen_random_uuid(),customer_name text not null check(length(trim(customer_name)) between 1 and 200),phone text not null check(phone ~ '^[0-9+ ()-]{7,20}$'),subject text not null check(length(trim(subject)) between 1 and 200),details text not null check(length(trim(details)) between 1 and 2000),status text not null default 'new' check(status in ('new','confirmed','in_progress','completed','cancelled')),created_at timestamptz not null default now());
create table if not exists public.form_requests(id uuid primary key default gen_random_uuid(),customer_name text not null check(length(trim(customer_name)) between 1 and 200),phone text not null check(phone ~ '^[0-9+ ()-]{7,20}$'),subject text not null check(length(trim(subject)) between 1 and 200),details text not null check(length(trim(details)) between 1 and 2000),status text not null default 'new' check(status in ('new','confirmed','in_progress','completed','cancelled')),created_at timestamptz not null default now());
create table if not exists public.activity_logs(id uuid primary key default gen_random_uuid(),table_name text not null,operation text not null,record_key text not null,actor_id uuid,created_at timestamptz not null default now());
do $$
declare t text;
begin
 foreach t in array array['customers','orders','services','enquiries','form_requests','mobile_releases'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon, authenticated',t);
 execute format('grant select,insert,update,delete on public.%I to authenticated',t);
 execute format('drop policy if exists pp_admin_all on public.%I',t);
 execute format('create policy pp_admin_all on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t);
 end loop;
end $$;
grant select on public.mobile_releases, public.services to anon;
drop policy if exists pp_public_services on public.services;
create policy pp_public_services on public.services for select to anon,authenticated using(active);
grant insert(customer_name,phone,subject,details,quantity) on public.orders to anon;
drop policy if exists pp_public_request on public.orders;
create policy pp_public_request on public.orders for insert to anon with check(status='new' and amount is null);
grant insert(customer_name,phone,subject,details) on public.enquiries to anon;
drop policy if exists pp_public_request on public.enquiries;
create policy pp_public_request on public.enquiries for insert to anon with check(status='new');
grant insert(customer_name,phone,subject,details) on public.form_requests to anon;
drop policy if exists pp_public_request on public.form_requests;
create policy pp_public_request on public.form_requests for insert to anon with check(status='new');
-- Public requests use anonymous access; authenticated administrators have separate full-access policies.
alter table public.activity_logs enable row level security;
revoke all on public.activity_logs from anon,authenticated;
grant select on public.activity_logs to authenticated;
drop policy if exists pp_admin_logs on public.activity_logs;
create policy pp_admin_logs on public.activity_logs for select to authenticated using((select public.is_admin()));
create or replace function public.pp_audit() returns trigger language plpgsql security definer set search_path='' as $$
declare row_json jsonb;
begin
 if auth.uid() is null or not public.is_admin() then return null; end if;
 if TG_OP='DELETE' then row_json=to_jsonb(OLD); else row_json=to_jsonb(NEW); end if;
 insert into public.activity_logs(table_name,operation,record_key,actor_id) values(TG_TABLE_NAME,TG_OP,coalesce(row_json->>'id',row_json->>'version_code'),auth.uid());
 return null;
end $$;
revoke all on function public.pp_audit() from public;
do $$ declare t text; begin
 foreach t in array array['customers','orders','services','enquiries','form_requests','mobile_releases','designs'] loop
 execute format('drop trigger if exists pp_audit_trigger on public.%I',t);
 execute format('create trigger pp_audit_trigger after insert or update or delete on public.%I for each row execute function public.pp_audit()',t);
 end loop;
end $$;
commit;
