// shortcut: whole hours and the same every day, extend when the manager page can edit hours
export type Hours = { opensAt: number; closesAt: number };

export function formatHour(hour: number): string {
  return `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}`;
}

export function getOpeningStatus(now: Date, { opensAt, closesAt }: Hours) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Phnom_Penh",
    }).format(now),
  );
  const isOpen = hour >= opensAt && hour < closesAt;
  return {
    isOpen,
    label: isOpen
      ? `Open now until ${formatHour(closesAt)}`
      : `Closed now, opens at ${formatHour(opensAt)}`,
  };
}
