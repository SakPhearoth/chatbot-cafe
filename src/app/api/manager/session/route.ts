import { z } from "zod";
import { apiError, endpoint } from "@/server/api";
import { allowAttempt } from "@/server/auth/attempts";
import { checkManager, connectAsVisitor, isRefusal } from "@/server/auth/manager";

const credentials = z.object({
  email: z.email("Enter your email address."),
  password: z.string().min(1, "Enter your password.").max(200, "That password is too long."),
});

/** Signs a manager in. */
export const POST = endpoint(async (request) => {
  const input = credentials.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return apiError("invalid_input", "Enter your email and password.", z.flattenError(input.error).fieldErrors);
  }
  if (!allowAttempt(request)) return tooManyAttempts();

  const supabase = await connectAsVisitor();
  const { error } = await supabase.auth.signInWithPassword(input.data);
  if (error?.status === 429) return tooManyAttempts();
  if (error && !isRefusal(error)) throw error;
  if (error) {
    console.warn(`Manager sign-in refused: ${error.code}`);
    return apiError("not_signed_in", "That email or password isn’t right.");
  }

  const manager = await checkManager(supabase);
  if (!manager.ok) {
    await supabase.auth.signOut({ scope: "local" });
    return apiError("not_allowed", "This account isn’t a manager of the café.");
  }
  return new Response(null, { status: 204 });
});

/** Signs out on this device. */
export const DELETE = endpoint(async () => {
  const supabase = await connectAsVisitor();
  await supabase.auth.signOut({ scope: "local" });
  return new Response(null, { status: 204 });
});

function tooManyAttempts() {
  return apiError("too_many_requests", "Too many attempts. Please wait 15 minutes and try again.");
}
