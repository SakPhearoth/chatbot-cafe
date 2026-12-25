import { beforeEach, expect, test, vi } from "vitest";

// Plays the part of Supabase and the browser's cookies, so no account or internet is needed.
const { jar } = vi.hoisted(() => {
  process.env.DATA_SOURCE = "supabase";
  process.env.SUPABASE_URL = "https://test.supabase.co";
  process.env.SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
  return { jar: new Map<string, { value: string; httpOnly?: boolean }>() };
});
vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => [...jar].map(([name, { value }]) => ({ name, value })),
    set: (name: string, value: string, options: { maxAge?: number; httpOnly?: boolean }) =>
      options.maxAge === 0 ? jar.delete(name) : jar.set(name, { value, httpOnly: options.httpOnly }),
  }),
}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));
vi.mock("next/server", () => ({ after: vi.fn() }));

import { GET as getHours, PUT as putHours } from "@/app/api/manager/hours/route";
import { PATCH as patchItem } from "@/app/api/manager/items/[id]/route";
import { GET as getItems, POST as postItem } from "@/app/api/manager/items/route";
import { DELETE, POST } from "@/app/api/manager/session/route";
import { revalidateTag } from "next/cache";
import { checkManager, connectAsVisitor } from "@/server/auth/manager";

const people = { "manager@test.dev": "id-manager", "guest@test.dev": "id-guest" };
let supabase: "working" | "down" | "session ended";
const requests = vi.fn();
const changes = vi.fn();

vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
  const url = new URL(input instanceof Request ? input.url : input);
  requests(url.pathname);
  if (supabase === "down") return Response.json({ message: "secret detail" }, { status: 503 });
  const token = new Headers(init?.headers).get("authorization")?.replace("Bearer ", "") ?? "";

  if (url.pathname === "/auth/v1/token") {
    const { email, password } = JSON.parse(String(init?.body));
    const id = Object.entries(people).find(([address]) => address === email)?.[1];
    if (!id || password !== "right") return Response.json({ code: "invalid_credentials", message: "no" }, { status: 400 });
    const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const expires = Math.floor(Date.now() / 1000) + 3600;
    return Response.json({
      access_token: `${part({ alg: "HS256" })}.${part({ sub: id, exp: expires })}.c2ln`,
      refresh_token: "refresh",
      token_type: "bearer",
      expires_in: 3600,
      expires_at: expires,
      user: { id, email },
    });
  }
  const id = token && JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString()).sub;
  if (url.pathname === "/auth/v1/user") {
    if (supabase === "session ended") return Response.json({ code: "session_not_found", message: "no" }, { status: 403 });
    return Response.json({ id, email: Object.entries(people).find((person) => person[1] === id)?.[0] });
  }
  if (url.pathname === "/rest/v1/managers") return Response.json(id === "id-manager" ? [{ user_id: id }] : []);
  if (url.pathname.startsWith("/rest/v1/")) {
    if (init?.method !== "PATCH") return Response.json([]);
    const columns = JSON.parse(String(init.body));
    changes(columns);
    if (columns.is_published) {
      const message = 'new row violates check constraint "ready_to_publish"';
      return Response.json({ code: "23514", message }, { status: 400 });
    }
    return Response.json(savedItem);
  }
  return new Response(null, { status: 204 });
});

const itemId = "7f0c4f0e-6a55-4f0b-9d0a-2f6f3f1f7a11";
const savedItem = {
  id: itemId, categoryId: itemId, name: "Mocha", description: "", priceCents: 310, ingredients: [], allergens: [],
  temperatures: [], sweetness: null, caffeine: null, isPublished: false, featuredRank: null, soldOutOn: null,
};

