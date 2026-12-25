import type { MenuItem } from "./menu";

export const maxQuestionLength = 300;
export const maxEarlierMessages = 6;
export const maxMessageLength = 1000;

export type ChatMessage = { from: "visitor" | "assistant"; text: string };

export type ChatRequest = {
  question: string;
  history: ChatMessage[];
  /** The slugs of the items shown last, so “does it have nuts?” can be understood. */
  lastItems: string[];
};

export type ChatItem = Pick<MenuItem, "slug" | "category" | "name" | "description" | "priceCents" | "image">;
export type ChatLink = "menu" | "faq" | "email";

export type ChatAnswer = {
  status: "small_talk" | "answered" | "clarify" | "unknown" | "off_topic" | "other_language";
  text: string;
  items: ChatItem[];
  /** The fixed allergy warning, when it applies. */
  notice: string | null;
  links: ChatLink[];
};
