"use client";

import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/ui/icon";

const PIXELS_PER_SECOND = 40;
const REST_AFTER_TOUCH = 2500;

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A row that slides by itself in a loop. It can also be swiped, scrolled, or moved with the buttons. */
export function MenuSlider({ children }: { children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLUListElement>(null);
  const restUntil = useRef(0);
  const [playing, setPlaying] = useState(true);

  const rest = () => {
    restUntil.current = performance.now() + REST_AFTER_TOUCH;
  };

  useEffect(() => {
    const element = row.current;
    if (!element || !playing || reducedMotion()) return;

    const canHover = matchMedia("(hover: hover)").matches;
    let onScreen = false;
    let frame = 0;
    let last = performance.now();
    let position = element.scrollLeft;

    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const elapsed = Math.min(now - last, 100); // no jump after the tab was in the background
      last = now;
      const held = now < restUntil.current || element.matches(":focus-visible") || (canHover && element.matches(":hover"));
      if (!onScreen || held) {
        position = element.scrollLeft;
        return;
      }
      // Kept here because browsers round scrollLeft, which would stall slow movement.
      position += (elapsed / 1000) * PIXELS_PER_SECOND;
      const loop = copy.current?.offsetLeft ?? 0;
      if (loop > 0 && position >= loop) position -= loop;
      element.scrollLeft = position;
    };

    const observer = new IntersectionObserver((entries) => {
      onScreen = entries.at(-1)?.isIntersecting ?? false;
    });
    observer.observe(element);
    frame = requestAnimationFrame(step);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [playing]);

  function move(direction: 1 | -1) {
    const element = row.current;
    const loop = copy.current?.offsetLeft ?? 0;
    if (!element) return;
    const distance = element.clientWidth * 0.8;
    // Hop between the two identical copies first, so there is always room to move.
    if (direction === 1 && element.scrollLeft >= loop) element.scrollLeft -= loop;
    if (direction === -1 && element.scrollLeft < distance) element.scrollLeft += loop;
    rest();
    element.scrollBy({ left: direction * distance, behavior: reducedMotion() ? "auto" : "smooth" });
  }

  return (
    <div className="reveal flex flex-col gap-4">
      <div
        ref={row}
        role="group"
        aria-label="All menu items"
        tabIndex={0}
        onTouchStart={rest}
        onTouchMove={rest}
        onTouchEnd={rest}
        onWheel={rest}
        className="relative flex overflow-x-auto rounded-photo [scrollbar-width:none]"
      >
        <ul className="flex flex-none gap-5 pr-5 md:gap-7 md:pr-7">{children}</ul>
        <ul ref={copy} aria-hidden="true" inert className="flex flex-none gap-5 pr-5 md:gap-7 md:pr-7">
          {children}
        </ul>
      </div>
      <div className="flex justify-end gap-3">
        <SliderButton icon="left" label="Previous items" onClick={() => move(-1)} />
        <SliderButton
          icon={playing ? "pause" : "play"}
          label={playing ? "Pause the sliding menu" : "Play the sliding menu"}
          onClick={() => setPlaying(!playing)}
          className="motion-reduce:hidden"
        />
        <SliderButton icon="right" label="Next items" onClick={() => move(1)} />
      </div>
    </div>
  );
}

function SliderButton({
  icon,
  label,
  onClick,
  className = "",
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`grid size-12 cursor-pointer place-items-center rounded-full border-2 border-line bg-paper transition-colors duration-300 hover:border-crust ${className}`}
    >
      <Icon name={icon} />
    </button>
  );
}
