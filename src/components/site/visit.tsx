import Image from "next/image";
import { contact } from "@content/site";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { getHours } from "@/server/cafe/hours";
import { summariseHours } from "@/shared/opening-hours";

export async function Visit() {
  const hours = summariseHours(await getHours());
  return (
    <section
      id="visit"
      aria-labelledby="visit-heading"
      className="page-gutter grid items-center gap-x-18 gap-y-7 py-14 md:py-28 lg:grid-cols-[1fr_1.4fr]"
    >
      <div className="reveal flex flex-col gap-5 md:gap-7">
        <SectionHeading id="visit-heading">Come by</SectionHeading>
        {hours.map(({ days, times }) => (
          <div key={days}>
            <p
              className={`font-display leading-[1.15] text-crust ${hours.length > 1 ? "text-[26px]" : "text-[34px] md:text-[40px]"}`}
            >
              {times}
            </p>
            <p className="mt-1.5 text-lg leading-normal">{days}</p>
          </div>
        ))}
        <dl className="grid grid-cols-[72px_1fr] gap-x-5 gap-y-3.5 text-[17px] leading-normal md:text-lg">
          <dt className="text-muted">Area</dt>
          <dd>{contact.area}</dd>
          <dt className="text-muted">Email</dt>
          <dd className="min-w-0 wrap-anywhere">
            <a href={`mailto:${contact.email}`} className="text-link">
              {contact.email}
            </a>
          </dd>
        </dl>
        <ButtonLink href={contact.mapUrl} variant="green" className="md:self-start">
          Open the map
        </ButtonLink>
      </div>
      <div className="reveal relative h-65 overflow-hidden rounded-photo md:h-120">
        <Image
          src="/images/window-bar.jpg"
          alt="A customer working on a laptop at the window bar, green shutters open to a leafy street"
          fill
          sizes="(min-width: 1024px) 660px, 100vw"
          className="object-cover object-[50%_40%]"
        />
      </div>
    </section>
  );
}
