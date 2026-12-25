import { type NextRequest, NextResponse } from "next/server";
import { connect } from "@/server/auth/manager";
import { env } from "@/server/env";

export const config = { matcher: ["/manager/:path*", "/api/manager/:path*"] };

/** Renews an expired sign-in, because pages can't set cookies. It decides nothing: each page and endpoint checks for itself. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (env.DATA_SOURCE === "file") return response;

  const supabase = connect({
    getAll: () => request.cookies.getAll(),
    setAll: (changes, headers) => {
      for (const { name, value } of changes) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of changes) response.cookies.set(name, value, options);
      for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
    },
  });
  await supabase.auth.getSession();
  return response;
}
