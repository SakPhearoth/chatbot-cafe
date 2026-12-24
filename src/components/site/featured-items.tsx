import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { Message } from "@/components/ui/message";
import { SectionHeading } from "@/components/ui/section-heading";
import { getFeaturedItems, menuItemCount, type MenuItem } from "@/shared/menu";
import { ItemCard } from "./item-card";

const grid = "grid gap-6 md:grid-cols-12 md:gap-x-7 md:gap-y-10";

// Laptop: the first card is widest, the second fills its row, the rest sit four to a row.
function columns(index: number) {
  if (index === 0) return "md:col-span-8";
  if (index === 1) return "md:col-span-4 md:[&_article>div:first-child]:h-110";
  return "md:col-span-6 lg:col-span-3";
}

export async function FeaturedItems() {
  let items: MenuItem[];
  try {
    items = await getFeaturedItems();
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
        {items.map((item, index) => (
          <li key={item.slug} className={`reveal ${columns(index)}`}>
            <ItemCard item={item} large={index === 0} />
          </li>
        ))}
      </ul>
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
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className={`animate-pulse rounded-photo bg-line ${columns(index)} ${index === 0 ? "h-62.5" : "h-26"} ${index < 2 ? "md:h-110" : "md:h-62.5"}`}
          />
        ))}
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
