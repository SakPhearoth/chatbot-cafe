import { getHours } from "@/server/cafe/hours";
import { Logo } from "./logo";
import { NavLink } from "./nav-link";
import { navLinks } from "./nav-links";
import { OpeningStatus } from "./opening-status";

export async function Header() {
  return (
    <header className="page-gutter flex items-center gap-10 py-2 md:py-3.5">
      <Logo />
      {/* On phones, PhoneNav and the hero show these instead. */}
      <nav aria-label="Main" className="mr-auto hidden gap-8 md:flex">
        {navLinks.map(({ href, label }) => (
          <NavLink
            key={href}
            href={href}
            className="flex min-h-11 items-center text-[17px] font-medium underline decoration-transparent decoration-3 underline-offset-8 transition-colors duration-300 hover:decoration-crust aria-[current=page]:decoration-crust"
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <OpeningStatus days={await getHours()} className="hidden md:flex" />
    </header>
  );
}
