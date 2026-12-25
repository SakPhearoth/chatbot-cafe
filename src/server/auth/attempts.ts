import "server-only";
import { createLimit, visitorAddress } from "@/server/limit";

const signIn = createLimit(10, 15 * 60 * 1000);

/** Counts a sign-in attempt, and says whether it may go ahead. Supabase has its own limit behind it. */
export function allowAttempt(request: Request, now?: number): boolean {
  return signIn(visitorAddress(request), now) === 0;
}
