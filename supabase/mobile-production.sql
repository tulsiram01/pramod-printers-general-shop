begin;
-- Apply after mobile-records.sql. No destructive changes to existing rows.
-- Public submissions must use a validated RPC, not unrestricted table INSERT.
revoke insert(customer_name,phone,subject,details,quantity) on public.orders from anon;
revoke insert on public.orders from anon;
drop policy if exists pp_public_request on public.orders;
create index if not exists pp_orders_created_idx on public.orders(created_at desc);
create index if not exists pp_orders_status_idx on public.orders(status,created_at desc);
revoke insert(customer_name,phone,subject,details) on public.enquiries from anon;
revoke insert on public.enquiries from anon;
drop policy if exists pp_public_request on public.enquiries;
create index if not exists pp_enquiries_created_idx on public.enquiries(created_at desc);
create index if not exists pp_enquiries_status_idx on public.enquiries(status,created_at desc);
revoke insert(customer_name,phone,subject,details) on public.form_requests from anon;
revoke insert on public.form_requests from anon;
drop policy if exists pp_public_request on public.form_requests;
create index if not exists pp_form_requests_created_idx on public.form_requests(created_at desc);
create index if not exists pp_form_requests_status_idx on public.form_requests(status,created_at desc);
create schema if not exists pp_private;
revoke all on schema pp_private from public,anon,authenticated;
create table if not exists pp_private.request_limits(phone_hash text not null,created_at timestamptz not null default now());
create index if not exists pp_request_limit_idx on pp_private.request_limits(phone_hash,created_at);
create index if not exists pp_request_limit_time_idx on pp_private.request_limits(created_at);
create or replace function public.pp_submit_request(p_kind text,p_name text,p_phone text,p_subject text,p_details text,p_quantity integer default 1)
returns void language plpgsql security definer set search_path='' as $$
declare normalized text; h text; n integer;
begin
 if p_kind is null or p_kind not in ('orders','enquiries','form_requests') then raise exception 'Invalid request'; end if;
 normalized:=regexp_replace(coalesce(p_phone,''),'[^0-9]','','g');
 if length(normalized)=12 and left(normalized,2)='91' then normalized:=right(normalized,10); end if;
 if length(normalized) not between 7 and 15 or length(coalesce(trim(p_name),'')) not between 1 and 200 or length(coalesce(trim(p_subject),'')) not between 1 and 200 or length(coalesce(trim(p_details),'')) not between 1 and 2000 or p_quantity is null or p_quantity not between 1 and 100000 then raise exception 'Invalid request fields'; end if;
 h:=md5(normalized);
 -- Serialize limiter checks, including concurrent requests. Phone hash is not exposed.
 perform pg_advisory_xact_lock(71402511);
 delete from pp_private.request_limits where created_at<now()-interval '1 hour';
 select count(*) into n from pp_private.request_limits where phone_hash=h;
 if n>=5 then raise exception 'Request limit exceeded'; end if;
 select count(*) into n from pp_private.request_limits where created_at>now()-interval '1 minute';
 if n>=30 then raise exception 'Request limit exceeded'; end if;
 insert into pp_private.request_limits(phone_hash) values(h);
 if p_kind='orders' then insert into public.orders(customer_name,phone,subject,details,quantity) values(trim(p_name),normalized,trim(p_subject),trim(p_details),p_quantity);
 elsif p_kind='enquiries' then insert into public.enquiries(customer_name,phone,subject,details) values(trim(p_name),normalized,trim(p_subject),trim(p_details));
 else insert into public.form_requests(customer_name,phone,subject,details) values(trim(p_name),normalized,trim(p_subject),trim(p_details)); end if;
end $$;
revoke all on function public.pp_submit_request(text,text,text,text,text,integer) from public;
grant execute on function public.pp_submit_request(text,text,text,text,text,integer) to anon,authenticated;
commit;
