import Image from "next/image";
import { Icon, type IconName } from "@/components/ui/icon";
import { formatPrice, type MenuItem } from "@/shared/menu";

// Shown until an item has a photo.
export const drawings: Record<string, { icon: IconName; colors: string }> = {
  coffee: { icon: "menu", colors: "bg-rosewood text-custard" },
  tea: { icon: "tea", colors: "bg-shutter text-milk" },
  "other-drinks": { icon: "glass", colors: "bg-crust text-milk" },
  "buns-and-pastries": { icon: "bun", colors: "bg-custard text-rosewood" },
};

export function ItemCard({
  item,
  large = false,
  imagePosition = "",
}: {
  item: MenuItem;
  large?: boolean;
  imagePosition?: string;
}) {
  const drawing = drawings[item.category];
  return (
    <article className="flex flex-col gap-3.5">
      <div
        className={`relative overflow-hidden rounded-photo bg-line ${large ? "h-62.5 md:h-110" : "h-50 md:h-62.5"}`}
      >
        {item.image ? (
          <Image
            src={item.image}
            alt=""
            fill
            sizes={large ? "(min-width: 768px) 66vw, 100vw" : "280px"}
            className={`object-cover ${imagePosition}`}
          />
        ) : (
          drawing && (
            <div className={`grid h-full place-items-center ${drawing.colors}`}>
              <Icon name={drawing.icon} className="size-24 stroke-1" />
            </div>
          )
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
