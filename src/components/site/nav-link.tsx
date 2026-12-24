"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

/** A link that marks itself when its page is open. Style it with aria-[current=page]. */
export function NavLink(props: ComponentProps<typeof Link>) {
  return <Link aria-current={usePathname() === props.href ? "page" : undefined} {...props} />;
}
