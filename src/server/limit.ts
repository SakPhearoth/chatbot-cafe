import "server-only";

/**
 * Counts how often each key is used, and returns the milliseconds to wait, or 0 when it may go ahead.
 * shortcut: counted in this server's memory, use the database's chat_usage table before the site runs on several servers.
 */
export function createLimit(limit: number, windowMs: number) {
  const uses = new Map<string, { count: number; endsAt: number }>();
  return (key: string, now = Date.now()): number => {
    for (const [other, { endsAt }] of uses) if (endsAt <= now) uses.delete(other);
    const use = uses.get(key) ?? { count: 0, endsAt: now + windowMs };
    use.count += 1;
    uses.set(key, use);
    return use.count > limit ? use.endsAt - now : 0;
  };
}

/** shortcut: a visitor can fake this header, use a host that sets it itself (Vercel does) before the site goes online. */
export function visitorAddress(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}
