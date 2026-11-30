// app/(site)/page.tsx
import type { Metadata } from "next";
import Hero from "./components/Hero";
import FootprintCarousel from "./components/FootprintCarousel";
import ParkingModelsCarousel, { type ModelItem } from "./components/ParkingModelsCarousel";
import { getPageLocale, type LocaleParams } from "@/lib/i18n/locale";
import { buildLocalizedMetadata } from "@/lib/i18n/metadata";
import { SITE_URL } from "@/lib/i18n/config";
import { getFooterContent } from "@/lib/i18n/content";
import { getPageCopy } from "@/lib/i18n/pageCopy";
import { getPublicProjects } from "@/lib/cms/public";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await getPageLocale(params);
  // German home page gets the German title/description (it used to show the English ones).
  const meta = locale === "de" ? (await getFooterContent(locale)).content.meta : null;
  return buildLocalizedMetadata(locale, {
    title: meta?.title ?? "STELZ Multiparking | Innovative Automated Parking Solutions",
    description:
      meta?.description ??
      "Discover STELZ Multiparking's cutting-edge automated parking systems. Engineering tomorrow's smart parking solutions for modern cities.",
    keywords: [
      "automated parking",
      "parking solutions",
      "mechanical parking systems",
      "smart parking technology",
      "STELZ parking",
    ],
    images: [`${SITE_URL}/assets/home/Logo.webp`],
    pathname: "/",
  });
}

export default async function Home({ params }: LocaleParams) {
  const locale = await getPageLocale(params);
  const [footerModule, copy, projects] = await Promise.all([
    getFooterContent(locale),
    getPageCopy(locale),
    getPublicProjects(locale),
  ]);
  const footerContent = footerModule.content;
  const heroContent = footerContent?.hero ?? { taglines: [], images: [], highlights: [] };
  const modelItems = (footerContent.models.items as ModelItem[]) ?? [];

  return (
    <main className="flex flex-col">
      <Hero content={heroContent} />
      <FootprintCarousel
        content={{
          title: copy.home.footprint.title,
          projects,
          labels: {
            carSpaces: copy.home.footprint.carSpaces,
            location: copy.home.footprint.location,
          },
        }}
      />
      <ParkingModelsCarousel
        items={modelItems}
        title={footerContent.models.title ?? "Parking Models"}
      />
    </main>
  );
}
