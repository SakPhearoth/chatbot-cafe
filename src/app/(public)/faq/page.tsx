import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = { title: "FAQ" };

export default function FAQPage() {
  return <ComingSoon title="FAQ" />;
}
