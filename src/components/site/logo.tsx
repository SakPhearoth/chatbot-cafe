import Link from "next/link";
import { site } from "@content/site";

export function Logo() {
  return (
    <Link
      href="/"
      aria-label={`${site.name}, home`}
      className="flex min-h-11 items-center font-display text-[25px] leading-none whitespace-nowrap md:text-[30px]"
    >
      {site.shortName}
    </Link>
  );
}
