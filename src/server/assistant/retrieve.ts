import "server-only";
import MiniSearch from "minisearch";
import type { FaqGroup } from "@content/faq";
import { about, amenities, contact } from "@content/site";
import { formatPrice, isSoldOut, type MenuGroup, type MenuItem } from "@/shared/menu";
import { type DayHours, describeHours, getOpeningStatus } from "@/shared/opening-hours";
import { namedItems, plain } from "./rules";

const maxFacts = 8;
// Leaves room for an answer from the FAQ next to the menu items.
const maxFilteredItems = 6;

export type Cafe = { menu: MenuGroup[]; days: DayHours[]; faq: FaqGroup[] };
export type Facts = {
  /** One line each, for the model. */
  lines: string[];
  /** The menu items among them that can be ordered today. */
  items: MenuItem[];
};

type Fact = { id: string; title: string; text: string; item?: MenuItem };

/** Finds the approved facts that fit a question. The model sees nothing else. */
export function retrieve(question: string, cafe: Cafe, lastItems: string[], previousQuestion: string, now: Date): Facts {
  const items = cafe.menu.flatMap((group) => group.items);
  const facts = allFacts(cafe, now);
  const ofItem = new Map(facts.flatMap((fact) => (fact.item ? [[fact.item.slug, fact] as const] : [])));

  const named = namedItems(question, items);
  const refersBack = /\b(it|its|they|them|that|this|these|those|one|ones|first|second|both|else|cheaper)\b/.test(plain(question));
  const earlier = refersBack ? items.filter(({ slug }) => lastItems.includes(slug)) : [];

  const hits = search(facts, refersBack ? `${question} ${previousQuestion}` : question);
  const rank = new Map(hits.map((fact, index) => [fact.id, index]));
  const byRank = (a: MenuItem, b: MenuItem) => (rank.get(a.slug) ?? 99) - (rank.get(b.slug) ?? 99);
  const wish = readWish(question);
  const fitting = wish.filter
    ? items.filter((item) => !isSoldOut(item, now) && wish.filter?.(item)).sort(wish.order ?? byRank)
    : [];

  const itemFacts = [...named, ...earlier, ...fitting.slice(0, maxFilteredItems)].flatMap(({ slug }) => ofItem.get(slug) ?? []);
  const found = [...new Set([...itemFacts, ...hits])].slice(0, maxFacts);
  // Unusual wording shouldn't cause a wrong "I don't know", so without a match the model gets the whole FAQ.
  const chosen = found.length > 0 ? found : facts.filter(({ id }) => id.startsWith("faq-"));

  const available = items.filter((item) => !isSoldOut(item, now));
  const soldOut = items.filter((item) => isSoldOut(item, now));
  return {
    lines: [
      `Right now: ${getOpeningStatus(now, cafe.days).label}.`,
      `Opening hours: ${describeHours(cafe.days)}`,
      `Area: ${contact.area}. There is no exact address.`,
      ...cafe.menu.map(
        (group) => `${group.name} available today: ${group.items.filter((item) => available.includes(item)).map(({ name }) => name).join(", ") || "none"}.`,
      ),
      ...(soldOut.length > 0 ? [`Sold out today: ${soldOut.map(({ name }) => name).join(", ")}.`] : []),
      ...chosen.map(({ title, text }) => `${title}: ${text}`),
    ],
    items: chosen.flatMap(({ item }) => (item && available.includes(item) ? [item] : [])),
  };
}

function allFacts({ menu, faq }: Cafe, now: Date): Fact[] {
  return [
    ...menu.flatMap((group) =>
      group.items.map((item) => ({ id: item.slug, title: item.name, text: describeItem(item, group.name, now), item })),
    ),
    ...faq.flatMap((group) =>
      group.questions.map(({ question, answer }) => ({ id: `faq-${question}`, title: question, text: answer })),
    ),
    ...amenities.map(({ id, name, text }) => ({ id, title: name, text })),
    { id: "about", title: "About the café", text: `${about.lead} ${about.body}` },
  ];
}

function describeItem(item: MenuItem, category: string, now: Date): string {
  return [
    `${formatPrice(item.priceCents)}${isSoldOut(item, now) ? ", SOLD OUT TODAY" : ""}`,
    item.description.replace(/\.$/, ""),
    category,
    item.temperatures.length > 0 && `served ${item.temperatures.join(" or ")}`,
    item.sweetness,
    item.caffeine && `${item.caffeine === "none" ? "no" : item.caffeine} caffeine`,
    item.assistantNotes,
    `made with ${item.ingredients.join(", ")}`,
  ]
    .filter(Boolean)
    .join("; ");
}

