import { SignOutButton } from "@/components/manager/sign-out-button";
import { NavLink } from "@/components/site/nav-link";
import { requireManager } from "@/server/auth/manager";

const links = [
  { href: "/manager", label: "Items" },
  { href: "/manager/hours", label: "Opening hours" },
];

// Each page also calls requireManager, because a layout isn't run again when moving between its pages.
export default async function EditingLayout({ children }: { children: React.ReactNode }) {
  await requireManager();

  return (
    <>
      <nav aria-label="Manager" className="page-gutter flex flex-wrap items-center gap-x-7 gap-y-1 border-b border-line pb-2">
        {links.map(({ href, label }) => (
          <NavLink
            key={href}
            href={href}
            className="flex min-h-11 items-center text-[17px] font-medium underline decoration-transparent decoration-3 underline-offset-8 hover:decoration-crust aria-[current=page]:decoration-crust"
          >
            {label}
          </NavLink>
        ))}
        <SignOutButton />
      </nav>
      {children}
    </>
  );
}
