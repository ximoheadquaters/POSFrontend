-- Messages from the website's Contact form. Only the website server can add one.
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  email text not null check (char_length(email) between 3 and 254),
  subject text not null check (char_length(subject) between 1 and 200),
  message text not null check (char_length(message) between 1 and 5000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index contact_messages_created_at on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

create policy contact_messages_admin on public.contact_messages for all to authenticated
  using (public.has_role('super_admin'))
  with check (public.has_role('super_admin'));

revoke all on public.contact_messages from anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
-- What the visitor wrote cannot be changed.
grant update (read_at) on public.contact_messages to authenticated;
grant insert on public.contact_messages to service_role;
