create type public.visibility as enum ('private', 'public');

create table public.owners (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (length(btrim(display_name)) between 1 and 255),
  singleton boolean not null default true unique check (singleton),
  created_at timestamptz not null default now()
);

insert into public.owners (display_name)
values ('Prabir');

create table public.folders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.owners(id) on delete restrict,
  parent_folder_id uuid,
  name text not null check (length(btrim(name)) between 1 and 255),
  description text,
  cover_media_id uuid,
  cover_blob_path text,
  cover_size_bytes bigint check (cover_size_bytes >= 0),
  visibility public.visibility not null default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint folders_owner_id_id_key unique (owner_id, id),
  constraint folders_parent_not_self check (parent_folder_id is null or parent_folder_id <> id),
  constraint folders_cover_reference_exclusive check (
    num_nonnulls(cover_media_id, cover_blob_path) <= 1
  ),
  constraint folders_parent_same_owner_fkey
    foreign key (owner_id, parent_folder_id)
    references public.folders(owner_id, id)
    on delete restrict
);

create index folders_owner_id_idx on public.folders (owner_id);
create index folders_parent_folder_id_idx on public.folders (parent_folder_id);

create unique index folders_root_name_unique_idx
  on public.folders (owner_id, lower(name))
  where parent_folder_id is null;

create unique index folders_child_name_unique_idx
  on public.folders (owner_id, parent_folder_id, lower(name))
  where parent_folder_id is not null;

create or replace function public.check_folder_cycle()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if new.parent_folder_id is null then
    return new;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('paravox:folders_tree', 0));

  if exists (
    with recursive ancestors(id, parent_folder_id) as (
      select folder.id, folder.parent_folder_id
      from public.folders as folder
      where folder.id = new.parent_folder_id
        and folder.owner_id = new.owner_id

      union

      select parent.id, parent.parent_folder_id
      from public.folders as parent
      join ancestors as child on parent.id = child.parent_folder_id
      where parent.owner_id = new.owner_id
    )
    select 1
    from ancestors
    where id = new.id
  ) then
    raise exception using
      errcode = '23514',
      message = 'folder_cycle';
  end if;

  return new;
end;
$$;

create trigger folders_prevent_cycle
before insert or update of owner_id, parent_folder_id on public.folders
for each row execute function public.check_folder_cycle();

create or replace function public.touch_folder_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create trigger folders_touch_updated_at
before update on public.folders
for each row execute function public.touch_folder_updated_at();

alter table public.owners enable row level security;
alter table public.folders enable row level security;

revoke all on table public.owners, public.folders from public, anon, authenticated;
grant select, insert, update, delete on table public.owners, public.folders to service_role;

revoke all on type public.visibility from public, anon, authenticated;
grant usage on type public.visibility to service_role;

revoke all on function public.check_folder_cycle() from public, anon, authenticated;
grant execute on function public.check_folder_cycle() to service_role;

revoke all on function public.touch_folder_updated_at() from public, anon, authenticated;
grant execute on function public.touch_folder_updated_at() to service_role;
