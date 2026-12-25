import "server-only";
import { type FaqGroup, faq } from "@content/faq";
import { formatPrice, type MenuItem } from "@/shared/menu";
import { describeHours } from "@/shared/opening-hours";
import { getHours } from "./hours";
import { getMenu } from "./menu";

/** The FAQ, with its prices, hours and drinks taken from the menu and opening hours. */
export async function getFaq(): Promise<FaqGroup[]> {
  const [menu, days] = await Promise.all([getMenu(), getHours()]);
  const items = menu.flatMap((category) => category.items);
  const drinks = items.filter(({ category }) => category !== "buns-and-pastries");
  const signature = items.find(({ slug }) => slug === "cozy-bun");
  return faq({
    hours: describeHours(days),
    signaturePrice: signature && formatPrice(signature.priceCents),
    caffeineFreeDrinks: names(drinks.filter(({ caffeine }) => caffeine === "none")),
    milkFreeDrinks: names(drinks.filter(({ allergens }) => !allergens.includes("milk"))),
  });
}

function names(items: MenuItem[]): string {
  return new Intl.ListFormat("en-GB").format(items.map(({ name }) => name));
}
