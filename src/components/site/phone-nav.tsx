import { OpenChat } from "@/components/chat/open-chat";
import { Icon } from "@/components/ui/icon";
import { NavLink } from "./nav-link";
import { navLinks } from "./nav-links";

const tab =
  "flex min-h-13.5 cursor-pointer flex-col items-center justify-center gap-1 text-sm leading-tight font-medium aria-[current=page]:font-bold aria-[current=page]:text-crust";

export function PhoneNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-line bg-paper px-2 pt-1.5 pb-[max(10px,env(safe-area-inset-bottom))] md:hidden"
    >
      {navLinks.map(({ href, label, icon }) => (
        <NavLink
          key={href}
          href={href}
          className={tab}
        >
          <Icon name={icon} />
          {label}
        </NavLink>
      ))}
      <OpenChat className={tab}>
        <Icon name="chat" />
        Ask
      </OpenChat>
    </nav>
  );
}
