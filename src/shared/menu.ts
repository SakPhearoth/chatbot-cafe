import menuSeed from "@content/menu.seed.json";

export type MenuItem = {
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  /** Position on the homepage, starting at 1. Items without it are not featured. */
  featuredRank?: number;
  image?: string;
};

const menu: MenuItem[] = menuSeed;

export const menuItemCount = menu.length;

// Async because the menu moves to the database later; the page won't need to change.
export async function getFeaturedItems(): Promise<MenuItem[]> {
  return menu
    .filter((item) => item.featuredRank !== undefined)
    .sort((a, b) => (a.featuredRank ?? 0) - (b.featuredRank ?? 0));
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
