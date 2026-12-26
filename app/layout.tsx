import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import SiteFrame from "@/components/layout/SiteFrame";
import Providers from "@/components/Providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Ankit Pawar — Principal Software Engineer | Full Stack Developer",
    template: "%s | Ankit Pawar",
  },
  description:
    "Principal Software Engineer at OSTTRA with 8+ years in software. See how I led a six-engineer trading team and built an AI demo builder for sales teams.",
  metadataBase: new URL("https://ankpaw.vercel.app"),
  openGraph: {
    type: "website",
    images: [{ url: "/portfolio/routes.webp", alt: "A hiker looking out over a mountain trail at sunrise" }],
    locale: "en_US",
    url: "https://ankpaw.vercel.app",
    siteName: "Ankit Pawar",
    title: "Ankit Pawar — Principal Software Engineer | Full Stack Developer",
    description:
      "Principal Software Engineer at OSTTRA with 8+ years in software. See how I led a six-engineer trading team and built an AI demo builder for sales teams.",
  },
  icons: {
    icon: "/portfolio/mark.svg",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${jetbrainsMono.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col">
        <Providers>
          <SiteFrame>{children}</SiteFrame>
        </Providers>
      </body>
    </html>
  );
}
