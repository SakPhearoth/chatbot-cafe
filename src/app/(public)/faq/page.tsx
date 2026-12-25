import type { Metadata } from "next";
import { FaqSection } from "@/components/site/faq-section";
import { PageTitle } from "@/components/ui/page-title";
import { getFaq } from "@/server/cafe/faq";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about opening hours, working here, food and drinks, allergies and paying.",
};

export default async function FAQPage() {
  const faq = await getFaq();

  return (
    <>
      <PageTitle>FAQ</PageTitle>
      {faq.map((group) => (
        <FaqSection key={group.slug} {...group} />
      ))}
    </>
  );
}
