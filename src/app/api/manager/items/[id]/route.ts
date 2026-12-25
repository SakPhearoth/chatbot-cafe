import { z } from "zod";
import { managerEndpoint } from "@/server/auth/manager";
import { changeItem, invalid, itemChanges } from "@/server/cafe/manage";
import { refreshSite } from "@/server/cafe/refresh";

export const PATCH = managerEndpoint(async (supabase, request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const input = itemChanges.safeParse(await request.json().catch(() => null));
  if (!input.success) return invalid(z.flattenError(input.error).fieldErrors);

  const response = await changeItem(supabase, id, input.data);
  if (response.ok) refreshSite(request);
  return response;
});
