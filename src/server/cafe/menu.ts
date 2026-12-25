import "server-only";
import { z } from "zod";
import menuSeed from "@content/menu.seed.json";
import { readCafeData } from "@/server/db/read";
import type { MenuGroup } from "@/shared/menu";

// The database sends null for an empty field, the rest of the site expects it to be missing.
const optional = <T extends z.ZodType>(type: T) => type.nullable().transform((value) => value ?? undefined);

export const menuRows: z.ZodType<MenuGroup[]> = z.array(
  z
    .object({
      slug: z.string(),
      name: z.string(),
      image: z.string(),
      imagePosition: optional(z.string()),
      items: z.array(
        z.object({
          slug: z.string(),
          name: z.string(),
          description: z.string(),
          priceCents: z.number().int(),
          ingredients: z.array(z.string()),
          allergens: z.array(z.string()),
          temperatures: z.array(z.string()),
          sweetness: optional(z.string()),
          caffeine: optional(z.string()),
          assistantNotes: z.string(),
          featuredRank: optional(z.number().int()),
          image: optional(z.string()),
          soldOutOn: optional(z.string()),
        }),
      ),
    })
    .transform((group) => ({ ...group, items: group.items.map((item) => ({ ...item, category: group.slug })) })),
);

/** Categories in menu order, each with its published items. Empty categories are left out. */
export async function getMenu(): Promise<MenuGroup[]> {
  const menu = await readCafeData({
    table: "categories",
    query: {
      select:
        "slug,name,image:image_path,imagePosition:image_position," +
        "items:menu_items(slug,name,description,priceCents:price_cents,ingredients,allergens,temperatures,sweetness,caffeine,assistantNotes:assistant_notes," +
        "featuredRank:featured_rank,image:image_path,soldOutOn:sold_out_on)",
      order: "sort_order",
      "items.order": "sort_order",
      "items.is_published": "is.true",
    },
    rows: menuRows,
    fromFile: menuFromFile,
  });
  return menu.filter(({ items }) => items.length > 0);
}

function menuFromFile(): MenuGroup[] {
  return menuSeed.categories.map((category) => ({
    ...category,
    items: menuSeed.items.filter((item) => item.category === category.slug),
  }));
}
