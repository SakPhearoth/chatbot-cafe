import { ViewTransition } from "react";
import { Chat } from "@/components/chat/chat";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { PhoneNav } from "@/components/site/phone-nav";
import { ScrollToTop } from "@/components/site/scroll-to-top";

// Every public page is rebuilt at most every five minutes, so "Sold out today" clears after midnight.
export const revalidate = 300;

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
      <Chat />
    </>
  );
}
