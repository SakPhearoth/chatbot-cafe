import { afterEach, expect, test, vi } from "vitest";
import { chatMessages } from "@content/chatbot-messages";
import { answerQuestion } from "@/server/assistant/answer";
import { checkReply } from "@/server/assistant/check";
import { AssistantUnavailable } from "@/server/assistant/model";
import { retrieve } from "@/server/assistant/retrieve";
import { answerAllergyQuestion, isEnglish, isOtherScript, isSmallTalk } from "@/server/assistant/rules";
import { getFaq } from "@/server/cafe/faq";
import { getHours } from "@/server/cafe/hours";
import { getMenu } from "@/server/cafe/menu";
import { createLimit } from "@/server/limit";

vi.mock("@/server/env", () => ({
  env: { DATA_SOURCE: "file", CHAT_ENABLED: "true", LLM_BASE_URL: "http://model.test/v1", LLM_MODEL: "test" },
}));

const now = new Date("2026-12-25T10:00:00+07:00");
const [menu, days, faq] = await Promise.all([getMenu(), getHours(), getFaq()]);
const items = menu.flatMap((group) => group.items);
const find = (question: string, lastItems: string[] = []) => retrieve(question, { menu, days, faq }, lastItems, "", now);

test.each([
  ["តើអ្នកបើកម៉ោងប៉ុន្មាន?", true],
  ["今日は開いていますか", true],
  ["Are you open now?", false],
  ["Do you have matcha (抹茶)?", false],
  ["$2?", false],
])("other scripts: %s", (question, expected) => {
  expect(isOtherScript(question)).toBe(expected);
});

test("short English messages aren't mistaken for another language", () => {
  for (const text of ["bye", "how are you today", "Thanks!", "whats good"]) expect(isEnglish(text)).toBe(true);
  for (const text of ["Bonjour, avez-vous du café glacé ?", "Hola, ¿a qué hora abren?", "Apa kabar?"]) expect(isEnglish(text)).toBe(false);
});

test("small talk is recognised only when there is nothing else in the message", () => {
  for (const text of ["bye", "How are you today?", "ok cool", "Hi there!", "Thank you so much :)", "hahaha"]) expect(isSmallTalk(text)).toBe(true);
  for (const text of ["hi, anything cold?", "thanks, where are you?", "are you open today", "good coffee?", "123", ""]) expect(isSmallTalk(text)).toBe(false);
});

test.each([
  ["Does the banana bread have nuts?", [], "Yes. Banana Bread lists wheat, egg, milk and walnuts."],
  ["does it have nuts?", ["cinnamon-bun"], "Cinnamon Bun doesn’t list nuts. It lists wheat, milk and egg."],
  ["Is there dairy in the coconut shake?", [], "Coconut Shake doesn’t list milk. It lists coconut."],
  ["Is the espresso gluten free?", [], "Espresso has no allergens listed."],
  ["What has nuts in it?", [], "Only Banana Bread lists nuts."],
  ["I'm allergic to shellfish", [], "Nothing on our menu lists fish or shellfish."],
  ["I'm allergic to peanuts", [], "Nothing on our menu lists peanuts."],
  ["I'm allergic to walnuts", [], "Only Banana Bread lists walnuts."],
  ["I'm allergic to milk. What pastries can I have?", [], "All of these list milk: The Cozy Bun, Cinnamon Bun, Red Bean Bun, Cheese and Chive Bun, Butter Croissant, Chocolate Croissant and Banana Bread."],
  ["Which pastries have no egg?", [], "These don’t list egg: Butter Croissant and Chocolate Croissant."],
])("allergy: %s", (question, lastItems, text) => {
  expect(answerAllergyQuestion(question, items, lastItems)).toMatchObject({ text, notice: chatMessages.allergyNotice });
});

test("an allergy without an item or allergen asks which item", () => {
  expect(answerAllergyQuestion("I have a food allergy", items, [])?.status).toBe("clarify");
});

test.each(["How much is the iced milk tea?", "Do you have milk tea?", "Do you have oat milk?", "Is the coconut shake good?"])(
  "not an allergy question: %s",
  (question) => expect(answerAllergyQuestion(question, items, [])).toBeNull(),
);

test.each([
  ["Where can I study quietly?", "The corner at the back"],
  ["I need a pick me up", "Espresso: "],
  ["wheres the bathroom", "on the ground floor"],
  ["can i plug in my charger", "window bar"],
  ["Do you take cards?", "by card"],
  ["Is there internet?", "Ask at the counter for the password"],
  ["Can I reserve a table for 4?", "don’t take bookings"],
  ["Do you deliver?", "order at the counter"],
  ["how much is a capuccino", "Cappuccino: $2.50"],
  ["What are you known for?", "The Cozy Bun, a soft milk bun"],
  ["Something savoury?", "Cheese and Chive Bun: "],
  ["What's the cheapest thing to eat?", "Red Bean Bun: $1.50"],
])("the search finds the fact for: %s", (question, fact) => {
  expect(find(question).lines.join("\n")).toContain(fact);
});

