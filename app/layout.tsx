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

// Runs before first paint: skips the splash if it was already shown in this tab.
// Open the site with ?splash=1 to force it again (handy for testing).
const splashCheck = `var d=document.documentElement;try{if(matchMedia("(max-width:768px),(pointer:coarse)").matches||(navigator.hardwareConcurrency||8)<=4)d.classList.add("splash-lite");if(location.search.indexOf("splash=1")>-1){sessionStorage.removeItem("skgt_splash")}else if(sessionStorage.getItem("skgt_splash")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("splash-done")}}catch(e){}setTimeout(function(){d.classList.add("splash-done")},7000);`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: splashCheck }} />
      </head>
      <body className={`${poppins.className} overflow-x-clip bg-white text-[#111] antialiased`}>
        <ScrollReset />
        <ScrollProgress />
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}