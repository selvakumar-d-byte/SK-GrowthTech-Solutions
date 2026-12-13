import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import ScrollProgress from "@/components/ScrollProgress";
import ScrollReset from "@/components/ScrollReset";
import WhatsAppButton from "@/components/WhatsAppButton";
import { SITE } from "@/lib/site";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const description =
  "Career-focused internship programs for students: guided 7-day internships with real tasks, mentor feedback and a completion certificate.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "SK GrowthTech Solutions | Internship Programs for Students",
    template: "%s | SK GrowthTech Solutions",
  },
  description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: "SK GrowthTech Solutions | Internship Programs for Students",
    description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${poppins.className} overflow-x-clip bg-white text-[#111] antialiased`}>
        <ScrollReset />
        <ScrollProgress />
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}