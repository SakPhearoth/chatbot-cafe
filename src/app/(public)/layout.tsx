import { ViewTransition } from "react";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { PhoneNav } from "@/components/site/phone-nav";
import { ScrollToTop } from "@/components/site/scroll-to-top";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <ViewTransition>
        <main>{children}</main>
      </ViewTransition>
      <Footer />
      <ScrollToTop />
      <PhoneNav />
    </>
  );
}
