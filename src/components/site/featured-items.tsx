import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { Message } from "@/components/ui/message";
import { SectionHeading } from "@/components/ui/section-heading";
import { getFeaturedItems, getMenu, menuItemCount, type MenuItem } from "@/shared/menu";
import { ItemCard } from "./item-card";
import { MenuSlider } from "./menu-slider";

const grid = "grid gap-6 md:grid-cols-[2fr_1fr] md:gap-x-7";

export async function FeaturedItems() {
  let items: MenuItem[];
  let sliderItems: MenuItem[];
  try {
    items = await getFeaturedItems();
    // The whole menu, with the other featured items first.
    const menu = (await getMenu()).flatMap((category) => category.items);
    sliderItems = [...new Set([...items.slice(2), ...menu])];
  } catch (error) {
    console.error("Featured items failed to load", error);
    return (
      <Section>
        <Message title="We couldn’t load these items" text="Please refresh the page to try again." />
      </Section>
    );
  }

  if (items.length === 0) {
    return (
      <Section>
        <Message title="Nothing featured right now" text="Everything we serve is still on the menu.">
          <ButtonLink href="/menu">See the menu</ButtonLink>
        </Message>
      </Section>
    );
  }

  const linkText = `See all ${menuItemCount} items`;
  return (
    <Section
      link={
        <Link href="/menu" className="hidden min-h-11 items-center text-lg font-semibold text-link md:flex">
          {linkText}
        </Link>
      }
    >
      <ul className={grid}>
        {items.slice(0, 2).map((item, index) => (
          <li key={item.slug} className="reveal">
            <ItemCard
              item={item}
              large
              imagePosition={index === 0 ? "object-[70%_78%] md:object-[62%_75%]" : undefined}
            />
          </li>
        ))}
      </ul>
      <MenuSlider>
        {sliderItems.map((item) => (
          <li key={item.slug} className="w-55 flex-none md:w-70">
            <ItemCard item={item} imagePosition={item === items[0] ? "object-[76%_50%]" : undefined} />
          </li>
        ))}
      </MenuSlider>
      <ButtonLink href="/menu" variant="green" className="md:hidden">
        {linkText}
      </ButtonLink>
    </Section>
  );
}

export function FeaturedItemsLoading() {
  return (
    <Section>
      <p role="status" className="sr-only">
        Loading featured items
      </p>
      <div aria-hidden="true" className={grid}>
        <div className="h-62.5 animate-pulse rounded-photo bg-line md:h-110" />
        <div className="h-62.5 animate-pulse rounded-photo bg-line md:h-110" />
        <div className="h-50 animate-pulse rounded-photo bg-line md:col-span-2 md:h-62.5" />
      </div>
    </Section>
  );
}

function Section({ link, children }: { link?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby="featured" className="page-gutter flex flex-col gap-6 pb-16 md:gap-10 md:pb-28">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <SectionHeading id="featured">What people come back for</SectionHeading>
        {link}
      </div>
      {children}
    </section>
  );
}
