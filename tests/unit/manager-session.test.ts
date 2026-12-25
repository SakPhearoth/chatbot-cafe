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

import { DELETE, POST } from "@/app/api/manager/session/route";
import { checkManager, connectAsVisitor } from "@/server/auth/manager";

const people = { "manager@test.dev": "id-manager", "guest@test.dev": "id-guest" };
let supabase: "working" | "down" | "session ended";
const requests = vi.fn();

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
  return new Response(null, { status: 204 });
});

let visitor = 0;
beforeEach(() => {
  jar.clear();
  requests.mockClear();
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
