import type { Metadata } from "next";
import PageHeader from "@/app/[locale]/(site)/components/PageHeader";
import GalleryCarousel from "./components/GalleryCarousel";
import ConceptCarousel from "./components/ConceptCarousel";
import { getPageLocale, type LocaleParams } from "@/lib/i18n/locale";
import { getPageCopy } from "@/lib/i18n/pageCopy";
import { buildLocalizedMetadata } from "@/lib/i18n/metadata";
import { getPublicGallery } from "@/lib/cms/public";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await getPageLocale(params);
  const copy = await getPageCopy(locale);
  const meta = copy.gallery.metadata;
  return buildLocalizedMetadata(locale, {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    images: [meta.ogImage],
    pathname: meta.canonical,
  });
}

export default async function GalleryPage({ params }: LocaleParams) {
  const locale = await getPageLocale(params);
  const [copy, galleryContent] = await Promise.all([getPageCopy(locale), getPublicGallery(locale)]);

  return (
    <>
      <PageHeader
        title={copy.gallery.header.title}
        breadcrumbLabel={copy.gallery.header.breadcrumb}
        homeLabel={copy.common.homeLabel}
        imageSrc={copy.gallery.header.background}
      />
      <main className="flex flex-col">
        <GalleryCarousel content={{ gallery: galleryContent.gallery }} />
        <ConceptCarousel
          content={{
            concepts: {
              title: galleryContent.concepts.title,
              items: galleryContent.concepts.items.map((item) => ({
                id: item.id,
                image: item.image,
                title: item.title || "",
                location: item.location,
              })),
            },
          }}
        />
      </main>
    </>
  );
}
