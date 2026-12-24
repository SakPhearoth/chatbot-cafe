import { expect, test } from "vitest";
import { formatPrice, getFeaturedItems, menuItemCount } from "@/shared/menu";
import { getOpeningStatus } from "@/shared/opening-hours";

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
  const featured = await getFeaturedItems();
  expect(menuItemCount).toBe(24);
  expect(featured.map((item) => item.slug)).toEqual([
    "cozy-bun",
    "iced-milk-coffee",
    "cinnamon-bun",
    "matcha-latte",
    "butter-croissant",
    "passion-fruit-soda",
  ]);
});
