import Link from "next/link";
import { SoldOutButton } from "@/components/manager/sold-out-button";
import { ButtonLink } from "@/components/ui/button-link";
import { PageTitle } from "@/components/ui/page-title";
import { requireManager } from "@/server/auth/manager";
import { listCategories, listItems } from "@/server/cafe/manage";
import type { ManagerItem } from "@/shared/manager-item";
import { formatPrice } from "@/shared/menu";

export default async function ManagerItemsPage() {
  const { supabase } = await requireManager();
  const [categories, items] = await Promise.all([listCategories(supabase), listItems(supabase)]);

  return (
    <>
      <PageTitle>Items</PageTitle>
      <div className="page-gutter flex flex-col items-start gap-10 pt-2">
        <ButtonLink href="/manager/items/new">Add an item</ButtonLink>
        {categories.map(({ id, name }) => {
          const inCategory = items.filter((item) => item.categoryId === id);
          return (
            <section key={id} aria-labelledby={id} className="w-full">
              <h2 id={id} className="mb-3 text-[26px] font-semibold">
                {name}
              </h2>
              {inCategory.length === 0 ? (
                <p className="text-lg text-muted">No items here yet.</p>
              ) : (
                <ul className="border-b border-line">
                  {inCategory.map((item) => (
                    <ItemRow key={item.id} item={item} />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

function ItemRow({ item }: { item: ManagerItem }) {
  const labels = [
    !item.isPublished && "Hidden",
    item.soldOutToday && "Sold out today",
    item.featuredRank && `Homepage ${item.featuredRank}`,
  ].filter(Boolean);
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-line py-2.5">
      <h3 className="flex-[1_1_240px] text-[19px] leading-[1.35] font-semibold">
        {item.name}
        {labels.length > 0 && <span className="block text-base font-normal text-muted">{labels.join(", ")}</span>}
      </h3>
      <span className="w-16 text-lg font-semibold text-crust">{item.priceCents ? formatPrice(item.priceCents) : "No price"}</span>
      <SoldOutButton item={item} />
      <Link
        href={`/manager/items/${item.id}`}
        aria-label={`Edit ${item.name}`}
        className="flex min-h-11 items-center text-[17px] font-semibold text-link"
      >
        Edit
      </Link>
    </li>
  );
}
