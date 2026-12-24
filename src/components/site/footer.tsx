import Link from "next/link";
import { site } from "@content/site";
import { Logo } from "./logo";
import { navLinks } from "./nav-links";

export function Footer() {
  return (
    <>
      <TileStrip />
      <footer className="on-dark page-gutter flex flex-wrap items-start gap-x-16 gap-y-6 bg-rosewood pt-12 pb-28 text-milk md:pb-12">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7">
          {navLinks.map(({ href, label }) => (
            <Link key={href} href={href} className="flex min-h-11 items-center underline">
              {label}
            </Link>
          ))}
        </nav>
        <p className="mt-2 max-w-120 flex-[1_1_280px] leading-[1.6]">{site.demoNotice}</p>
      </footer>
    </>
  );
}

function TileStrip() {
  return (
    <svg aria-hidden="true" width="100%" height="48" className="block">
      <defs>
        <pattern id="footer-tiles" width="48" height="48" patternUnits="userSpaceOnUse">
          <rect width="48" height="48" className="fill-milk" />
          <path d="M24 6 42 24 24 42 6 24z" className="fill-shutter" />
          <circle cx="24" cy="24" r="6" className="fill-custard" />
          <g className="fill-crust">
            <circle r="12" />
            <circle cx="48" r="12" />
            <circle cy="48" r="12" />
            <circle cx="48" cy="48" r="12" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="48" fill="url(#footer-tiles)" />
    </svg>
  );
}
