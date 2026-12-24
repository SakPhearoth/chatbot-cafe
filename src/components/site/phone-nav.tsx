import { Icon } from "@/components/ui/icon";
import { NavLink } from "./nav-link";
import { navLinks } from "./nav-links";

export function PhoneNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 border-t border-line bg-paper px-2 pt-1.5 pb-[max(10px,env(safe-area-inset-bottom))] md:hidden"
    >
      {navLinks.map(({ href, label, icon }) => (
        <NavLink
          key={href}
          href={href}
          className="flex min-h-13.5 flex-col items-center justify-center gap-1 text-sm leading-tight font-medium aria-[current=page]:font-bold aria-[current=page]:text-crust"
        >
          <Icon name={icon} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
