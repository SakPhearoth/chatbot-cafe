import "server-only";
import { chatMessages } from "@content/chatbot-messages";
import { getFaq } from "@/server/cafe/faq";
import { getHours } from "@/server/cafe/hours";
import { getMenu } from "@/server/cafe/menu";
import type { ChatAnswer, ChatRequest } from "@/shared/chat";
import { checkReply, type Reply, replySchema } from "./check";
import { askModel, AssistantUnavailable } from "./model";
import { writePrompt } from "./prompt";
import { retrieve } from "./retrieve";
import { answerAllergyQuestion, isOtherScript } from "./rules";

const timeLimitMs = 30_000;
const maxWaiting = 3;

/** Runs the steps in order: fixed rules, café facts, the model, then the check. */
export async function answerQuestion({ question, history, lastItems }: ChatRequest, now = new Date()): Promise<ChatAnswer> {
  if (isOtherScript(question)) return fixedAnswer("other_language");

  const [menu, days, faq] = await Promise.all([getMenu(), getHours(), getFaq()]);
  const items = menu.flatMap((group) => group.items);
  const allergyAnswer = answerAllergyQuestion(question, items, lastItems);
  if (allergyAnswer) return allergyAnswer;

  const previousQuestion = history.findLast(({ from }) => from === "visitor")?.text ?? "";
  const facts = retrieve(question, { menu, days, faq }, lastItems, previousQuestion, now);
  const messages = writePrompt(question, history, facts);

  return inTurn(async () => {
    const signal = AbortSignal.timeout(timeLimitMs);
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      const raw = await askModel(messages, replySchema(question, facts), signal);
      const checked = checkReply(raw, question, facts, items, days);
      if (checked.ok) return finish(checked.reply);
      messages.push({ role: "assistant", content: raw }, { role: "user", content: `That reply can’t be shown. ${checked.problem} Answer again.` });
    }
    return fixedAnswer("unknown");
  });
}

function finish({ status, text, items }: Reply): ChatAnswer {
  if (status !== "small_talk" && status !== "answered" && status !== "clarify") return fixedAnswer(status);
  return {
    status,
    text,
    items: items.map(({ slug, category, name, description, priceCents, image }) => ({ slug, category, name, description, priceCents, image })),
    notice: /allerg|\b(dairy|gluten|nut|lactose)[- ]free\b|\bvegan\b/i.test(text) ? chatMessages.allergyNotice : null,
    links: [],
  };
}

function fixedAnswer(status: "unknown" | "off_topic" | "other_language"): ChatAnswer {
  const answer = {
    unknown: { text: chatMessages.unknown, links: ["email"] },
    off_topic: { text: chatMessages.offTopic, links: [] },
    other_language: { text: chatMessages.otherLanguage, links: ["menu", "faq"] },
  } satisfies Record<string, Pick<ChatAnswer, "text" | "links">>;
  return { status, items: [], notice: null, ...answer[status] };
}

let waiting = 0;
let last: Promise<unknown> = Promise.resolve();

/** The computer answers one question at a time. A few more may wait, the rest hear that the assistant is busy. */
async function inTurn<T>(work: () => Promise<T>): Promise<T> {
  if (waiting > maxWaiting) throw new AssistantUnavailable("Too many questions are waiting");
  waiting += 1;
  const mine = last.then(work, work);
  last = mine.catch(() => undefined);
  try {
    return await mine;
  } finally {
    waiting -= 1;
  }
}
