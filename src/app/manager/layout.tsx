import type { Metadata } from "next";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = { title: "Manager", robots: { index: false, follow: false } };

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="page-gutter py-2 md:py-3.5">
        <Logo />
      </header>
      <main className="pb-24">{children}</main>
    </>
  );
}
