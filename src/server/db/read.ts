import "server-only";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import type { z } from "zod";
import { env } from "@/server/env";

/** Marks every page built from this data. See refreshSite. */
export const cafeDataTag = "cafe-data";

type Source<T> = {
  table: string;
  query: Record<string, string>;
  rows: z.ZodType<T>;
  fromFile: () => T;
};

/** Reads what every visitor may see, from the database or from the project's own files, whichever DATA_SOURCE says. */
export async function readCafeData<T>({ table, query, rows, fromFile }: Source<T>): Promise<T> {
  if (env.DATA_SOURCE === "file") return fromFile();
  try {
    const url = new URL(`/rest/v1/${table}`, env.SUPABASE_URL);
    url.search = new URLSearchParams(query).toString();
    const response = await fetch(url, {
      headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY },
      signal: AbortSignal.timeout(8000),
      next: { tags: [cafeDataTag], revalidate: 300 },
    });
    if (!response.ok) throw new Error(`The database answered ${response.status} when asked for ${table}`);
    return rows.parse(await response.json());
  } catch (error) {
    // On the running site, an error makes Next.js keep showing the last good copy of the page.
    // A new build has no earlier copy, so it starts from the file.
    if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
    console.error(`The database didn’t answer, so this build uses the project’s own files for ${table}.`, error);
    return fromFile();
  }
}
