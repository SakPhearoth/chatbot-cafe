export const allergens = [
  "wheat", "milk", "egg", "soy", "nuts", "walnuts", "peanuts", "sesame", "coconut", "fish", "shellfish",
] as const;
export const temperatures = ["hot", "cold"] as const;
export const sweetnessLevels = ["not sweet", "lightly sweet", "sweet", "very sweet", "savoury"] as const;
export const caffeineLevels = ["none", "very low", "low", "medium", "high"] as const;

/** An item as the manager sees it, including hidden and unfinished ones. */
export type ManagerItem = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  priceCents: number | null;
  ingredients: string[];
  allergens: string[];
  temperatures: string[];
  sweetness: string | null;
  caffeine: string | null;
  isPublished: boolean;
  /** Position on the homepage, starting at 1. */
  featuredRank: number | null;
  soldOutToday: boolean;
};

export type ManagerCategory = { id: string; name: string };
