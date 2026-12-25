import { z } from "zod";
import { chatMessages } from "@content/chatbot-messages";
import { apiError, endpoint } from "@/server/api";
import { answerQuestion } from "@/server/assistant/answer";
import { AssistantUnavailable } from "@/server/assistant/model";
import { createLimit, visitorAddress } from "@/server/limit";
import { type ChatRequest, maxEarlierMessages, maxMessageLength, maxQuestionLength } from "@/shared/chat";

const perVisitor = createLimit(10, 10 * 60 * 1000);
const wholeSite = createLimit(200, 24 * 60 * 60 * 1000);

const input: z.ZodType<ChatRequest> = z.object({
  question: z.string().trim().min(1, "Write a question first.").max(maxQuestionLength, `Keep your question under ${maxQuestionLength} characters.`),
  history: z
    .array(z.object({ from: z.enum(["visitor", "assistant"]), text: z.string().max(maxMessageLength) }))
    .max(maxEarlierMessages),
  lastItems: z.array(z.string().max(100)).max(10),
});

export const POST = endpoint(async (request) => {
  const body = input.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    const { fieldErrors } = z.flattenError(body.error);
    return apiError("invalid_input", fieldErrors.question?.[0] ?? "This question couldn’t be read.", fieldErrors);
  }

  const wait = perVisitor(visitorAddress(request)) || wholeSite("everyone");
  if (wait > 0) {
    const minutes = Math.ceil(wait / 60_000);
    const when = minutes > 60 ? "tomorrow" : `in ${minutes} minute${minutes === 1 ? "" : "s"}`;
    return apiError("too_many_requests", `That’s the question limit for now. Please try again ${when}. You can find most answers in our menu and FAQ.`);
  }

  try {
    return Response.json(await answerQuestion(body.data));
  } catch (error) {
    if (!(error instanceof AssistantUnavailable)) throw error;
    // The reason only. Questions and answers are never logged.
    console.error(error.message, error.cause ?? "");
    return apiError("assistant_unavailable", chatMessages.unavailable);
  }
});
