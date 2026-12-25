"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button-link";
import { Checkbox, CheckboxGroup, Field, inputStyle } from "@/components/ui/field";
import {
  allergens,
  caffeineLevels,
  type ManagerCategory,
  type ManagerItem,
  sweetnessLevels,
  temperatures,
} from "@/shared/manager-item";
import { FormResult } from "./form-result";
import { useSend } from "./use-send";

/** Edits an item, or adds one when there is no item yet. */
export function ItemForm({ item, categories }: { item?: ManagerItem; categories: ManagerCategory[] }) {
  const router = useRouter();
  const { sendChange, isPending, problem, isSaved } = useSend<ManagerItem>();
  const problemWith = (field: string) => problem?.fields[field]?.[0];

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const price = text("price");
    const details = {
      name: text("name"),
      categoryId: text("categoryId"),
      description: text("description"),
      priceCents: price ? Math.round(Number(price) * 100) : null,
      ingredients: text("ingredients").split("\n").map((line) => line.trim()).filter(Boolean),
      allergens: form.getAll("allergens"),
      temperatures: form.getAll("temperatures"),
      sweetness: text("sweetness") || null,
      caffeine: text("caffeine") || null,
      featuredRank: text("featuredRank") ? Number(text("featuredRank")) : null,
    };
    if (item) {
      const switches = { isPublished: form.has("isPublished"), soldOutToday: form.has("soldOutToday") };
      sendChange(`items/${item.id}`, "PATCH", { ...details, ...switches });
    } else {
      sendChange("items", "POST", details, ({ id }) => router.replace(`/manager/items/${id}`));
    }
  }

  return (
    <form method="post" onSubmit={save} className="flex max-w-2xl flex-col gap-7">
      <Field label="Name" problem={problemWith("name")}>
        <input className={inputStyle} name="name" defaultValue={item?.name} maxLength={80} required />
      </Field>
      <div className="grid gap-7 md:grid-cols-2">
        <Field label="Category" problem={problemWith("categoryId")}>
          <select className={inputStyle} name="categoryId" defaultValue={item?.categoryId}>
            {categories.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Price in US dollars" problem={problemWith("priceCents")}>
          <input
            className={inputStyle}
            name="price"
            inputMode="decimal"
            placeholder="2.50"
            pattern="\s*\d{1,3}(\.\d{1,2})?\s*"
            title="A price such as 2.50"
            defaultValue={item?.priceCents ? (item.priceCents / 100).toFixed(2) : ""}
          />
        </Field>
      </div>
      <Field label="Description" problem={problemWith("description")}>
        <textarea className={`${inputStyle} py-3`} name="description" rows={2} maxLength={300} defaultValue={item?.description} />
      </Field>
      <Field label="Ingredients" hint="One on each line." problem={problemWith("ingredients")}>
        <textarea className={`${inputStyle} py-3`} name="ingredients" rows={8} defaultValue={item?.ingredients.join("\n")} />
      </Field>
      <CheckboxGroup
        label="Allergens"
        hint="Tick everything this item contains. The FAQ uses this to list drinks without milk."
        name="allergens"
        options={allergens}
        selected={item?.allergens ?? []}
      />
      <CheckboxGroup
        label="Served"
        hint="Leave empty for food."
        name="temperatures"
        options={temperatures}
        selected={item?.temperatures ?? []}
      />
      <div className="grid gap-7 md:grid-cols-2">
        <OptionalSelect label="Sweetness" name="sweetness" options={sweetnessLevels} selected={item?.sweetness} />
        <OptionalSelect label="Caffeine" name="caffeine" options={caffeineLevels} selected={item?.caffeine} />
      </div>
      <Field
        label="Place on the homepage"
        hint="Places 1 and 2 get the large photos. Leave it empty if the item isn’t featured."
        problem={problemWith("featuredRank")}
      >
        <input
          className={`${inputStyle} max-w-32`}
          name="featuredRank"
          type="number"
          min={1}
          max={99}
          defaultValue={item?.featuredRank ?? ""}
        />
      </Field>
      {item && (
        <fieldset className="flex flex-col">
          <legend className="text-[17px] font-semibold">On the site</legend>
          <Checkbox label="Show this item on the site" name="isPublished" defaultChecked={item.isPublished} />
          <Checkbox label="Sold out today (clears itself at midnight)" name="soldOutToday" defaultChecked={item.soldOutToday} />
        </fieldset>
      )}
      <FormResult problem={problem?.message} saved={isSaved && item ? "Saved. The site updates within a few seconds." : undefined} />
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Saving…" : item ? "Save changes" : "Add item"}
      </Button>
    </form>
  );
}

function OptionalSelect({
  label,
  name,
  options,
  selected,
}: {
  label: string;
  name: string;
  options: readonly string[];
  selected?: string | null;
}) {
  return (
    <Field label={label}>
      <select className={inputStyle} name={name} defaultValue={selected ?? ""}>
        <option value="">Not set</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </Field>
  );
}
