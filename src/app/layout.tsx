import type { Metadata, Viewport } from "next";
import { Anek_Telugu, Ysabeau_Office } from "next/font/google";
import { site } from "@/lib/site-config";
import "./globals.css";

/* One family for English and Telugu. The Telugu letters load by themselves when a Telugu word is
   shown; only the Latin ones are fetched ahead. */
const upright = Anek_Telugu({ variable: "--font-upright", subsets: ["latin"] });
/* what a customer says is set in a soft italic; it does not compete with the first screen */
const italic = Ysabeau_Office({
  variable: "--font-italic",
  subsets: ["latin"],
  style: "italic",
  preload: false,
});

const shareImage = {
  url: "/images/brand/og-image.png",
  width: 1200,
  height: 630,
  alt: "TLB Studios. We build AI for business. AI agents, business software and generative creative work.",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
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
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: [shareImage.url],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#051024",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${upright.variable} ${italic.variable}`}
    >
      <body>{children}
        {/* visitor counts; the file exists only on the live site, once Web Analytics is on in Vercel */}
        {process.env.VERCEL_ENV === "production" && <script defer src="/_vercel/insights/script.js" />}
      </body>
    </html>
  );
}
