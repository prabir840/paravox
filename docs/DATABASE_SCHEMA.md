# DATABASE_SCHEMA.md: PARAVOX

Supabase PostgreSQL design. Companion to `ARCHITECTURE.md`.

The SQL blocks below run in order. Put them in `supabase/migrations/`, adding each table in the phase that needs it. Never edit a migration after it has been applied.

## 1. Conventions

- UUID primary keys; timestamps are `timestamptz` (UTC).
- Single owner. Vault records carry `owner_id`.
- `folder_id = null` means the vault root.
- Visibility defaults to `private`. On folders and albums it never changes the visibility of items.
- RLS is on for every table with no policies. Only server code, using the secret key, reads or writes.
- Files are never stored in the database, only references.

## 2. Relationships

```text
owners ─┬─ folders ──(parent_folder_id)── folders
        │     ├─< media
        │     ├─< albums ─< media
        │     ├─< documents
        │     ├─< notes ─< note_versions
        │     └─< passwords ─< password_versions
        └─ vault_settings

media ─< share_links
folders.cover_media_id ─> media
albums.cover_media_id  ─> media
```

## 3. Core tables

```sql
create type visibility as enum ('private', 'public');
create type media_kind as enum ('picture', 'video');
create type item_status as enum ('pending', 'ready', 'deleting');

create table owners (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  singleton boolean not null default true unique check (singleton),
  created_at timestamptz not null default now()
);
insert into owners (display_name) values ('Prabir');

create table folders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners(id),
  parent_folder_id uuid,
  name text not null check (length(trim(name)) between 1 and 255),
  description text,
  cover_media_id uuid,
  cover_blob_path text,
  cover_size_bytes bigint check (cover_size_bytes >= 0),
  visibility visibility not null default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, id),
  check (parent_folder_id is null or parent_folder_id <> id),
  check (num_nonnulls(cover_media_id, cover_blob_path) <= 1),
  foreign key (owner_id, parent_folder_id)
    references folders(owner_id, id) on delete restrict
);
create unique index folders_root_name on folders (owner_id, lower(name))
  where parent_folder_id is null;
create unique index folders_child_name on folders (owner_id, parent_folder_id, lower(name))
  where parent_folder_id is not null;
create index folders_owner on folders (owner_id);
create index folders_parent on folders (parent_folder_id);

create table albums (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners(id),
  folder_id uuid references folders(id) on delete restrict,
  name text not null check (length(trim(name)) between 1 and 255),
  description text,
  cover_media_id uuid,
  visibility visibility not null default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index albums_folder on albums (folder_id);

create table media (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners(id),
  kind media_kind not null,
  folder_id uuid references folders(id) on delete restrict,
  album_id uuid references albums(id) on delete set null,
  blob_path text not null unique,
  original_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  visibility visibility not null default 'private',
  status item_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (album_id is null or kind = 'picture')
);
create index media_folder on media (folder_id);
create index media_album on media (album_id);
create index media_kind_created on media (kind, created_at desc);

alter table folders add foreign key (cover_media_id) references media(id) on delete set null;
alter table albums add foreign key (cover_media_id) references media(id) on delete set null;

create table documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners(id),
  folder_id uuid references folders(id) on delete restrict,
  drive_file_id text unique,
  drive_permission_id text,
  original_name text not null,
  extension text,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  visibility visibility not null default 'private',
  status item_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'ready' or drive_file_id is not null)
);
create index documents_folder on documents (folder_id);

create table share_links (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references media(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index share_links_media on share_links (media_id);
```

`share_links` covers Blob media only. Public documents use a Google Drive permission, recorded in `drive_permission_id`.

## 4. Notes and credentials

Encrypted values are stored as text: `base64(iv).base64(tag).base64(ciphertext)`.

