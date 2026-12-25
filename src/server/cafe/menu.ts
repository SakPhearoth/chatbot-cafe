import "server-only";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { z } from "zod";
import menuSeed from "@content/menu.seed.json";
import { env } from "@/server/env";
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
  const menu = await loadMenu();
  return menu.filter(({ items }) => items.length > 0);
}

async function loadMenu(): Promise<MenuGroup[]> {
  if (env.DATA_SOURCE === "file") return menuFromFile();
  try {
    return await menuFromDatabase(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY);
  } catch (error) {
    // On the running site, an error makes Next.js keep showing the last good copy of the page.
    // A new build has no earlier copy, so it starts from the file.
    if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
    console.error("The database didn’t answer, so this build uses content/menu.seed.json.", error);
    return menuFromFile();
  }
}

function menuFromFile(): MenuGroup[] {
  return menuSeed.categories.map((category) => ({
    ...category,
    items: menuSeed.items.filter((item) => item.category === category.slug),
  }));
}

async function menuFromDatabase(supabaseUrl: string, key: string): Promise<MenuGroup[]> {
  const url = new URL("/rest/v1/categories", supabaseUrl);
  url.search = new URLSearchParams({
    select:
      "slug,name,image:image_path,imagePosition:image_position," +
      "items:menu_items(slug,name,description,priceCents:price_cents,ingredients,allergens," +
      "featuredRank:featured_rank,image:image_path,soldOutOn:sold_out_on)",
    order: "sort_order",
    "items.order": "sort_order",
    "items.is_published": "is.true",
  }).toString();

  const response = await fetch(url, { headers: { apikey: key }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`The database answered ${response.status} when asked for the menu`);
  return menuRows.parse(await response.json());
}
