"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";

function subscribe(onChange: () => void) {
  addEventListener("scroll", onChange, { passive: true });
  return () => removeEventListener("scroll", onChange);
}

const isPastFirstScreen = () => scrollY > innerHeight;
const notScrolledYet = () => false;

export function ScrollToTop() {
  const visible = useSyncExternalStore(subscribe, isPastFirstScreen, notScrolledYet);

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => scrollTo({ top: 0 })} // smooth, or instant with reduced motion: see globals.css
      className={`fixed right-4 bottom-[calc(88px+env(safe-area-inset-bottom))] z-10 grid size-12 cursor-pointer place-items-center rounded-full border-2 border-line bg-paper transition-all duration-300 hover:border-crust focus-visible:-outline-offset-5 md:right-7 md:bottom-25 ${visible ? "" : "invisible translate-y-3 opacity-0"}`}
    >
      <Icon name="up" />
    </button>
  );
}
