import "server-only";
import { chatMessages } from "@content/chatbot-messages";
import type { ChatAnswer } from "@/shared/chat";
import type { MenuItem } from "@/shared/menu";

/** Lower case, without accents: "Café Latte" becomes "cafe latte". */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’‘]/g, "'")
    .toLowerCase();

/** True for Khmer, Chinese and other scripts. Other languages in Latin letters are left to the model. */
export function isOtherScript(question: string): boolean {
  const letters = question.match(/\p{L}/gu) ?? [];
  const latin = letters.filter((letter) => /\p{Script=Latin}/u.test(letter));
  return letters.length > 0 && latin.length < letters.length / 2;
}

const englishWords =
  /\b(hi|hey|hello|bye|goodbye|good|thanks?|thx|please|ok(ay)?|yes|you|your|the|this|that|these|it|is|are|am|do|does|can|could|would|have|what|whats|when|where|who|why|how|which|something|anything|with|without|not|and|i'm|im|my|nice|great|cool|sorry|help|drinks?|food|open|cheap(est)?)\b/;

/** True when a message clearly has English words, so the model can't mistake a short one like "bye" for another language. */
export const isEnglish = (question: string) => englishWords.test(plain(question));

const smallTalk =
  /^((hi+|hey+|hello|yo|bye+|goodbye|good (morning|afternoon|evening|night|day)|see (you|ya)|later|tomorrow|soon|thanks?|thx|thank you|so|very|much|a lot|ok(ay)?|cool|nice|great|good|perfect|awesome|wow|alright|got it|i see|lol|(ha)+|how are you|how's it going|what's up|doing|today|there|bro|friend) ?)+$/;

/** True when a message is nothing but small talk, such as "ok cool" or "thank you so much!". */
export const isSmallTalk = (question: string) => smallTalk.test(plain(question).replace(/[^a-z' ]+/g, " ").replace(/ +/g, " ").trim());

const shortName = (item: MenuItem) => plain(item.name).replace(/^the /, "");

/** Items whose whole name is in the text, longest names first, so "iced milk tea" isn't also read as something shorter. */
export function namedItems(text: string, items: MenuItem[]): MenuItem[] {
  let rest = plain(text);
  return [...items]
    .sort((a, b) => b.name.length - a.name.length)
    .filter((item) => {
      if (!rest.includes(shortName(item))) return false;
      rest = rest.replaceAll(shortName(item), " ");
      return true;
    });
}

// What people say, and the allergens to look for on the menu.
const allergenWords: { said: RegExp; name: string; listed: RegExp }[] = [
  { said: /\bpeanuts?\b/, name: "peanuts", listed: /peanut/ },
  { said: /\b(tree )?nuts?\b|\bnut[- ]free\b/, name: "nuts", listed: /(?<!coco)nut/ },
  { said: /\bwalnuts?\b/, name: "walnuts", listed: /walnut/ },
  { said: /\bgluten|\bwheat\b|\bco?eliac/, name: "wheat", listed: /wheat|gluten/ },
  {
    said: /\b(dairy|lactose|vegan)\b|\bmilk[- ]free\b|\b(without|no|contains?|containing|has|have)( any)? milk\b(?! (tea|coffee|bun))/,
    name: "milk",
    listed: /milk/,
  },
  { said: /\beggs?\b|\bvegan\b/, name: "egg", listed: /egg/ },
  { said: /\bsoya?\b/, name: "soy", listed: /soy/ },
  { said: /\bcoconuts?[- ]free\b|\b(without|no|contains?|containing|has|have)( any)? coconut\b/, name: "coconut", listed: /coconut/ },
  { said: /\bsesame\b/, name: "sesame", listed: /sesame/ },
  { said: /\b(shell)?fish\b/, name: "fish or shellfish", listed: /fish|crustacean|mollusc/ },
];
const allergyWords = /\ballerg|\bintoleran|\banaphyla/;

const list = (words: string[], type: "conjunction" | "disjunction" = "conjunction") =>
  new Intl.ListFormat("en-GB", { type }).format(words);
const names = (items: MenuItem[]) => list(items.map(({ name }) => name));

/**
 * Answers allergy questions from the menu's own allergen lists, without the AI.
 * It only says what is listed. It never promises that something is safe.
 */
export function answerAllergyQuestion(question: string, menu: MenuItem[], lastItems: string[]): ChatAnswer | null {
  let words = plain(question).replace(/\b(soya?|oat|almond|coconut) milk\b/g, " ");
  const named = namedItems(question, menu);
  for (const item of named) words = words.replaceAll(shortName(item), " item ");

  const isAllergy = allergyWords.test(words);
  // "Milk" and "coconut" are also drinks, so on their own they only count when the question is about an allergy.
  const asked = allergenWords.filter(({ said, name }) => said.test(words) || (isAllergy && new RegExp(`\\b${name}`).test(words)));
  if (asked.length === 0 && !isAllergy) return null;

  const lists = (item: MenuItem) => item.allergens.some((allergen) => asked.some(({ listed }) => listed.test(allergen)));
  const askedNames = list(asked.map(({ name }) => name), "disjunction");
  const reply = (text: string, status: ChatAnswer["status"] = "answered"): ChatAnswer => ({
    status,
    text,
    items: [],
    notice: chatMessages.allergyNotice,
    links: ["menu"],
  });

  const pool = named.length > 0 ? named : itemsMeant(words, menu, lastItems);
  if (pool.length > 0 && pool.length <= 3) {
    const sentences = pool.map((item) => {
      const listed = item.allergens.length > 0 ? `lists ${list(item.allergens)}` : "has no allergens listed";
      if (asked.length === 0 || lists(item) || item.allergens.length === 0) return `${item.name} ${listed}.`;
      return `${item.name} doesn’t list ${askedNames}. It ${listed}.`;
    });
    const [only] = pool;
    return reply(`${pool.length === 1 && only && lists(only) ? "Yes. " : ""}${sentences.join(" ")}`);
  }
  if (asked.length === 0) {
    return reply("Each menu item lists its ingredients and allergens. Which item would you like to check?", "clarify");
  }

  const choices = pool.length > 0 ? pool : menu;
  const listing = choices.filter(lists);
  const others = choices.filter((item) => !lists(item));
  if (listing.length === 0) return reply(pool.length > 0 ? `None of these list ${askedNames}: ${names(pool)}.` : `Nothing on our menu lists ${askedNames}.`);
  if (others.length === 0) return reply(`All of these list ${askedNames}: ${names(choices)}.`);
  if (listing.length === 1) return reply(`Only ${names(listing)} lists ${askedNames}.`);
  if (listing.length <= others.length) return reply(`These list ${askedNames}: ${names(listing)}.`);
  return reply(`These don’t list ${askedNames}: ${names(others)}.`);
}

/** The items a question is about when it doesn't give a full name: "the croissants", "it" or "drinks". */
function itemsMeant(words: string, menu: MenuItem[], lastItems: string[]): MenuItem[] {
  const said = new Set(words.match(/[a-z]+/g)?.flatMap((word) => [word, word.replace(/s$/, "")]));
  const shared = new Set(["the", "and", "hot", "iced", "fresh", "milk", "coconut", "item", "free"]);
  const partly = menu.filter((item) => shortName(item).split(" ").some((word) => said.has(word) && !shared.has(word)));
  if (partly.length > 0) return partly;
  if (/\b(it|its|they|them|that|this|these|those|one)\b/.test(words) && lastItems.length > 0) {
    return menu.filter(({ slug }) => lastItems.includes(slug));
  }
  if (/\bdrinks?\b/.test(words)) return menu.filter(({ category }) => category !== "buns-and-pastries");
  if (/\b(pastry|pastries|food|eat|snacks?)\b/.test(words)) return menu.filter(({ category }) => category === "buns-and-pastries");
  return [];
}
