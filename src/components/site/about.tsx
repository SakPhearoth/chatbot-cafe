import Image from "next/image";
import { about } from "@content/site";
import { SectionHeading } from "@/components/ui/section-heading";

export function About() {
  return (
    <section aria-labelledby="about" className="bg-custard md:grid md:grid-cols-[1fr_1.2fr]">
      <div className="relative h-75 md:h-auto md:min-h-160">
        <Image
          src="/images/baker-tray.jpg"
          alt="A baker setting down a tray of golden milk buns"
          fill
          sizes="(min-width: 768px) 46vw, 100vw"
          className="object-cover object-[50%_60%]"
        />
      </div>
      <div className="reveal flex flex-col justify-center gap-4.5 px-5 pt-9 pb-12 md:gap-6 md:px-[clamp(20px,6vw,96px)] md:py-18">
        <SectionHeading id="about">{about.heading}</SectionHeading>
        <p className="max-w-135 text-[19px] leading-[1.6] md:text-[21px]">{about.lead}</p>
        <p className="max-w-135 text-[17px] leading-[1.65] md:text-lg">{about.body}</p>
      </div>
    </section>
  );
}
