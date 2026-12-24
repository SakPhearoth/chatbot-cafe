"use client";

import { useState } from "react";
import { amenities, type AmenityId } from "@content/site";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";
import { FloorPlan } from "./floor-plan";

export function SettleIn() {
  const [selected, setSelected] = useState<AmenityId>("sockets");

  return (
    <section
      aria-labelledby="settle-in"
      className="page-gutter grid gap-x-18 gap-y-5 py-14 md:py-26 lg:grid-cols-[1fr_2fr] lg:grid-rows-[auto_1fr]"
    >
      <SectionHeading id="settle-in">Settle in</SectionHeading>
      <figure className="reveal lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
        <FloorPlan highlight={selected} />
        <figcaption className="mt-3 text-base text-muted">
          Example layout for a fictional café. Choose an amenity to see where it is.
        </figcaption>
      </figure>
      <div className="reveal -mx-2 flex flex-col gap-1 lg:mr-0 lg:-ml-4.5">
        {amenities.map(({ id, name, text }) => (
          <button
            key={id}
            type="button"
            aria-pressed={selected === id}
            onClick={() => setSelected(id)}
            className="flex cursor-pointer items-start gap-4 rounded-photo px-4.5 py-4 text-left transition-colors duration-300 aria-pressed:bg-custard"
          >
            <Icon name={id} />
            <span className="flex flex-col gap-1">
              <strong className="text-[19px] leading-[1.3] font-semibold">{name}</strong>
              <span className="leading-normal">{text}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
