import type { Metadata, Viewport } from "next";
import "../globals.css";
import { poppins } from "@/lib/fonts";
import { viewport as seoViewport } from "@/lib/seo";

// The admin's own root layout. The website's is app/[locale]/layout.tsx; keeping them apart lets
// the website pages be cached while the admin stays live.
export const metadata: Metadata = {
  title: "STELZ Admin",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = seoViewport;

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="bg-[#f4f6f9] text-neutral-900 font-sans antialiased">{children}</body>
    </html>
  );
}
