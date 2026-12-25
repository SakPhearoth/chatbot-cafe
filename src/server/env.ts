import "server-only";
import { z } from "zod";

const dataSource = z.discriminatedUnion("DATA_SOURCE", [
  z.object({ DATA_SOURCE: z.literal("file") }),
  z.object({
    DATA_SOURCE: z.literal("supabase"),
    SUPABASE_URL: z.url(),
    SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  }),
]);

// Without an address and a model, the chat says that the assistant is taking a break.
const assistant = z.object({
  CHAT_ENABLED: z.enum(["true", "false"]).default("true"),
  LLM_BASE_URL: z.url().optional(),
  LLM_MODEL: z.string().optional(),
  LLM_API_KEY: z.string().optional(),
});

const filledIn = Object.fromEntries(Object.entries(process.env).filter(([, value]) => value));
const result = dataSource.and(assistant).safeParse({ DATA_SOURCE: "file", ...filledIn });
if (!result.success) {
  throw new Error(`Check the settings in .env.local:\n${z.prettifyError(result.error)}`);
}

export const env = result.data;
