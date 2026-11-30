import { Poppins } from "next/font/google";

/**
 * Site font, shared by the website layout (app/[locale]/layout.tsx) and the admin layout
 * (app/admin/layout.tsx). Latin subset only to keep the file small; the fallback shows while
 * it loads.
 */
export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans",
  preload: true,
  fallback: ["system-ui", "-apple-system", "sans-serif"],
});
