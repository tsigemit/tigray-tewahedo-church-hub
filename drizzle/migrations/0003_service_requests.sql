create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  service_type text not null check (service_type in ('baptism', 'wedding', 'funeral')),
  requested_date date not null,
  child_first_name text not null default '',
  child_last_name text not null default '',
  father_name text not null default '',
  mother_name text not null default '',
  groom_name text not null default '',
  bride_name text not null default '',
  requester_name text not null default '',
  deceased_name text not null default '',
  funeral_location text not null default '',
  phone text not null,
  email text not null default '',
  additional_info text not null default '',
  status text not null default 'new' check (status in ('new', 'under_review', 'contacted', 'confirmed', 'completed', 'cancelled')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index service_requests_created_idx on public.service_requests (created_at desc, id);

grant select, update, delete on public.service_requests to authenticated;
grant all on public.service_requests to service_role;
alter table public.service_requests enable row level security;

create policy "Admins read service requests" on public.service_requests
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update service requests" on public.service_requests
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete service requests" on public.service_requests
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));