```sql
create table notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners(id),
  folder_id uuid references folders(id) on delete restrict,
  title text not null,
  content text not null default '',
  version_no integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notes_folder on notes (folder_id);

create table note_versions (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references notes(id) on delete cascade,
  slot smallint not null check (slot in (1, 2)),
  title text not null,
  content text not null,
  saved_at timestamptz not null,
  unique (note_id, slot)
);

create table passwords (
  id uuid primary key,  -- generated by the app before encryption
  owner_id uuid not null references owners(id),
  folder_id uuid references folders(id) on delete restrict,
  website_name text not null,
  website_url text,
  category text,
  username_enc text not null,
  password_enc text not null,
  key_version integer not null default 1,
  version_no integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table password_versions (
  id uuid primary key default gen_random_uuid(),
  password_id uuid not null references passwords(id) on delete cascade,
  slot smallint not null check (slot in (1, 2)),
  username_enc text not null,
  password_enc text not null,
  key_version integer not null,
  saved_at timestamptz not null,
  unique (password_id, slot)
);
```

**Encryption binding:** the additional authenticated data is the credential id (`passwords.id`) plus the field name. History rows use the same credential id, so ciphertext can move between current and history without re-encryption.

## 5. Security and operations tables

```sql
create table sessions (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  config_fingerprint text not null,
  expires_at timestamptz not null,
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table login_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  step smallint not null check (step in (1, 2)),
  success boolean not null,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);
create index login_attempts_ip on login_attempts (ip_hash, created_at desc);

create table security_events (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  ip_hash text,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table vault_settings (
  owner_id uuid not null references owners(id),
  key text not null,
  value text not null,
  is_encrypted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner_id, key)
);

create table activity_log (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  item_type text not null,
  item_id uuid,
  created_at timestamptz not null default now()
);
create index activity_log_created on activity_log (created_at desc);

create table monitoring_snapshots (
  id uuid primary key default gen_random_uuid(),
  collected_at timestamptz not null default now(),
  metrics jsonb not null
);
create index monitoring_collected on monitoring_snapshots (collected_at desc);

create table ai_analyses (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  model text not null,
  result text not null,
  usage jsonb,
  created_at timestamptz not null default now()
);

create table daily_reports (
  id uuid primary key default gen_random_uuid(),
  report_date date not null,
  type text not null check (type in ('daily', 'weekly')),
  status text not null check (status in ('claimed', 'sent', 'failed')),
  content jsonb,
  created_at timestamptz not null default now(),
  unique (report_date, type)
);

create table email_logs (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references daily_reports(id) on delete set null,
  kind text not null,
  provider_message_id text,
  status text not null,
  error text,
  created_at timestamptz not null default now()
);

create table heartbeat (
  job_name text primary key,
  last_success_at timestamptz,
  last_failure_at timestamptz,
  last_error text
);

create table request_metrics (
  id uuid primary key default gen_random_uuid(),
  route text not null,  -- route pattern, never a full URL
  status_code smallint not null,
  duration_ms integer not null,
  created_at timestamptz not null default now()
);
create index request_metrics_created on request_metrics (created_at desc);

create table backup_logs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('database', 'media', 'documents')),
  status text not null check (status in ('running', 'success', 'failed')),
  size_bytes bigint,
  checksum text,
  verified_at timestamptz,
  error text,
  created_at timestamptz not null default now(),
  check (status <> 'success' or verified_at is not null)
);
```

The PRD's `folder_items` table is intentionally omitted: each item has a direct `folder_id`, so the database can enforce it.

## 6. Functions and triggers

