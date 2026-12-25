"use client";

import { useSyncExternalStore } from "react";
import { type DayHours, getOpeningStatus, summariseHours } from "@/shared/opening-hours";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 30_000);
  return () => clearInterval(timer);
}

const notKnownYet = () => null;

export function OpeningStatus({ days, className = "" }: { days: DayHours[]; className?: string }) {
  // The page is built ahead of time, so only the visitor's browser knows the current time.
  const label = useSyncExternalStore<string | null>(subscribe, () => getOpeningStatus(new Date(), days).label, notKnownYet);
  const isOpen = label !== null && getOpeningStatus(new Date(), days).isOpen;
  const [everyDay, ...others] = summariseHours(days);
  const beforeTimeIsKnown = everyDay && others.length === 0 && !days[0]?.isClosed ? `Open daily, ${everyDay.times}` : "Opening hours vary by day";

  return (
    <p className={`items-center gap-2.5 font-medium ${className}`}>
      <span
        aria-hidden="true"
        className={`size-2.5 rounded-full border-2 ${isOpen ? "border-custard bg-custard md:border-shutter md:bg-shutter" : "border-current"}`}
      />
      {label ?? beforeTimeIsKnown}
    </p>
  );
}
