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

/** A category with its items, both in menu order. */
export type MenuGroup = MenuCategory & { items: MenuItem[] };

export function getFeaturedItems(items: MenuItem[]): MenuItem[] {
  return items
    .filter((item) => item.featuredRank !== undefined)
    .sort((a, b) => (a.featuredRank ?? 0) - (b.featuredRank ?? 0));
}

export function isSoldOut(item: Pick<MenuItem, "soldOutOn">, now: Date): boolean {
  // en-CA writes dates as 2026-12-24
  return item.soldOutOn === new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Phnom_Penh" }).format(now);
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
