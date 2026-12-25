import "server-only";
import { z } from "zod";
import { env } from "@/server/env";
import type { ModelMessage } from "./prompt";

/** The model is off, slow, busy or switched off. */
export class AssistantUnavailable extends Error {}

const completion = z.object({ choices: z.tuple([z.object({ message: z.object({ content: z.string() }) })], z.unknown()) });

/** The only place that calls the AI. Works with Ollama and any service that accepts the same request format. */
export async function askModel(messages: ModelMessage[], schema: object, signal: AbortSignal): Promise<string> {
  if (env.CHAT_ENABLED === "false" || !env.LLM_BASE_URL || !env.LLM_MODEL) {
    throw new AssistantUnavailable("The assistant is switched off in the settings");
  }
  try {
    signal.throwIfAborted();
    const timeout = new Promise<never>((_, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true }));
    // The visitor stops waiting at the timeout, but the call goes on: cancelling it would also cancel a model that is still loading.
    return await Promise.race([call(messages, schema), timeout]);
  } catch (error) {
    throw new AssistantUnavailable("The model didn’t answer", { cause: error });
  }
}

async function call(messages: ModelMessage[], schema: object): Promise<string> {
  const response = await fetch(`${env.LLM_BASE_URL?.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(env.LLM_API_KEY && { Authorization: `Bearer ${env.LLM_API_KEY}` }),
    },
    body: JSON.stringify({
      model: env.LLM_MODEL,
      messages,
      temperature: 0,
      max_tokens: 400,
      reasoning_effort: "none",
      response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema } },
    }),
    signal: AbortSignal.timeout(180_000),
  });
  if (!response.ok) throw new Error(`The model answered ${response.status}`);
  return completion.parse(await response.json()).choices[0].message.content;
}
