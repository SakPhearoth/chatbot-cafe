"use client";

import { useEffect, useRef, useState } from "react";
import type { MenuCategory } from "@/shared/menu";

/** Stays at the top while scrolling and marks the category being read. */
export function CategoryNav({ categories }: { categories: Pick<MenuCategory, "slug" | "name">[] }) {
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(categories[0]?.slug);

  useEffect(() => {
    // Watches a thin line about a quarter of the way down the screen.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)),
      { rootMargin: "-25% 0px -75% 0px" },
    );
    for (const { slug } of categories) {
      const section = document.getElementById(slug);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [categories]);

  useEffect(() => {
    // On phones the row is wider than the screen, so bring the marked category into view.
    const link = nav.current?.querySelector<HTMLElement>("[aria-current]");
    nav.current?.scrollTo({ left: (link?.offsetLeft ?? 0) - 20, behavior: "smooth" });
  }, [current]);

  return (
    <nav
      ref={nav}
      aria-label="Menu sections"
      className="page-gutter sticky top-0 z-[5] flex gap-2 overflow-x-auto bg-milk py-3 [scrollbar-width:none] md:gap-3"
    >
      {categories.map(({ slug, name }) => (
        <a
          key={slug}
          href={`#${slug}`}
          aria-current={current === slug ? "true" : undefined}
          className="flex min-h-11.5 flex-none items-center rounded-full border-2 border-line px-4 font-semibold transition-colors duration-300 hover:border-ink focus-visible:-outline-offset-5 aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-milk aria-[current]:focus-visible:outline-custard md:px-5 md:text-[17px]"
        >
          {name}
        </a>
      ))}
    </nav>
  );
}
