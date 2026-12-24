"use client";

import { useSyncExternalStore } from "react";
import { hours } from "@content/site";
import { formatHour, getOpeningStatus } from "@/shared/opening-hours";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 30_000);
  return () => clearInterval(timer);
}

const isOpenNow = () => getOpeningStatus(new Date(), hours).isOpen;
const notKnownYet = () => null;

export function OpeningStatus({ className = "" }: { className?: string }) {
  // The page is built ahead of time, so only the visitor's browser knows the current time.
  const isOpen = useSyncExternalStore<boolean | null>(subscribe, isOpenNow, notKnownYet);
  const label =
    isOpen === null
      ? `Open daily, ${formatHour(hours.opensAt)} to ${formatHour(hours.closesAt)}`
      : getOpeningStatus(new Date(), hours).label;

  return (
    <p className={`items-center gap-2.5 font-medium ${className}`}>
      <span
        aria-hidden="true"
        className={`size-2.5 rounded-full border-2 ${isOpen ? "border-custard bg-custard md:border-shutter md:bg-shutter" : "border-current"}`}
      />
      {label}
    </p>
  );
}
