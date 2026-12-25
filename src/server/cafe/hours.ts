import "server-only";
import { z } from "zod";
import { hours } from "@content/site";
import { readCafeData } from "@/server/db/read";
import { type DayHours, weekdays } from "@/shared/opening-hours";

export const hoursQuery = "weekday,opensAt:opens_at,closesAt:closes_at,isClosed:is_closed";

// The database writes 07:00 as 07:00:00.
const time = z.string().transform((value) => value.slice(0, 5));

export const hoursRows: z.ZodType<DayHours[]> = z
  .array(z.object({ weekday: z.number().int(), opensAt: time, closesAt: time, isClosed: z.boolean() }))
  .length(7);

/** The seven days, Monday first. */
export function getHours(): Promise<DayHours[]> {
  return readCafeData({
    table: "opening_hours",
    query: { select: hoursQuery, order: "weekday" },
    rows: hoursRows,
    fromFile: () => weekdays.map((_, index) => ({ weekday: index + 1, ...hours, isClosed: false })),
  });
}
