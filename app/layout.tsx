import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Shell from "@/components/Shell";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://clinic-lead-crm-nextjs.vercel.app"),
  title: "Clinic Lead CRM — reply to every clinic enquiry in under a minute",
  description: "Clinic Lead CRM helps dental, skin and hair clinics reply to WhatsApp and Instagram enquiries fast, track follow-ups and measure conversion. Built with Next.js and TypeScript; demo data only.",
  applicationName: "Clinic Lead CRM",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Clinic Lead CRM",
    description: "Reply to every clinic enquiry in under a minute — and never miss a follow-up.",
    url: "https://clinic-lead-crm-nextjs.vercel.app",
    siteName: "Clinic Lead CRM",
    type: "website",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Clinic Lead CRM logo" }],
  },
  twitter: { card: "summary", title: "Clinic Lead CRM", description: "Reply to every clinic enquiry in under a minute — and never miss a follow-up.", images: ["/icon-512.png"] },
};

export const viewport = { themeColor: "#4f46e5" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
