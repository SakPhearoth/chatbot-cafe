import "server-only";
import { z } from "zod";

const settings = z.discriminatedUnion("DATA_SOURCE", [
  z.object({ DATA_SOURCE: z.literal("file") }),
  z.object({
    DATA_SOURCE: z.literal("supabase"),
    SUPABASE_URL: z.url(),
    SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  }),
]);

const result = settings.safeParse({ ...process.env, DATA_SOURCE: process.env.DATA_SOURCE || "file" });
if (!result.success) {
  throw new Error(`Check the settings in .env.local:\n${z.prettifyError(result.error)}`);
}

export const env = result.data;
