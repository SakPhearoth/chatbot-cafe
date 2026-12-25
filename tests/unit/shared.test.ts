import { expect, test } from "vitest";
import { getMenu } from "@/server/cafe/menu";
import { formatPrice, getFeaturedItems, isSoldOut } from "@/shared/menu";
import { getFaq } from "@/server/cafe/faq";
import { getHours } from "@/server/cafe/hours";
import { allergyNote } from "@content/site";
import { type DayHours, describeHours, getOpeningStatus } from "@/shared/opening-hours";

const week = await getHours();
const change = (weekday: number, changes: Partial<DayHours>, days = week) =>
  days.map((day) => (day.weekday === weekday ? { ...day, ...changes } : day));

// Cambodia is 7 hours ahead of UTC, so 7 am there is 00:00 UTC.
test.each([
  ["2026-12-23T23:59:59Z", "Closed now, opens at 7 am"],
  ["2026-12-24T00:00:00Z", "Open now until 8 pm"],
  ["2026-12-24T12:59:59Z", "Open now until 8 pm"],
  ["2026-12-24T13:00:00Z", "Closed now, opens at 7 am"],
  ["2026-12-24T17:00:00Z", "Closed now, opens at 7 am"], // midnight in Cambodia
])("opening label at %s", (time, label) => {
  expect(getOpeningStatus(new Date(time), week).label).toBe(label);
});

// 24 December 2026 is a Thursday.
test("opening label with days off and half hours", () => {
  const evening = new Date("2026-12-24T14:00:00Z");
  const label = (days: DayHours[], now = evening) => getOpeningStatus(now, days).label;
  expect(label(change(4, { closesAt: "21:30" }))).toBe("Open now until 9:30 pm");
  expect(label(change(4, { isClosed: true }))).toBe("Closed now, opens tomorrow at 7 am");
  expect(label(change(5, { isClosed: true }))).toBe("Closed now, opens Saturday at 7 am");
  expect(label(week.map((day) => ({ ...day, isClosed: day.weekday !== 4 })))).toBe("Closed now, opens Thursday at 7 am");
  expect(label(week.map((day) => ({ ...day, isClosed: true })))).toBe("Closed for now");
});

test("opening hours read well as a sentence", () => {
  expect(describeHours(week)).toBe("Every day, Monday to Sunday, from 7 am to 8 pm.");
  const weekend = change(7, { isClosed: true }, change(6, { opensAt: "08:30" }));
  expect(describeHours(weekend)).toBe("Monday to Friday from 7 am to 8 pm; Saturday from 8:30 am to 8 pm; Sunday closed.");
});

test("prices always show two decimals", () => {
  expect(formatPrice(300)).toBe("$3.00");
  expect(formatPrice(225)).toBe("$2.25");
});

test("the menu has 24 items and features six, signature bun first", async () => {
  const items = (await getMenu()).flatMap((category) => category.items);
  const featured = getFeaturedItems(items);
  expect(items).toHaveLength(24);
  expect(featured.map((item) => item.slug)).toEqual([
    "cozy-bun",
    "iced-milk-coffee",
    "cinnamon-bun",
    "matcha-latte",
    "butter-croissant",
    "passion-fruit-soda",
  ]);
});

test("every item appears once on the menu page, in four categories", async () => {
  const menu = await getMenu();
  expect(menu.map(({ name, items }) => [name, items.length])).toEqual([
    ["Coffee", 7],
    ["Tea", 5],
    ["Other drinks", 5],
    ["Buns and pastries", 7],
  ]);
});

test("sold out lasts for one day in Cambodia, not UTC", () => {
  const item = { soldOutOn: "2026-12-24" };
  expect(isSoldOut(item, new Date("2026-12-23T16:59:59Z"))).toBe(false);
  expect(isSoldOut(item, new Date("2026-12-23T17:00:00Z"))).toBe(true);
  expect(isSoldOut(item, new Date("2026-12-24T17:00:00Z"))).toBe(false);
  expect(isSoldOut({}, new Date())).toBe(false);
});

test("the FAQ fills in the hours, the price and the drinks", async () => {
  const answers = new Map((await getFaq()).flatMap((group) => group.questions).map((q) => [q.question, q.answer]));
  expect(answers.size).toBe(14);
  expect(answers.get("When are you open?")).toBe("Every day, Monday to Sunday, from 7 am to 8 pm.");
  expect(answers.get("What is your signature item?")).toContain(", for $1.75.");
  expect(answers.get("Do you have drinks without caffeine?")).toBe(
    "Yes: Passion Fruit Soda, Fresh Orange Juice, Mango Smoothie and Coconut Shake.",
  );
  expect(answers.get("Do you have drinks without milk?")).toContain(
    "Yes. Espresso, Americano, Jasmine Green Tea, Black Tea, Iced Lemon Tea, Passion Fruit Soda, Fresh Orange Juice and Coconut Shake have no milk",
  );

  const kitchen = allergyNote.slice(0, allergyNote.indexOf("."));
  expect(answers.get("I have a food allergy. What can I have?")).toContain(kitchen);
});
