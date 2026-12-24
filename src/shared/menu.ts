import menuSeed from "@content/menu.seed.json";

export type MenuItem = {
  slug: string;
  category: string;
  name: string;
  description: string;
  priceCents: number;
  ingredients: string[];
  allergens: string[];
  /** Position on the homepage, starting at 1. Items without it are not featured. */
  featuredRank?: number;
  image?: string;
  /** Such as "2026-12-24". Sold out on that date only, so it clears itself the next day. */
  soldOutOn?: string;
};

export type MenuCategory = {
  slug: string;
  name: string;
  image: string;
  imagePosition?: string;
};

const menu: MenuItem[] = menuSeed.items;
const categories: MenuCategory[] = menuSeed.categories;

export const menuItemCount = menu.length;

// Async because the menu moves to the database later; the page won't need to change.
export async function getFeaturedItems(): Promise<MenuItem[]> {
  return menu
    .filter((item) => item.featuredRank !== undefined)
    .sort((a, b) => (a.featuredRank ?? 0) - (b.featuredRank ?? 0));
}

/** Categories in menu order, each with its items. Empty categories are left out. */
export async function getMenu(): Promise<(MenuCategory & { items: MenuItem[] })[]> {
  return categories
    .map((category) => ({ ...category, items: menu.filter((item) => item.category === category.slug) }))
    .filter(({ items }) => items.length > 0);
}

export function isSoldOut(item: Pick<MenuItem, "soldOutOn">, now: Date): boolean {
  // en-CA writes dates as 2026-12-24
  return item.soldOutOn === new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Phnom_Penh" }).format(now);
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
