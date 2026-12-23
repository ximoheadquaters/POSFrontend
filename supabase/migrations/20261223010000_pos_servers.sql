-- One row per client that has a separate POS cloud. The app finds a server by its store code.
create table public.pos_servers (
  code text primary key check (code ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$' and code <> 'shared'),
  url text not null check (url ~ '^https?://[^/]+/api/v1$'),
  -- Encrypted by the website server. The key is not in this database.
  token_encrypted text not null,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.pos_servers enable row level security;

create policy pos_servers_admin on public.pos_servers for all to authenticated
  using (public.has_role('super_admin'))
  with check (public.has_role('super_admin'));

revoke all on public.pos_servers from anon, authenticated;
grant select, insert, update, delete on public.pos_servers to authenticated;

-- Public, because a new device has no login yet. It returns the address and nothing else.
create function public.pos_server_url(store_code text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select url from public.pos_servers where code = lower(store_code);
$$;

revoke all on function public.pos_server_url(text) from public;
grant execute on function public.pos_server_url(text) to anon, authenticated;
