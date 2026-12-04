import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  resolve(process.cwd(), "supabase/migrations/20261204000000_folders.sql"),
  "utf8",
);

describe("folders migration", () => {
  it("creates the documented single-owner folder schema without sample folders", () => {
    expect(migration).toMatch(/create type public\.visibility as enum \('private', 'public'\)/i);
    expect(migration).toMatch(/create table public\.owners/i);
    expect(migration).toMatch(/insert into public\.owners \(display_name\)\s*values \('Prabir'\)/i);
    expect(migration).toMatch(/create table public\.folders/i);
    expect(migration).toMatch(/parent_folder_id uuid/i);
    expect(migration).toMatch(/foreign key \(owner_id, parent_folder_id\)[\s\S]*?references public\.folders\(owner_id, id\)/i);
    expect(migration).not.toMatch(/insert into public\.folders/i);
  });

  it("enforces sibling names and folder-tree acyclicity in PostgreSQL", () => {
    expect(migration).toMatch(/create unique index folders_root_name_unique_idx/i);
    expect(migration).toMatch(/create unique index folders_child_name_unique_idx/i);
    expect(migration).toMatch(/create or replace function public\.check_folder_cycle\(\)/i);
    expect(migration).toMatch(/pg_advisory_xact_lock\(hashtextextended\('paravox:folders_tree', 0\)\)/i);
    expect(migration).toMatch(/with recursive ancestors/i);
    expect(migration).toMatch(/errcode = '23514',[\s\S]*?message = 'folder_cycle'/i);
    expect(migration).toMatch(/before insert or update of owner_id, parent_folder_id on public\.folders/i);
  });

  it("keeps database access server-only with RLS and no public policies", () => {
    expect(migration.match(/enable row level security/gi)).toHaveLength(2);
    expect(migration).toMatch(/revoke all on table public\.owners, public\.folders from public, anon, authenticated/i);
    expect(migration).toMatch(/grant select, insert, update, delete on table public\.owners, public\.folders to service_role/i);
    expect(migration).toMatch(/revoke all on function public\.check_folder_cycle\(\) from public, anon, authenticated/i);
    expect(migration).not.toMatch(/create policy/i);
  });
});
