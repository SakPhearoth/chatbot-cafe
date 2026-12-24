import Image from "next/image";
import { SectionHeading } from "@/components/ui/section-heading";
import { isSoldOut, type MenuCategory, type MenuItem } from "@/shared/menu";
import { MenuRow } from "./menu-row";

export function MenuSection({ slug, name, image, imagePosition, items, first }: MenuCategory & { items: MenuItem[]; first: boolean }) {
  const now = new Date();
  return (
    <section
      id={slug}
      aria-labelledby={`${slug}-heading`}
      className="page-gutter grid scroll-mt-20 items-start gap-x-10 gap-y-5 pt-6 pb-10 md:grid-cols-[1fr_1.7fr] lg:gap-x-18 lg:pb-16"
    >
      <div className="reveal flex flex-col gap-5 lg:gap-6">
        <SectionHeading id={`${slug}-heading`}>{name}</SectionHeading>
        <div className="relative h-55 overflow-hidden rounded-photo bg-line md:h-80 lg:h-105">
          <Image
            src={image}
            alt=""
            fill
            preload={first}
            sizes="(min-width: 768px) 35vw, 100vw"
            className="object-cover"
            style={{ objectPosition: imagePosition }}
          />
        </div>
      </div>
      <ul className="reveal border-b border-line">
        {items.map((item) => (
          <MenuRow key={item.slug} item={item} soldOut={isSoldOut(item, now)} />
        ))}
      </ul>
    </section>
  );
}
