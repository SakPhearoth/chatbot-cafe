import { Suspense } from "react";
import { About } from "@/components/site/about";
import { FeaturedItems, FeaturedItemsLoading } from "@/components/site/featured-items";
import { Hero } from "@/components/site/hero";
import { SettleIn } from "@/components/site/settle-in";
import { Visit } from "@/components/site/visit";

// Rebuilt at most every five minutes, so menu changes appear.
export const revalidate = 300;

export default function HomePage() {
  return (
    <>
      <Hero />
      <SettleIn />
      <Suspense fallback={<FeaturedItemsLoading />}>
        <FeaturedItems />
      </Suspense>
      <About />
      <Visit />
    </>
  );
}
