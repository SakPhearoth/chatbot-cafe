import "server-only";

const limit = 10;
const windowMs = 15 * 60 * 1000;
const visitors = new Map<string, { count: number; endsAt: number }>();

/**
 * Counts a sign-in attempt, and says whether it may go ahead.
 * shortcut: counted in this server's memory, use a shared count if the site runs on several servers. Supabase has its own limit behind it.
 */
export function allowAttempt(request: Request, now = Date.now()): boolean {
  for (const [key, { endsAt }] of visitors) if (endsAt <= now) visitors.delete(key);

  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const visitor = visitors.get(address) ?? { count: 0, endsAt: now + windowMs };
  visitor.count += 1;
  visitors.set(address, visitor);
  return visitor.count <= limit;
}
