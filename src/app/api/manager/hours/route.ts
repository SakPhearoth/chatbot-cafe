import { managerEndpoint } from "@/server/auth/manager";
import { invalid, listHours, replaceHours, weekInput } from "@/server/cafe/manage";
import { refreshSite } from "@/server/cafe/refresh";

export const GET = managerEndpoint(async (supabase) => Response.json(await listHours(supabase)));

export const PUT = managerEndpoint(async (supabase, request) => {
  const input = weekInput.safeParse(await request.json().catch(() => null));
  if (input.success) {
    const response = await replaceHours(supabase, input.data);
    refreshSite(request);
    return response;
  }
  // Names the day by its place in the list: { "0": ["Closing time must be after opening time."] }
  const fields: Record<string, string[]> = {};
  for (const { path, message } of input.error.issues) (fields[String(path[0] ?? "week")] ??= []).push(message);
  return invalid(fields);
});
