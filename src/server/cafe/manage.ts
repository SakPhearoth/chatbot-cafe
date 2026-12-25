import "server-only";
import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { apiError } from "@/server/api";
import { allergens, caffeineLevels, type ManagerCategory, type ManagerItem, sweetnessLevels, temperatures } from "@/shared/manager-item";
import { dateInCambodia } from "@/shared/menu";
import type { DayHours } from "@/shared/opening-hours";
import { hoursQuery, hoursRows } from "./hours";

// Every function here takes the manager's own connection, so the database checks their permission again.

const itemQuery =
  "id,categoryId:category_id,name,description,priceCents:price_cents,ingredients,allergens,temperatures," +
  "sweetness,caffeine,isPublished:is_published,featuredRank:featured_rank,soldOutOn:sold_out_on";

const itemRow: z.ZodType<ManagerItem> = z
  .object({
    id: z.string(),
    categoryId: z.string(),
    name: z.string(),
    description: z.string(),
    priceCents: z.number().nullable(),
    ingredients: z.array(z.string()),
    allergens: z.array(z.string()),
    temperatures: z.array(z.string()),
    sweetness: z.string().nullable(),
    caffeine: z.string().nullable(),
    isPublished: z.boolean(),
    featuredRank: z.number().nullable(),
    soldOutOn: z.string().nullable(),
  })
  .transform(({ soldOutOn, ...item }) => ({ ...item, soldOutToday: soldOutOn === dateInCambodia(new Date()) }));

const itemFields = z.strictObject({
  name: z.string().trim().min(1, "Enter a name.").max(80, "Use 80 characters or fewer."),
  categoryId: z.uuid("Choose a category."),
  description: z.string().trim().max(300, "Use 300 characters or fewer."),
  priceCents: z.number().int().positive("Enter a price above zero.").max(99999, "Enter a price below $1,000.").nullable(),
  ingredients: z.array(z.string().trim().min(1).max(120, "Keep each ingredient under 120 characters.")).max(40),
  allergens: z.array(z.enum(allergens)),
  temperatures: z.array(z.enum(temperatures)),
  sweetness: z.enum(sweetnessLevels).nullable(),
  caffeine: z.enum(caffeineLevels).nullable(),
  featuredRank: z.number().int().min(1, "Start at 1.").max(99, "Use a number up to 99.").nullable(),
  soldOutToday: z.boolean(),
  isPublished: z.boolean(),
});

/** A new item starts hidden, so it can't be published here. */
export const newItem = itemFields.omit({ isPublished: true }).partial().required({ name: true, categoryId: true });
export const itemChanges = itemFields.partial().refine((changes) => Object.keys(changes).length > 0, "Nothing to change.");

type ItemChanges = z.infer<typeof itemChanges>;

const toColumns = (changes: ItemChanges) => ({
  name: changes.name,
  category_id: changes.categoryId,
  description: changes.description,
  price_cents: changes.priceCents,
  ingredients: changes.ingredients,
  allergens: changes.allergens,
  temperatures: changes.temperatures,
  sweetness: changes.sweetness,
  caffeine: changes.caffeine,
  featured_rank: changes.featuredRank,
  is_published: changes.isPublished,
  sold_out_on: changes.soldOutToday === undefined ? undefined : changes.soldOutToday ? dateInCambodia(new Date()) : null,
});

export async function listCategories(supabase: SupabaseClient): Promise<ManagerCategory[]> {
  const { data } = await supabase.from("categories").select("id,name").order("sort_order").throwOnError();
  return z.array(z.object({ id: z.string(), name: z.string() })).parse(data);
}

export async function listItems(supabase: SupabaseClient): Promise<ManagerItem[]> {
  const { data } = await supabase.from("menu_items").select(itemQuery).order("sort_order").throwOnError();
  return z.array(itemRow).parse(data);
}

export async function findItem(supabase: SupabaseClient, id: string): Promise<ManagerItem | undefined> {
  if (!z.uuid().safeParse(id).success) return undefined;
  const { data } = await supabase.from("menu_items").select(itemQuery).eq("id", id).maybeSingle().throwOnError();
  return data ? itemRow.parse(data) : undefined;
}

export async function addItem(supabase: SupabaseClient, input: z.infer<typeof newItem>): Promise<Response> {
  // "Café Latte" becomes "cafe-latte"
  const slug = input.name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!slug) return invalid({ name: ["Use at least one English letter or number."] });
  const taken = await homepagePlaceTaken(supabase, input.featuredRank);
  if (taken) return taken;

  const last = await supabase
    .from("menu_items")
    .select("sort_order")
    .eq("category_id", input.categoryId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .throwOnError();
  const sort_order = (last.data[0]?.sort_order ?? 0) + 1;
  const { data, error } = await supabase
    .from("menu_items")
    .insert({ ...toColumns(input), slug, sort_order })
    .select(itemQuery)
    .single();
  if (error) return refusal(error);
  return Response.json(itemRow.parse(data), { status: 201 });
}

export async function changeItem(supabase: SupabaseClient, id: string, changes: ItemChanges): Promise<Response> {
  const notFound = apiError("not_found", "This item doesn’t exist any more.");
  if (!z.uuid().safeParse(id).success) return notFound;
  const taken = await homepagePlaceTaken(supabase, changes.featuredRank, id);
  if (taken) return taken;

  const { data, error } = await supabase
    .from("menu_items")
    .update(toColumns(changes))
    .eq("id", id)
    .select(itemQuery)
    .maybeSingle();
  if (error) return refusal(error);
  if (!data) return notFound;
  return Response.json(itemRow.parse(data));
}

export async function listHours(supabase: SupabaseClient): Promise<DayHours[]> {
  const { data } = await supabase.from("opening_hours").select(hoursQuery).order("weekday").throwOnError();
  return hoursRows.parse(data);
}

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a time.");

export const weekInput = z
  .array(
    z
      .strictObject({ weekday: z.number().int().min(1).max(7), opensAt: time, closesAt: time, isClosed: z.boolean() })
      .refine((day) => day.closesAt > day.opensAt, "Closing time must be after opening time."),
  )
  .length(7)
  .refine((days) => new Set(days.map(({ weekday }) => weekday)).size === 7, "Send each day once.");

export async function replaceHours(supabase: SupabaseClient, days: DayHours[]): Promise<Response> {
  await supabase
    .from("opening_hours")
    .upsert(
      days.map((day) => ({
        weekday: day.weekday,
        opens_at: day.opensAt,
        closes_at: day.closesAt,
        is_closed: day.isClosed,
      })),
    )
    .throwOnError();
  return Response.json(await listHours(supabase));
}

async function homepagePlaceTaken(supabase: SupabaseClient, rank: number | null | undefined, ownId?: string) {
  if (!rank) return undefined;
  const { data } = await supabase.from("menu_items").select("id,name").eq("featured_rank", rank).throwOnError();
  const other = data.find((item) => item.id !== ownId);
  return other && invalid({ featuredRank: [`${other.name} already has place ${rank}.`] });
}

export function invalid(fields: Record<string, string[]>) {
  return apiError("invalid_input", "Please check the marked fields.", fields);
}

/** Turns the database's own rules into something the manager can act on. */
function refusal(error: PostgrestError): Response {
  if (error.message.includes("ready_to_publish")) {
    return apiError("invalid_input", "Add a description, a price and at least one ingredient before showing this item on the site.");
  }
  if (error.code === "23505") return invalid({ name: ["Another item already has this name."] });
  if (error.code === "23503") return invalid({ categoryId: ["Choose a category."] });
  throw error;
}
