import { expect, test } from "vitest";
import { getMenu } from "@/server/cafe/menu";
import { formatPrice, getFeaturedItems, isSoldOut } from "@/shared/menu";
import { faq } from "@content/faq";
import { allergyNote, hours as siteHours } from "@content/site";
import { formatHour, getOpeningStatus } from "@/shared/opening-hours";

const hours = { opensAt: 7, closesAt: 20 };

// Cambodia is 7 hours ahead of UTC, so 7 am there is 00:00 UTC.
test.each([
  ["2026-12-23T23:59:59Z", "Closed now, opens at 7 am"],
  ["2026-12-24T00:00:00Z", "Open now until 8 pm"],
  ["2026-12-24T12:59:59Z", "Open now until 8 pm"],
  ["2026-12-24T13:00:00Z", "Closed now, opens at 7 am"],
  ["2026-12-24T17:00:00Z", "Closed now, opens at 7 am"], // midnight in Cambodia
])("opening label at %s", (time, label) => {
  expect(getOpeningStatus(new Date(time), hours).label).toBe(label);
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

test("FAQ answers agree with the hours, the menu and the allergy note", async () => {
  const answers = new Map(faq.flatMap((group) => group.questions).map((q) => [q.question, q.answer]));
  expect(answers.size).toBe(14);

  expect(answers.get("When are you open?")).toContain(
    `from ${formatHour(siteHours.opensAt)} to ${formatHour(siteHours.closesAt)}`,
  );

  const menu = await getMenu();
  const signature = menu.flatMap(({ items }) => items).find((item) => item.slug === "cozy-bun");
  expect(answers.get("What is your signature item?")).toContain(formatPrice(signature?.priceCents ?? 0));

  const drinks = menu.filter(({ slug }) => slug !== "buns-and-pastries").flatMap(({ items }) => items);
  const milkFree = answers.get("Do you have drinks without milk?");
  for (const { name, allergens } of drinks) {
    expect(milkFree?.includes(name), name).toBe(!allergens.includes("milk"));
  }

  const kitchen = allergyNote.slice(0, allergyNote.indexOf("."));
  expect(answers.get("I have a food allergy. What can I have?")).toContain(kitchen);
});
