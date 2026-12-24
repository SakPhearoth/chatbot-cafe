import type { Metadata } from "next";
import { faq } from "@content/faq";
import { FaqSection } from "@/components/site/faq-section";
import { PageTitle } from "@/components/ui/page-title";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about opening hours, working here, food and drinks, allergies and paying.",
};

export default function FAQPage() {
  return (
    <>
      <PageTitle>FAQ</PageTitle>
      {faq.map((group) => (
        <FaqSection key={group.slug} {...group} />
      ))}
    </>
  );
}