let visitor = 0;
beforeEach(() => {
  jar.clear();
  requests.mockClear();
  changes.mockClear();
  vi.mocked(revalidateTag).mockClear();
  supabase = "working";
  visitor += 1;
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

function send(method: "POST" | "DELETE", body?: object, origin = "http://cafe.test") {
  const headers = { host: "cafe.test", origin, "x-forwarded-for": `visitor-${visitor}` };
  const request = new Request("http://cafe.test/api/manager/session", { method, headers, body: JSON.stringify(body) });
  return method === "POST" ? POST(request) : DELETE(request);
}
const signIn = (email: string, password = "right") => send("POST", { email, password });
const whoAmI = async () => checkManager(await connectAsVisitor());

test("a manager signs in, with a cookie that page scripts can’t read", async () => {
  expect((await signIn("manager@test.dev")).status).toBe(204);
  expect([...jar.values()].map(({ httpOnly }) => httpOnly)).toEqual([true]);
  expect(await whoAmI()).toEqual({ ok: true, email: "manager@test.dev" });
});

test("a wrong password and an unknown email get the same answer, and no cookie", async () => {
  const wrong = await signIn("manager@test.dev", "wrong");
  const unknown = await signIn("nobody@test.dev");
  expect([wrong.status, unknown.status]).toEqual([401, 401]);
  expect(await wrong.json()).toEqual(await unknown.json());
  expect(jar.size).toBe(0);
});

test("someone with an account who isn’t a manager is signed out again", async () => {
  const response = await signIn("guest@test.dev");
  expect(response.status).toBe(403);
  expect((await response.json()).error.code).toBe("not_allowed");
  expect(jar.size).toBe(0);
});

test("an oversized request is refused before it reaches Supabase", async () => {
  const response = await send("POST", { email: "manager@test.dev", password: "right", padding: "a".repeat(100_000) });
  expect(response.status).toBe(400);
  expect(requests).not.toHaveBeenCalled();
});

test.each(["http://evil.test", "null", "http://cafe.test.evil.test"])("a request from %s never reaches Supabase", async (origin) => {
  expect((await send("POST", { email: "manager@test.dev", password: "right" }, origin)).status).toBe(403);
  expect(requests).not.toHaveBeenCalled();
});

test("missing details are named", async () => {
  const response = await send("POST", { email: "not an email" });
  expect(response.status).toBe(400);
  expect(Object.keys((await response.json()).error.fields)).toEqual(["email", "password"]);
});

test("the eleventh attempt has to wait, even with the right password", async () => {
  for (let attempt = 0; attempt < 10; attempt += 1) await signIn("manager@test.dev", "wrong");
  expect((await signIn("manager@test.dev")).status).toBe(429);
  visitor += 1;
  expect((await signIn("manager@test.dev")).status).toBe(204);
});

test("nobody counts as a manager when signed out, or after Supabase ends the session", async () => {
  expect(await whoAmI()).toEqual({ ok: false, code: "not_signed_in" });
  await signIn("manager@test.dev");
  supabase = "session ended";
  expect(await whoAmI()).toEqual({ ok: false, code: "not_signed_in" });
});

test("when Supabase is down, sign-in fails without showing details, and signing out still works", async () => {
  await signIn("manager@test.dev");
  supabase = "down";
  await expect(whoAmI()).rejects.toThrow();
  expect((await send("DELETE")).status).toBe(204);
  expect(jar.size).toBe(0);

  const response = await signIn("manager@test.dev");
  expect(response.status).toBe(500);
  expect(await response.text()).not.toContain("secret detail");
}, 30_000);

const call = (method: string, body?: object, origin = "http://cafe.test") =>
  new Request("http://cafe.test/api/manager", { method, headers: { host: "cafe.test", origin }, body: JSON.stringify(body) });
const change = (body: object, id = itemId, origin?: string) =>
  patchItem(call("PATCH", body, origin), { params: Promise.resolve({ id }) });

test("signed-out visitors, non-managers and other websites can’t use any editing endpoint", async () => {
  const everything = () =>
    Promise.all([
      getItems(new Request("http://cafe.test")),
      getHours(new Request("http://cafe.test")),
      postItem(call("POST", { name: "Bun", categoryId: itemId })),
      change({ priceCents: 1 }),
      putHours(call("PUT", [])),
    ]);
  expect((await everything()).map(({ status }) => status)).toEqual([401, 401, 401, 401, 401]);

  await signIn("manager@test.dev");
  const cookies = [...jar];
  expect((await change({ priceCents: 1 }, itemId, "http://evil.test")).status).toBe(403);

  // The same sign-in, after this person is taken off the managers table.
  people["manager@test.dev"] = "id-former";
  jar.clear();
  for (const [name, cookie] of cookies) {
    const session = JSON.parse(Buffer.from(cookie.value.replace("base64-", ""), "base64url").toString());
    const [head, body = "", signature] = session.access_token.split(".");
    const claims = { ...JSON.parse(Buffer.from(body, "base64url").toString()), sub: "id-former" };
    session.access_token = [head, Buffer.from(JSON.stringify(claims)).toString("base64url"), signature].join(".");
    jar.set(name, { value: `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}` });
  }
  expect((await everything()).map(({ status }) => status)).toEqual([403, 403, 403, 403, 403]);
  people["manager@test.dev"] = "id-manager";
  expect(changes).not.toHaveBeenCalled();
});

test("a change saves only what was sent, and refreshes the site", async () => {
  await signIn("manager@test.dev");
  vi.useFakeTimers({ now: new Date("2026-12-24T17:30:00Z"), toFake: ["Date"] }); // already the 25th in Cambodia
  const response = await change({ priceCents: 310, soldOutToday: true });
  vi.useRealTimers();
  expect(response.status).toBe(200);
  expect(changes).toHaveBeenCalledExactlyOnceWith({ price_cents: 310, sold_out_on: "2026-12-25" });
  expect(revalidateTag).toHaveBeenCalledWith("cafe-data", "max");
});

test("wrong values and unfinished items are refused with a reason", async () => {
  await signIn("manager@test.dev");
  const wrong = [{}, { priceCents: -5 }, { priceCents: 2.5 }, { allergens: ["mlk"] }, { slug: "new" }, { name: " " }];
  for (const body of wrong) expect((await change(body)).status, JSON.stringify(body)).toBe(400);
  expect((await change({ priceCents: 1 }, "not-an-id")).status).toBe(404);
  expect(changes).not.toHaveBeenCalled();

  const unfinished = await change({ isPublished: true });
  expect(unfinished.status).toBe(400);
  expect((await unfinished.json()).error.message).toContain("at least one ingredient");
  expect(revalidateTag).not.toHaveBeenCalled();
});

test("opening hours need all seven days, and closing after opening", async () => {
  await signIn("manager@test.dev");
  const week = [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({ weekday, opensAt: "07:00", closesAt: "20:00", isClosed: false }));
  const problems = async (days: object[]) => (await (await putHours(call("PUT", days))).json()).error.fields;
  expect(await problems(week.slice(1))).toHaveProperty("week");
  expect(await problems(week.map((day) => ({ ...day, weekday: 1 })))).toHaveProperty("week");
  expect(await problems(week.map((day) => (day.weekday === 3 ? { ...day, closesAt: "06:00" } : day)))).toEqual({
    "2": ["Closing time must be after opening time."],
  });
});
