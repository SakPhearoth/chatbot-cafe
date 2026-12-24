import Link from "next/link";
import { Logo } from "./logo";
import { navLinks } from "./nav-links";
import { OpeningStatus } from "./opening-status";

export function Header() {
  return (
    <header className="page-gutter flex items-center gap-10 py-2 md:py-3.5">
      <Logo />
      {/* On phones, PhoneNav and the hero show these instead. */}
      <nav aria-label="Main" className="mr-auto hidden gap-8 md:flex">
        {navLinks.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="flex min-h-11 items-center text-[17px] font-medium underline decoration-transparent decoration-3 underline-offset-8 transition-colors duration-300 hover:decoration-crust"
          >
            {label}
          </Link>
        ))}
      </nav>
      <OpeningStatus className="hidden md:flex" />
    </header>
  );
}