```sql
-- Reject circular folder moves
create function check_folder_cycle() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.parent_folder_id is null then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended('paravox:folders_tree', 0));
  if exists (
    with recursive chain as (
      select id, parent_folder_id from folders where id = new.parent_folder_id
      union
      select f.id, f.parent_folder_id from folders f
      join chain c on f.id = c.parent_folder_id
    )
    select 1 from chain where id = new.id
  ) then
    raise exception 'folder_cycle';
  end if;
  return new;
end $$;

create trigger folders_no_cycle
before insert or update of owner_id, parent_folder_id on folders
for each row execute function check_folder_cycle();

-- Keep updated_at current
create function touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['folders','albums','media','documents','notes','passwords','vault_settings']
  loop
    execute format(
      'create trigger %I before update on %I for each row execute function touch_updated_at()',
      t || '_touch', t);
  end loop;
end $$;

-- Save a note and rotate history
create function update_note(p_id uuid, p_expected integer, p_title text, p_content text)
returns integer language plpgsql set search_path = public as $$
declare cur notes;
begin
  select * into cur from notes where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  if cur.version_no <> p_expected then raise exception 'version_conflict'; end if;

  delete from note_versions where note_id = p_id and slot = 2;
  update note_versions set slot = 2 where note_id = p_id and slot = 1;
  insert into note_versions (note_id, slot, title, content, saved_at)
  values (p_id, 1, cur.title, cur.content, cur.updated_at);

  update notes set title = p_title, content = p_content, version_no = cur.version_no + 1
  where id = p_id;
  return cur.version_no + 1;
end $$;

create function restore_note(p_id uuid, p_expected integer, p_slot smallint)
returns integer language plpgsql set search_path = public as $$
declare old note_versions;
begin
  perform 1 from notes where id = p_id for update;
  select * into old from note_versions where note_id = p_id and slot = p_slot;
  if not found then raise exception 'not_found'; end if;
  return update_note(p_id, p_expected, old.title, old.content);
end $$;

-- Save a credential and rotate history
create function update_password(
  p_id uuid, p_expected integer, p_username_enc text, p_password_enc text, p_key_version integer)
returns integer language plpgsql set search_path = public as $$
declare cur passwords;
begin
  select * into cur from passwords where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  if cur.version_no <> p_expected then raise exception 'version_conflict'; end if;

  delete from password_versions where password_id = p_id and slot = 2;
  update password_versions set slot = 2 where password_id = p_id and slot = 1;
  insert into password_versions
    (password_id, slot, username_enc, password_enc, key_version, saved_at)
  values (p_id, 1, cur.username_enc, cur.password_enc, cur.key_version, cur.updated_at);

  update passwords set username_enc = p_username_enc, password_enc = p_password_enc,
    key_version = p_key_version, version_no = cur.version_no + 1
  where id = p_id;
  return cur.version_no + 1;
end $$;

create function restore_password(p_id uuid, p_expected integer, p_slot smallint)
returns integer language plpgsql set search_path = public as $$
declare old password_versions;
begin
  perform 1 from passwords where id = p_id for update;
  select * into old from password_versions where password_id = p_id and slot = p_slot;
  if not found then raise exception 'not_found'; end if;
  return update_password(p_id, p_expected, old.username_enc, old.password_enc, old.key_version);
end $$;
```

Editing only a website name, URL, category or folder is a plain update and creates no version.

## 7. Access control

Run after all tables and functions exist, and repeat the same statements for any added later.

```sql
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('alter table public.%I enable row level security', t.tablename);
    execute format('revoke all on public.%I from anon, authenticated', t.tablename);
    execute format('grant select, insert, update, delete on public.%I to service_role', t.tablename);
  end loop;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
```

## 8. Migration order

| Phase | Adds |
|---|---|
| 2 | types, `owners`, `sessions`, `login_attempts`, `security_events` |
| 3 | `vault_settings`, `activity_log` |
| 4 | `folders`, cycle and timestamp triggers |
| 5 | `backup_logs` |
| 6 | `media`, `albums`, `share_links`, cover foreign keys |
| 8 | `documents` |
| 9 | `passwords`, `password_versions`, functions |
| 10 | `notes`, `note_versions`, functions |
| 11 | `monitoring_snapshots`, `request_metrics`, `heartbeat` |
| 12 | `ai_analyses` |
| 13 | `daily_reports`, `email_logs` |

When splitting the SQL by phase, create each table's triggers in the same migration as the table, and add the cover foreign keys only once `media` exists.