/** Plain rules for the obvious wishes, so "cold and not too sweet" never brings up something hot or sugary. */
function readWish(question: string): { filter?: (item: MenuItem) => boolean; order?: (a: MenuItem, b: MenuItem) => number } {
  const words = plain(question);
  const has = (pattern: RegExp) => pattern.test(words);
  const isFood = (item: MenuItem) => item.category === "buns-and-pastries";
  const filters: ((item: MenuItem) => boolean)[] = [];

  if (has(/\b(cold|iced?|cool|chilled|refreshing)\b|\bhot (day|weather|outside)\b/)) filters.push((item) => item.temperatures.includes("cold"));
  else if (has(/\b(hot|warm|warming)\b/)) filters.push((item) => item.temperatures.includes("hot"));

  if (has(/(\bnot|n't|\bno|\bless|\bwithout|\blow)\b.{0,12}\b(sweet|sugar|sugary)\b|\bunsweetened\b|\bbitter\b/)) {
    filters.push((item) => ["not sweet", "lightly sweet"].includes(item.sweetness ?? ""));
  } else if (has(/\b(savou?ry|salty)\b/)) filters.push((item) => item.sweetness === "savoury");
  else if (has(/\b(sweet|dessert|treat)\b/)) filters.push((item) => ["sweet", "very sweet"].includes(item.sweetness ?? ""));

  if (has(/\b(no|without|zero)( any)? caffeine\b|\bcaffeine[- ]free\b|\bdecaf/)) filters.push((item) => item.caffeine === "none");
  else if (has(/\b(low|less|little) caffeine\b/)) filters.push((item) => ["none", "very low", "low"].includes(item.caffeine ?? ""));
  else if (has(/\bstrong|\bpick[- ]me[- ]up\b|\benergy\b|\bwake\b|\btired\b|\bsleepy\b|\b(most|high|lots of) caffeine\b/)) {
    filters.push((item) => item.caffeine === "high");
  }

  const withDrink = has(/\b(with|alongside) (an? |my |the |some )?(\w+ )?(coffee|tea|latte|espresso|americano|cappuccino|mocha)\b/);
  if (withDrink || has(/\b(food|eat|snacks?|pastry|pastries|hungry|breakfast|lunch|buns?|bakery|baked)\b/)) filters.push(isFood);
  else if (has(/\b(drinks?|beverages?|thirsty)\b/)) filters.push((item) => !isFood(item));

  const most = words.match(/\b(?:under|below|less than|up to|within|for|only have|have) (?:\$ ?(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?) ?(?:dollars?|usd|bucks))/);
  if (most) filters.push((item) => item.priceCents <= Number(most[1] ?? most[2]) * 100);

  const direction = has(/\bcheap(est)?\b|\blowest price\b/) ? 1 : has(/\bmost expensive\b|\bpriciest\b/) ? -1 : 0;
  if (filters.length === 0 && direction === 0) return {};
  return {
    filter: (item) => filters.every((fits) => fits(item)),
    order: direction === 0 ? undefined : (a, b) => direction * (a.priceCents - b.priceCents),
  };
}

// Other words people use, and the words our facts use for the same thing.
const sameMeaning: [RegExp, string][] = [
  [/\b(bathroom|restroom|washroom|loo|wc)\b/, "toilet"],
  [/\b(wifi|internet|online meeting|calls?|zoom)\b/, "wi-fi password"],
  [/\b(plugs?|charge|charger|charging|outlets?|electricity)\b/, "power sockets"],
  [/\b(laptop|study|studying|homework|working|remote|coworking|stay)\b/, "work all day wi-fi sockets"],
  [/\b(quietly|calm|noisy|noise|loud|concentrate|focus|peaceful)\b/, "quiet area"],
  [/\b(cash|card|cards|visa|riel|aba|qr|payment|dollars)\b/, "pay"],
  [/\b(reserve|reservation|booking|table for)\b/, "book a table"],
  [/\b(address|located|location|directions|find you)\b/, "where are you"],
  [/\b(deliver|delivery|takeaway|take away|grab|foodpanda)\b/, "order online"],
  [/\b(popular|famous|best|recommend|special|known for|must try)\b/, "signature"],
  [/\b(story|history|started|began)\b/, "about cozy bun began"],
];

const smallWords = new Set(
  "a an and any are at be can cafe could do does for from get got had has have here how i in is it like me my of on or please some something that the there these they this to us want was we what whats when which who will with would you your".split(" "),
);

function search(facts: Fact[], question: string): Fact[] {
  const engine = new MiniSearch<Fact>({
    fields: ["title", "text"],
    processTerm: (term) => {
      const word = plain(term);
      return smallWords.has(word) ? null : word;
    },
    searchOptions: { boost: { title: 2 }, fuzzy: (term) => (term.length > 4 ? 0.2 : false), prefix: (term) => term.length > 3 },
  });
  engine.addAll(facts);
  const byId = new Map(facts.map((fact) => [fact.id, fact]));
  const extra = sameMeaning.flatMap(([said, meant]) => (said.test(plain(question)) ? [meant] : []));
  return engine.search([question, ...extra].join(" ")).flatMap(({ id }) => byId.get(String(id)) ?? []);
}
