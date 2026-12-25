import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, expect, test } from "vitest";
import { getMenu, menuRows } from "@/server/cafe/menu";

// Runs the real database files in a small PostgreSQL inside the test, so no account or internet is needed.
const db = new PGlite();
const manager = "00000000-0000-0000-0000-000000000001";
const stranger = "00000000-0000-0000-0000-000000000002";
const sql = (path: string) => readFileSync(new URL(`../../supabase/${path}`, import.meta.url), "utf8");

beforeAll(async () => {
  // The parts Supabase provides, including its habit of giving visitors access to new tables.
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.user', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated;
  `);
  await db.exec(sql("migrations/0001_cafe.sql"));
  await db.exec(sql("seed.sql"));
  await db.exec(`
    insert into auth.users values ('${manager}'), ('${stranger}');
    insert into public.managers (user_id) values ('${manager}');
    insert into public.menu_items (slug, category_id, name)
      select 'secret-bun', id, 'Secret Bun' from public.categories where slug = 'buns-and-pastries';
  `);
}, 60_000);

beforeEach(async () => {
  await db.exec("reset role");
});

async function become(role: "anon" | "authenticated" | "service_role", user = "") {
  await db.exec(`select set_config('test.user', '${user}', false); set role ${role};`);
}

const slugs = async () => (await db.query<{ slug: string }>("select slug from menu_items")).rows.map((row) => row.slug);

test("the database starts with the same menu as the file", async () => {
  await become("anon");
  const { rows } = await db.query(`
    select slug, name, image_path as image, image_position as "imagePosition", (
      select json_agg(json_build_object(
        'slug', slug, 'name', name, 'description', description, 'priceCents', price_cents,
        'ingredients', ingredients, 'allergens', allergens, 'temperatures', temperatures,
        'sweetness', sweetness, 'caffeine', caffeine, 'assistantNotes', assistant_notes, 'featuredRank', featured_rank,
        'image', image_path, 'soldOutOn', sold_out_on
      ) order by sort_order)
      from menu_items where category_id = categories.id
    ) as items
    from categories order by sort_order`);
  expect(menuRows.parse(rows)).toEqual(await getMenu());
});

test("running the starting data again changes nothing", async () => {
  await db.exec("update menu_items set price_cents = 199 where slug = 'espresso'");
  await db.exec(sql("seed.sql"));
  const { rows } = await db.query("select price_cents from menu_items where slug = 'espresso'");
  expect(rows).toEqual([{ price_cents: 199 }]);
  expect(await slugs()).toHaveLength(25);
});

test.each([
  ["a visitor", "anon", ""],
  ["someone signed in who is not a manager", "authenticated", stranger],
] as const)("%s sees only published items and can’t change anything", async (_, role, user) => {
  await become(role, user);
  expect(await slugs()).toHaveLength(24);
  expect(await slugs()).not.toContain("secret-bun");

  // Without permission, a change is either refused or finds no rows.
  const change = async (query: string) => (await db.query(query).catch(() => ({ affectedRows: 0 }))).affectedRows;
  expect(await change("update menu_items set price_cents = 1")).toBe(0);
  expect(await change("update opening_hours set is_closed = true")).toBe(0);
  expect(await change("insert into menu_items (slug, category_id, name) select 'x', id, 'X' from categories")).toBe(0);
  expect(await change(`insert into managers values ('${stranger}')`)).toBe(0);
  expect(await change("delete from menu_items")).toBe(0);
  await expect(db.query("select * from chat_usage")).rejects.toThrow("permission denied");
});

test("a manager sees and changes every item, but can’t delete or add managers", async () => {
  await become("authenticated", manager);
  expect(await slugs()).toContain("secret-bun");
  const changed = await db.query("update menu_items set sold_out_on = '2026-12-25' where slug = 'mocha'");
  expect(changed.affectedRows).toBe(1);
  await db.query(`insert into opening_hours values (7, '08:00', '18:00')
    on conflict (weekday) do update set opens_at = excluded.opens_at, closes_at = excluded.closes_at`);

  await expect(db.query("delete from menu_items")).rejects.toThrow("permission denied");
  await expect(db.query(`insert into managers values ('${stranger}')`)).rejects.toThrow("permission denied");
  await expect(db.query("select * from chat_usage")).rejects.toThrow("permission denied");
});

test("an unfinished item can’t be published, and wrong values are refused", async () => {
  await become("authenticated", manager);
  await expect(db.query("update menu_items set is_published = true where slug = 'secret-bun'")).rejects.toThrow("ready_to_publish");
  await expect(db.query("update menu_items set price_cents = -5 where slug = 'mocha'")).rejects.toThrow("price_cents");
  await expect(db.query("update opening_hours set closes_at = '06:00' where weekday = 1")).rejects.toThrow("check constraint");
});

test("the backend can count chat questions", async () => {
  await become("service_role");
  await db.query("insert into chat_usage values ('everyone', now(), 1)");
  expect((await db.query("delete from chat_usage")).affectedRows).toBe(1);
});
