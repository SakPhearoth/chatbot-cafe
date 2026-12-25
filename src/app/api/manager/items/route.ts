import { z } from "zod";
import { managerEndpoint } from "@/server/auth/manager";
import { addItem, invalid, listItems, newItem } from "@/server/cafe/manage";

export const GET = managerEndpoint(async (supabase) => Response.json(await listItems(supabase)));

export const POST = managerEndpoint(async (supabase, request) => {
  const input = newItem.safeParse(await request.json().catch(() => null));
  return input.success ? addItem(supabase, input.data) : invalid(z.flattenError(input.error).fieldErrors);
});
