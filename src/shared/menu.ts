export type MenuItem = {
  slug: string;
  category: string;
  name: string;
  description: string;
  priceCents: number;
  ingredients: string[];
  allergens: string[];
  /** "hot", "cold" or both. Empty for food. */
  temperatures: string[];
  sweetness?: string;
  /** Empty for food. */
  caffeine?: string;
  /** For the chatbot, such as "pairs with black coffee". */
  assistantNotes: string;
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
  return item.soldOutOn === dateInCambodia(now);
}

/** Such as "2026-12-24". */
export function dateInCambodia(now: Date): string {
  // en-CA writes dates in this order
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Phnom_Penh" }).format(now);
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
