import Image from "next/image";
import { formatPrice, type MenuItem } from "@/shared/menu";

/** Photo card. On phones, every card except a large one becomes a compact row. */
export function ItemCard({ item, large = false }: { item: MenuItem; large?: boolean }) {
  return (
    <article
      className={
        large ? "flex flex-col gap-3.5" : "grid grid-cols-[104px_minmax(0,1fr)] items-center gap-4 md:flex md:flex-col md:items-stretch md:gap-3.5"
      }
    >
      <div
        className={`relative overflow-hidden rounded-photo bg-line ${large ? "h-62.5 md:h-110" : "size-26 md:h-62.5 md:w-full"}`}
      >
        {item.image && (
          <Image
            src={item.image}
            alt=""
            fill
            sizes={large ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 50vw, 104px"}
            className={`object-cover ${large ? "object-[70%_78%] md:object-[62%_75%]" : ""}`}
          />
        )}
      </div>
      <div className="flex flex-col gap-1 md:gap-2">
        <div className="flex items-baseline justify-between gap-3 leading-[1.3] font-semibold">
          <h3 className={large ? "text-[26px]" : "text-lg md:text-xl"}>{item.name}</h3>
          <span className={`text-crust ${large ? "text-[22px]" : "text-[17px] md:text-lg"}`}>
            {formatPrice(item.priceCents)}
          </span>
        </div>
        <p className={`leading-normal text-muted ${large ? "text-lg" : ""}`}>{item.description}</p>
      </div>
    </article>
  );
}
