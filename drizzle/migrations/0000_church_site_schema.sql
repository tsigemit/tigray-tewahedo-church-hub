create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

insert into public.user_roles (user_id, role)
values ('a4c5712c-2c66-4d57-8a83-640845b09dfa', 'admin')
on conflict (user_id, role) do nothing;

-- Announcements
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index announcements_published_at_idx on public.announcements (published_at desc, id);
grant select on public.announcements to anon;
grant select, insert, update, delete on public.announcements to authenticated;
grant all on public.announcements to service_role;
alter table public.announcements enable row level security;
create policy "Public reads published announcements" on public.announcements
  for select to anon using (published);
create policy "Signed-in reads announcements" on public.announcements
  for select to authenticated using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert announcements" on public.announcements
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update announcements" on public.announcements
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete announcements" on public.announcements
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- Events
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default 'celebration',
  starts_at timestamptz not null,
  all_day boolean not null default false,
  location text not null default '',
  image_url text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index events_starts_at_idx on public.events (starts_at, id);
grant select on public.events to anon;
grant select, insert, update, delete on public.events to authenticated;
grant all on public.events to service_role;
alter table public.events enable row level security;
create policy "Public reads published events" on public.events
  for select to anon using (published);
create policy "Signed-in reads events" on public.events
  for select to authenticated using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert events" on public.events
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update events" on public.events
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete events" on public.events
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- Service schedule
create table public.service_schedules (
  id uuid primary key default gen_random_uuid(),
  service_name text not null,
  day_label text not null default '',
  time_label text not null default '',
  notes text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index service_schedules_sort_idx on public.service_schedules (sort_order, id);
grant select on public.service_schedules to anon;
grant select, insert, update, delete on public.service_schedules to authenticated;
grant all on public.service_schedules to service_role;
alter table public.service_schedules enable row level security;
create policy "Public reads schedules" on public.service_schedules
  for select to anon using (true);
create policy "Signed-in reads schedules" on public.service_schedules
  for select to authenticated using (true);
create policy "Admins insert schedules" on public.service_schedules
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update schedules" on public.service_schedules
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete schedules" on public.service_schedules
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- Editable website text
create table public.site_content (
  key text primary key,
  value_en text not null default '',
  value_ti text not null default '',
  value_sv text not null default '',
  updated_at timestamptz not null default now()
);
grant select on public.site_content to anon;
grant select, insert, update, delete on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;
create policy "Public reads content" on public.site_content
  for select to anon using (true);
create policy "Signed-in reads content" on public.site_content
  for select to authenticated using (true);
create policy "Admins insert content" on public.site_content
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update content" on public.site_content
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete content" on public.site_content
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- Private submissions
create table public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  application text not null default '',
  status text not null default 'pending',
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index membership_applications_created_idx on public.membership_applications (created_at desc, id);

create table public.volunteer_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null default '',
  interests text[] not null default '{}',
  availability text not null default '',
  skills text not null default '',
  status text not null default 'pending',
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index volunteer_applications_created_idx on public.volunteer_applications (created_at desc, id);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  status text not null default 'pending',
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index contact_messages_created_idx on public.contact_messages (created_at desc, id);

grant select, update, delete on public.membership_applications, public.volunteer_applications, public.contact_messages to authenticated;
grant all on public.membership_applications, public.volunteer_applications, public.contact_messages to service_role;
alter table public.membership_applications enable row level security;
alter table public.volunteer_applications enable row level security;
alter table public.contact_messages enable row level security;

create policy "Admins read membership applications" on public.membership_applications
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update membership applications" on public.membership_applications
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete membership applications" on public.membership_applications
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins read volunteer applications" on public.volunteer_applications
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update volunteer applications" on public.volunteer_applications
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete volunteer applications" on public.volunteer_applications
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins read contact messages" on public.contact_messages
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update contact messages" on public.contact_messages
  for update to authenticated using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete contact messages" on public.contact_messages
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- Placeholder starting rows (clearly marked; to be replaced by the church)
insert into public.service_schedules (service_name, day_label, time_label, notes, sort_order) values
  ('Divine Liturgy (Kidase)', 'To be confirmed', 'To be confirmed', 'Placeholder – schedule not yet verified', 1),
  ('Prayer service', 'To be confirmed', 'To be confirmed', 'Placeholder – schedule not yet verified', 2),
  ('Religious education', 'To be confirmed', 'To be confirmed', 'Placeholder – schedule not yet verified', 3);

insert into public.announcements (title, body) values
  ('Welcome to our new website', 'This is a placeholder announcement. Church administrators can replace it from the administration area.');

insert into public.events (title, description, category, starts_at, all_day, location) values
  ('Gena (Nativity of Christ)', 'Placeholder – service times and details to be confirmed by the church.', 'celebration', '2027-01-07 12:00:00+00', true, 'Location to be confirmed'),
  ('Timkat (Epiphany)', 'Placeholder – service times and details to be confirmed by the church.', 'celebration', '2027-01-19 12:00:00+00', true, 'Location to be confirmed'),
  ('Fasika (Easter)', 'Placeholder – service times and details to be confirmed by the church.', 'celebration', '2027-05-02 12:00:00+00', true, 'Location to be confirmed');