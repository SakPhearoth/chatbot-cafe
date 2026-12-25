import type { Metadata } from "next";
import { allergyNote } from "@content/site";
import { CategoryNav } from "@/components/site/category-nav";
import { MenuSection } from "@/components/site/menu-section";
import { Message } from "@/components/ui/message";
import { PageTitle } from "@/components/ui/page-title";
import { getMenu } from "@/server/cafe/menu";

export const metadata: Metadata = {
  title: "Menu",
  description: "Coffee, tea, other drinks, buns and pastries, with prices, ingredients and allergens.",
};

// Rebuilt at most every five minutes, so "Sold out today" clears after midnight.
export const revalidate = 300;

export default async function MenuPage() {
  const menu = await getMenu();

  return (
    <>
      <PageTitle>Menu</PageTitle>
      {menu.length === 0 ? (
        <div className="page-gutter pt-4 pb-24">
          <Message as="h2" title="The menu is being updated" text="Please check back soon, or ask at the counter." />
        </div>
      ) : (
        <>
          <CategoryNav categories={menu.map(({ slug, name }) => ({ slug, name }))} />
          {menu.map((category, index) => (
            <MenuSection key={category.slug} {...category} first={index === 0} />
          ))}
          <div className="page-gutter pb-16 lg:pb-24">
            <p className="max-w-160 text-lg leading-[1.6]">{allergyNote}</p>
          </div>
        </>
      )}
    </>
  );
}
