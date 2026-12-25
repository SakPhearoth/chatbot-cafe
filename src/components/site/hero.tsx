import Image from "next/image";
import { site } from "@content/site";
import { ButtonLink } from "@/components/ui/button-link";
import { getHours } from "@/server/cafe/hours";
import { OpeningStatus } from "./opening-status";

export async function Hero() {
  return (
    <section className="on-dark relative overflow-hidden bg-rosewood text-milk lg:flex lg:min-h-165 lg:items-end">
      <div className="relative h-78 md:h-110 lg:absolute lg:inset-0 lg:h-auto">
        <Image
          src="/images/cozy-bun.jpg"
          alt="A warm milk bun torn open to show vanilla custard, beside an iced coffee on a wooden table"
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 768px) 100vw, 142vw"
          className="object-cover object-[74%_80%] lg:object-[60%_60%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-linear-to-r from-[rgb(44_18_12/.86)] via-[rgb(44_18_12/.72)] via-34% to-transparent to-62% lg:block"
        />
      </div>
      <div className="page-gutter relative w-full pt-6 pb-8 md:py-10 lg:py-16">
        <div className="flex max-w-147.5 flex-col gap-4 md:gap-6 lg:max-w-[min(40vw,590px)]">
          <OpeningStatus days={await getHours()} className="flex md:hidden" />
          <h1 className="font-display text-[41px] leading-[1.05] text-balance md:text-[clamp(42px,5.6vw,76px)]">
            {site.headline}
          </h1>
          <p className="max-w-117.5 text-lg leading-normal md:text-xl md:leading-[1.55]">{site.intro}</p>
          <div className="flex flex-wrap gap-3.5">
            <ButtonLink href="/menu" className="w-full md:w-auto">
              See the menu
            </ButtonLink>
            <ButtonLink href="/#visit" variant="outline" className="max-md:hidden">
              Plan your visit
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
