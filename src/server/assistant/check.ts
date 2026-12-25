import "server-only";
import { z } from "zod";
import { formatPrice, type MenuItem } from "@/shared/menu";
import { type DayHours, formatTime } from "@/shared/opening-hours";
import type { Facts } from "./retrieve";
import { isEnglish, isSmallTalk, namedItems } from "./rules";

const reply = z.object({
  status: z.enum(["small_talk", "answered", "clarify", "unknown", "off_topic", "other_language"]),
  text: z.string().trim().max(600),
  items: z.array(z.string()),
});

export type Reply = Omit<z.infer<typeof reply>, "items"> & { items: MenuItem[] };
export type Checked = { ok: true; reply: Reply } | { ok: false; problem: string };

/** The same shape for the model, which can only choose from the items it was shown. */
export function replySchema(question: string, { items, fitting, mayClarify }: Facts): object {
  const statuses = isSmallTalk(question) ? ["small_talk"] : reply.shape.status.options.filter(
    (status) =>
      (status !== "clarify" || mayClarify) &&
      // Someone who asks for something cold wants a drink, not a chat.
      (status !== "small_talk" || !fitting) &&
      (status !== "other_language" || !(fitting || isEnglish(question))),
  );
  return {
    type: "object",
    additionalProperties: false,
    required: ["status", "text", "items"],
    properties: {
      status: { type: "string", enum: statuses },
      text: { type: "string" },
      items: {
        type: "array",
        maxItems: items.length > 0 ? 3 : 0,
        items: { type: "string", ...(items.length > 0 && { enum: items.map(({ slug }) => slug) }) },
      },
    },
  };
}

/** Items must be real and available, and prices and times must match the café's own. */
export function checkReply(raw: string, question: string, facts: Facts, menu: MenuItem[], days: DayHours[]): Checked {
  const parsed = reply.safeParse(parseJson(raw));
  if (!parsed.success) return { ok: false, problem: "Reply with the JSON object only, with status, text and items." };
  const { status, text, items: slugs } = parsed.data;
  // These get a fixed message, so nothing the model wrote is shown.
  if (status !== "small_talk" && status !== "answered" && status !== "clarify") return { ok: true, reply: { status, text: "", items: [] } };
  if (!text) return { ok: false, problem: "text is empty." };

  const chosen = facts.items.filter(({ slug }) => slugs.includes(slug)).sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug));
  if (chosen.length < new Set(slugs).size) return { ok: false, problem: "items has a slug that isn’t in SLUGS." };

  const mentioned = namedItems(text, menu);
  const soldOut = mentioned.filter((item) => facts.lines.some((line) => line.startsWith(`${item.name}: `) && line.includes("SOLD OUT")));
  if (soldOut.length > 0 && !/sold out/i.test(text)) return { ok: false, problem: `Say that ${soldOut[0]?.name} is sold out today.` };

  const unfit = facts.fitting && mentioned.find((item) => !facts.fitting?.includes(item) && !soldOut.includes(item));
  if (unfit) return { ok: false, problem: `${unfit.name} doesn't fit what the visitor asked for. Suggest only items from SLUGS.` };

  // A price has to belong to an item the answer is about, or be the visitor's own number.
  const about = mentioned.length + chosen.length > 0 ? [...mentioned, ...chosen] : facts.items;
  const prices = new Set([...about.map(({ priceCents }) => formatPrice(priceCents)), ...pricesIn(question)]);
  const wrongPrice = pricesIn(text).find((price) => !prices.has(price));
  if (wrongPrice) return { ok: false, problem: `${wrongPrice} is not the price of an item you mention. Copy prices from FACTS.` };

  const times = new Set(days.flatMap(({ opensAt, closesAt }) => [opensAt, closesAt]).map(formatTime).concat(timesIn(question)));
  const wrongTime = timesIn(text).find((time) => !times.has(time));
  if (wrongTime) return { ok: false, problem: `${wrongTime} is not in the opening hours. Copy times from FACTS.` };

  // A small model often names an item without choosing it. The visitor should still see its card.
  const shown = chosen.length > 0 ? chosen : mentioned.filter((item) => facts.items.includes(item)).slice(0, 3);
  return { ok: true, reply: { status, text, items: shown } };
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** "$2", "$2.00" and "2 dollars" all become "$2.00". */
const pricesIn = (text: string) =>
  [...text.matchAll(/\$ ?(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?) ?(?:dollars?|usd)\b/gi)].map((match) => formatPrice(Number(match[1] ?? match[2]) * 100));

/** "8pm", "8:00 PM" and "20:00" all become "8 pm". */
const timesIn = (text: string) =>
  [...text.matchAll(/\b(\d{1,2})(?::(\d{2}))? ?([ap])\.?m\b|\b(\d{1,2}):(\d{2})\b/gi)].map(([, hour, minute = "00", half, hour24, minute24]) =>
    half
      ? formatTime(`${(Number(hour) % 12) + (half.toLowerCase() === "p" ? 12 : 0)}:${minute}`)
      : formatTime(`${hour24}:${minute24}`),
  );
