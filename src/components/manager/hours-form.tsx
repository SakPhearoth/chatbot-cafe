"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button-link";
import { Checkbox } from "@/components/ui/field";
import { type DayHours, weekdays } from "@/shared/opening-hours";
import { FormResult } from "./form-result";
import { useSend } from "./use-send";

// Narrower than other inputs, so both times fit side by side on a phone.
const timeStyle =
  "min-h-13 min-w-0 flex-1 rounded-photo border-2 border-muted bg-paper px-2.5 md:w-42 md:flex-none md:px-4 md:text-lg";

export function HoursForm({ days }: { days: DayHours[] }) {
  const { sendChange, isPending, problem, isSaved } = useSend<DayHours[]>();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const week = days.map(({ weekday }) => ({
      weekday,
      opensAt: form.get(`opensAt-${weekday}`),
      closesAt: form.get(`closesAt-${weekday}`),
      isClosed: form.has(`isClosed-${weekday}`),
    }));
    sendChange("hours", "PUT", week);
  }

  return (
    <form method="post" onSubmit={save} className="flex max-w-3xl flex-col gap-7">
      <div className="border-b border-line">
        {days.map(({ weekday, opensAt, closesAt, isClosed }, index) => {
          const name = weekdays[weekday - 1];
          return (
            <fieldset key={weekday} className="border-t border-line py-4">
              <legend className="text-[19px] font-semibold md:float-left md:w-34 md:leading-13">{name}</legend>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2 md:gap-x-4 md:pt-0">
                <input
                  aria-label={`${name} opens at`}
                  className={timeStyle}
                  type="time"
                  name={`opensAt-${weekday}`}
                  defaultValue={opensAt}
                  required
                />
                to
                <input
                  aria-label={`${name} closes at`}
                  className={timeStyle}
                  type="time"
                  name={`closesAt-${weekday}`}
                  defaultValue={closesAt}
                  required
                />
                <div className="max-md:w-full">
                  <Checkbox label="Closed all day" name={`isClosed-${weekday}`} defaultChecked={isClosed} />
                </div>
              </div>
              {problem?.fields[index] && <p className="mt-2 text-[17px] font-semibold text-crust">{problem.fields[index][0]}</p>}
            </fieldset>
          );
        })}
      </div>
      <FormResult problem={problem?.message} saved={isSaved ? "Saved. The site updates within a few seconds." : undefined} />
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Saving…" : "Save opening hours"}
      </Button>
    </form>
  );
}
