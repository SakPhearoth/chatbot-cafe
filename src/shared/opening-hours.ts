export const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** weekday is 1 for Monday to 7 for Sunday. Times are Cambodia time, such as "07:30". */
export type DayHours = { weekday: number; opensAt: string; closesAt: string; isClosed: boolean };

/** "07:00" becomes "7 am", and "19:30" becomes "7:30 pm". */
export function formatTime(time: string): string {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  return `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, "0")}` : ""} ${hour < 12 ? "am" : "pm"}`;
}

export function getOpeningStatus(now: Date, days: DayHours[]): { isOpen: boolean; label: string; opens?: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Phnom_Penh",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  const time = `${part("hour")}:${part("minute")}`;
  const today = weekdays.indexOf(part("weekday"));
  const todayIsClosed = days.some(({ weekday, isClosed }) => weekday === today + 1 && isClosed);

  // Today and the seven days after it. "07:00" < "19:30" also holds when compared as text.
  for (let offset = 0; offset <= 7; offset += 1) {
    const day = days.find(({ weekday }) => weekday === ((today + offset) % 7) + 1);
    if (!day || day.isClosed || (offset === 0 && time >= day.closesAt)) continue;
    if (offset === 0 && time >= day.opensAt) {
      return { isOpen: true, label: `Open now until ${formatTime(day.closesAt)}` };
    }
    // After closing time, "opens at 7 am" is clearly the next morning. On a day off it needs saying.
    const isObvious = offset === 0 || (offset === 1 && !todayIsClosed);
    const when = isObvious ? "" : offset === 1 ? "tomorrow " : `${weekdays[day.weekday - 1]} `;
    const opens = `${offset === 0 ? "today" : offset === 1 ? "tomorrow" : weekdays[day.weekday - 1]} at ${formatTime(day.opensAt)}`;
    return { isOpen: false, label: `Closed now, opens ${when}at ${formatTime(day.opensAt)}`, opens };
  }
  return { isOpen: false, label: "Closed for now" };
}

/** Neighbouring days with the same hours, together: "Monday to Friday" and "7 am to 8 pm". */
export function summariseHours(days: DayHours[]): { days: string; times: string }[] {
  const groups: { first: number; last: number; times: string }[] = [];
  for (const { weekday, opensAt, closesAt, isClosed } of days) {
    const times = isClosed ? "Closed" : `${formatTime(opensAt)} to ${formatTime(closesAt)}`;
    const previous = groups.at(-1);
    if (previous?.times === times) previous.last = weekday;
    else groups.push({ first: weekday, last: weekday, times });
  }
  return groups.map(({ first, last, times }) => {
    const [from, to] = [weekdays[first - 1], weekdays[last - 1]];
    if (last - first === 6) return { days: "Every day, Monday to Sunday", times };
    return { days: first === last ? `${from}` : `${from} ${last - first === 1 ? "and" : "to"} ${to}`, times };
  });
}

/** The same summary as a sentence. */
export function describeHours(days: DayHours[]): string {
  const groups = summariseHours(days);
  if (groups.length === 1 && groups[0]) return `${groups[0].days}, ${fromTimes(groups[0].times)}.`;
  return `${groups.map((group) => `${group.days} ${fromTimes(group.times)}`).join("; ")}.`;
}

const fromTimes = (times: string) => (times === "Closed" ? "closed" : `from ${times}`);
