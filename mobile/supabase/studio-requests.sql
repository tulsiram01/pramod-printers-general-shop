-- Add after database.sql. No new permissions on designs, admin_users or Auth.
begin;
create table if not exists public.studio_requests (
 id uuid primary key,
 kind text not null check (kind in ('order','booking','message')),
 customer_name text not null check (length(trim(customer_name)) between 2 and 80),
 reply text not null check (length(reply)<=160 and
   (reply ~ '^[6-9][0-9]{9}$' or reply ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$')),
 service text not null check (length(service)<=100),
 variant text not null check (length(variant)<=180),
 quantity integer not null check (quantity between 0 and 100000),
 preferred_date date,
 slot text not null,
 details text not null check (length(trim(details)) between 2 and 1200),
 status text not null default 'New' check (status in ('New','Reviewing','Confirmed','Completed','Declined')),
 created_at timestamptz not null default now(),
 check (kind='message' or length(trim(service))>0),
 check ((kind='order')=(quantity>0)),
 check ((kind='booking' and preferred_date is not null and slot in ('Morning','Afternoon','Evening'))
        or (kind<>'booking' and preferred_date is null and slot=''))
);
create index if not exists studio_by_time on public.studio_requests(created_at desc);
alter table public.studio_requests enable row level security;
revoke all on public.studio_requests from public, anon, authenticated;
grant select, update(status) on public.studio_requests to authenticated;
drop policy if exists studio_read on public.studio_requests;
drop policy if exists studio_status on public.studio_requests;
create policy studio_read on public.studio_requests for select to authenticated using ((select public.is_admin()));
create policy studio_status on public.studio_requests for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- The public endpoint only accepts a new, bounded request. It never returns customer data.
create or replace function public.submit_studio_request(payload jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 rid uuid := (payload->>'id')::uuid;
 requested date := nullif(payload->>'date','')::date;
 contact text := trim(payload->>'reply');
begin
 if length(payload::text)>5000 or (payload->>'kind'='booking' and requested <= (now() at time zone 'Asia/Kolkata')::date) then
  raise exception 'Invalid request';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(lower(contact),0));
 if exists(select 1 from public.studio_requests where id=rid) then
   if exists(select 1 from public.studio_requests r where r.id=rid and
     (r.kind,r.customer_name,r.reply,r.service,r.variant,r.quantity,r.preferred_date,r.slot,r.details)
     is not distinct from
     (payload->>'kind',trim(payload->>'name'),contact,payload->>'service',payload->>'option',
      (payload->>'quantity')::integer,requested,payload->>'slot',trim(payload->>'details'))) then
    return rid;
   end if;
   raise exception 'Request not accepted';
 end if;
 if (select count(*) from public.studio_requests where created_at>now()-interval '10 minutes' and lower(reply)=lower(contact))>=6 then
    raise exception 'Please try again later';
 end if;
 insert into public.studio_requests(id,kind,customer_name,reply,service,variant,quantity,preferred_date,slot,details)
 values (rid,payload->>'kind',trim(payload->>'name'),contact,payload->>'service',payload->>'option',
   (payload->>'quantity')::integer,requested,payload->>'slot',trim(payload->>'details'));
 return rid;
end;
$$;
revoke all on function public.submit_studio_request(jsonb) from public;
grant execute on function public.submit_studio_request(jsonb) to anon, authenticated;
commit;
