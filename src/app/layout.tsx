import type { Metadata } from "next";
import { Caprasimo, Kantumruy_Pro } from "next/font/google";
import { site } from "@content/site";
import "./globals.css";

const caprasimo = Caprasimo({ weight: "400", subsets: ["latin"], variable: "--font-caprasimo" });
const kantumruy = Kantumruy_Pro({ subsets: ["latin"], variable: "--font-kantumruy" });

export const metadata: Metadata = {
  title: { default: `${site.name}, Phnom Penh (demo)`, template: `%s | ${site.name}` },
  description: `${site.intro} ${site.demoNotice}`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${caprasimo.variable} ${kantumruy.variable}`}>
      <body>{children}</body>
    </html>
  );
}
