import "server-only";
import { type CookieMethodsServer, createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { env } from "@/server/env";

/** Connects to Supabase as the person whose sign-in cookies these are, so the database's own rules apply to them. */
export function connect(cookieMethods: CookieMethodsServer): SupabaseClient {
  if (env.DATA_SOURCE !== "supabase") throw new Error("The manager page needs DATA_SOURCE=supabase in .env.local");
  return createServerClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    cookies: cookieMethods,
    // httpOnly keeps the sign-in out of reach of scripts on the page.
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
    global: { fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(8000) }) },
  });
}

/** The same connection, for pages and API routes. */
export async function connectAsVisitor(): Promise<SupabaseClient> {
  const store = await cookies();
  return connect({
    getAll: () => store.getAll(),
    setAll: (changes) => {
      try {
        for (const { name, value, options } of changes) store.set(name, value, options);
      } catch {
        // Pages can't set cookies. src/proxy.ts has already renewed the sign-in by then.
      }
    },
  });
}

type ManagerCheck = { ok: true; email: string } | { ok: false; code: "not_signed_in" | "not_allowed" };

/** Asks Supabase whether the sign-in still counts, then looks for the person in the managers table. */
export async function checkManager(supabase: SupabaseClient): Promise<ManagerCheck> {
  const { data, error } = await supabase.auth.getUser();
  if (error && !isRefusal(error)) throw error;
  if (!data.user) return { ok: false, code: "not_signed_in" };

  const managers = await supabase.from("managers").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (managers.error) throw managers.error;
  return managers.data ? { ok: true, email: data.user.email ?? "" } : { ok: false, code: "not_allowed" };
}

/** True when Supabase said no. False when it couldn't answer, which says nothing about the person. */
export function isRefusal({ status = 0 }: { status?: number }): boolean {
  return status >= 400 && status < 500 && status !== 429;
}
