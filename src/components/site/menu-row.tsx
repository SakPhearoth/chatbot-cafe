import { formatPrice, type MenuItem } from "@/shared/menu";

export function MenuRow({ item, soldOut }: { item: MenuItem; soldOut: boolean }) {
  return (
    <li className="border-t border-line py-4.5">
      <div className="flex items-baseline justify-between gap-5 font-semibold">
        <h3 className={`flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[19px] leading-[1.35] ${soldOut ? "text-muted" : ""}`}>
          {item.name}
          {soldOut && (
            <span className="rounded-sm bg-ink px-2.5 py-1.75 text-sm leading-none text-milk">
              Sold out today
            </span>
          )}
        </h3>
        <span className={`text-lg ${soldOut ? "text-muted" : "text-crust"}`}>{formatPrice(item.priceCents)}</span>
      </div>
      <p className="mt-1 leading-normal">{item.description}</p>
      <details className="text-[15px] leading-normal">
        <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-4 text-muted focus-visible:-outline-offset-3 [&::-webkit-details-marker]:hidden">
          {item.allergens.length > 0 ? `Contains ${item.allergens.join(", ")}` : "No listed allergens"}
          <span className="text-link font-medium">Ingredients</span>
        </summary>
        <p className="rounded-sm bg-paper px-3.5 py-3">{item.ingredients.join(", ")}</p>
      </details>
    </li>
  );
}