test("wishes are applied exactly", () => {
  const cold = find("Something cold and not too sweet?").items.slice(0, 6);
  expect(cold.length).toBeGreaterThan(2);
  for (const item of cold) {
    expect(item.temperatures).toContain("cold");
    expect(["not sweet", "lightly sweet"]).toContain(item.sweetness);
  }
  expect(find("What's your cheapest drink?").fitting?.map(({ slug }) => slug)).toEqual(["espresso"]);
  expect(find("A hot drink that isn't coffee").fitting?.map(({ slug }) => slug).sort()).toEqual(["black-tea", "hot-chocolate", "jasmine-green-tea", "matcha-latte"]);
  expect(find("What can I eat for under $2?").items.every(({ priceCents }) => priceCents < 200)).toBe(true);
  expect(find("I have $2 for a pastry").items.some(({ priceCents }) => priceCents === 200)).toBe(true);
  expect(find("What’s good with a black coffee?").items[0]?.slug).toBe("cinnamon-bun");
  expect(find("how much is it?", ["mocha"]).items[0]?.slug).toBe("mocha");
});

test("an answer can’t name an item that doesn’t fit the wish", () => {
  const raw = JSON.stringify({ status: "answered", text: "Try the Hot Chocolate or the Mocha.", items: ["hot-chocolate"] });
  expect(checkReply(raw, "", find("A hot drink that isn't coffee"), items, days).ok).toBe(false);
});

test("an item that is sold out today can be asked about, but not suggested", () => {
  const today = menu.map((group) => ({
    ...group,
    items: group.items.map((item) => (item.slug === "mocha" ? { ...item, soldOutOn: "2026-12-25" } : item)),
  }));
  const facts = retrieve("Do you have mocha?", { menu: today, days, faq }, [], "", now);
  expect(facts.lines.join("\n")).toContain("Mocha: $2.95, SOLD OUT TODAY");
  expect(facts.items.map(({ slug }) => slug)).not.toContain("mocha");
  const check = (text: string) => checkReply(JSON.stringify({ status: "answered", text, items: [] }), "", facts, items, days);
  expect(check("Yes, our Mocha is lovely.")).toMatchObject({ ok: false });
  expect(check("Sorry, the Mocha is sold out today.")).toMatchObject({ ok: true });
});

test.each([
  ["The Matcha Latte is $3.00.", ["matcha-latte"], true],
  ["The Matcha Latte is $3.", ["matcha-latte"], true],
  ["The Matcha Latte is $2.50.", ["matcha-latte"], false],
  ["We close at 8:00 PM.", [], true],
  ["We close at 9 pm.", [], false],
  ["Try the unicorn latte.", ["unicorn-latte"], false],
  ["", [], false],
])("the check on “%s” with %j gives %s", (text, slugs, ok) => {
  const raw = JSON.stringify({ status: "answered", text, items: slugs });
  expect(checkReply(raw, "", find("How much is a matcha latte?"), items, days).ok).toBe(ok);
});

afterEach(() => vi.unstubAllGlobals());

function modelReplies(...replies: object[]) {
  const model = vi.fn(async () => Response.json({ choices: [{ message: { content: JSON.stringify(replies.shift()) } }] }));
  vi.stubGlobal("fetch", model);
  return model;
}
const ask = (question: string) => answerQuestion({ question, history: [], lastItems: [] }, now);

test("a wrong answer gets one more try, and then an honest “I don’t know”", async () => {
  const wrong = { status: "answered", text: "It costs $9.99.", items: [] };
  modelReplies(wrong, { status: "answered", text: "It costs $2.95.", items: ["mocha"] });
  expect(await ask("How much is the mocha?")).toMatchObject({ status: "answered", items: [{ slug: "mocha", priceCents: 295 }] });

  const model = modelReplies(wrong, wrong);
  expect(await ask("How much is the mocha?")).toMatchObject({ status: "unknown", text: chatMessages.unknown, links: ["email"] });
  expect(model).toHaveBeenCalledTimes(2);
});

test("allergy and other-language questions never reach the model", async () => {
  const model = modelReplies();
  await ask("Is there egg in the mocha?");
  await ask("តើអ្នកបើកម៉ោងប៉ុន្មាន?");
  expect(model).not.toHaveBeenCalled();
});

test("one answer at a time, three waiting, and the next one hears that it is busy", async () => {
  let running = 0;
  let most = 0;
  vi.stubGlobal("fetch", async () => {
    most = Math.max(most, ++running);
    await new Promise((resolve) => setTimeout(resolve, 5));
    running -= 1;
    return Response.json({ choices: [{ message: { content: '{"status":"off_topic","text":"","items":[]}' } }] });
  });
  const results = await Promise.allSettled(Array.from({ length: 5 }, () => ask("What is the capital of France?")));
  expect(results.map(({ status }) => status)).toEqual(["fulfilled", "fulfilled", "fulfilled", "fulfilled", "rejected"]);
  expect(most).toBe(1);
  await expect(ask("And of Spain?")).resolves.toMatchObject({ status: "off_topic" });
});

test("when the model is off, the assistant says it is unavailable", async () => {
  vi.stubGlobal("fetch", async () => Promise.reject(new TypeError("fetch failed")));
  await expect(ask("Can I work here?")).rejects.toBeInstanceOf(AssistantUnavailable);
});

test("a limit counts each visitor, and starts again after its time", () => {
  const limit = createLimit(2, 1000);
  expect([limit("a", 0), limit("a", 0), limit("a", 400), limit("b", 400)]).toEqual([0, 0, 600, 0]);
  expect(limit("a", 1000)).toBe(0);
});
