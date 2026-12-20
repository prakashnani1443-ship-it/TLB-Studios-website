import type { Metadata, Viewport } from "next";
import { Hind_Guntur, Inter, Kalam, Plus_Jakarta_Sans, Sora } from "next/font/google";
import { site } from "@/lib/site-config";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
// Wordmark only: the official logo is set in Sora.
const sora = Sora({ variable: "--font-sora", subsets: ["latin"], weight: ["500", "700"], preload: false });
const telugu = Hind_Guntur({ variable: "--font-telugu", subsets: ["telugu"], weight: ["700"], preload: false });
const kalam = Kalam({ variable: "--font-hand", subsets: ["latin"], weight: ["400"], preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: "%s | TLB Studios",
  },
  description: site.description,
  authors: [{ name: "TLB Studios" }],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: site.url,
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [
      {
        url: "/images/brand/og-image.png",
        width: 1200,
        height: 630,
        alt: "Websites, Enquiry Flows & Digital Systems for Growing Businesses. TLB Studios, Secunderabad, Hyderabad.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/images/brand/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0f14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${inter.variable} ${sora.variable} ${telugu.variable} ${kalam.variable} antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-ink text-foreground font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to main content
        </a>
        <Navbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
