import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/app/[locale]/(site)/components/PageHeader";
import { ArrowRight } from "lucide-react";
import { getPageLocale, type LocaleParams } from "@/lib/i18n/locale";
import { getPageCopy } from "@/lib/i18n/pageCopy";
import { buildLocalizedMetadata } from "@/lib/i18n/metadata";
import { getPublicClients, getPublicTestimonials } from "@/lib/cms/public";
import type { PublicClient } from "@/lib/cms/types";

const GUTTERS = {
  partnersGrid: "px-6 tablet:px-12 laptop:px-16 desktop:px-24",
  testimonials: "px-4 tablet:px-8 laptop:px-12 desktop:px-16",
};

function BlueArrow() {
  return (
    <span
      aria-hidden
      className="inline-block h-4 w-4 bg-[#006DDB]"
      style={{
        WebkitMaskImage: "url(/assets/backgrounds/arrow.svg)",
        maskImage: "url(/assets/backgrounds/arrow.svg)",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}

function DocLogo({ client }: { client: PublicClient }) {
  const CUT = 45;
  const needsExtraPadding = /sumadur/i.test(client.name) || /sumadur/i.test(client.logoUrl);

  return (
    <div
      className="relative aspect-square bg-white ring-1 ring-gray-200 shadow-sm transition tablet:hover:shadow-md"
      style={{
        clipPath: `polygon(
          0 0,
          calc(100% - ${CUT}px) 0,
          100% ${CUT}px,
          100% 100%,
          0 100%
        )`,
        borderRadius: "18px",
      }}
    >
      <div className="absolute inset-0 flex items-center justify-center p-6 tablet:p-7">
        <div className={`relative ${needsExtraPadding ? "w-[60%] h-[60%]" : "w-full h-full"}`}>
          <Image
            src={client.logoUrl}
            alt={`${client.name} logo`}
            fill
            className="object-contain"
            sizes="(max-width: 640px) 44vw, (max-width: 1024px) 22vw, 12vw"
          />
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await getPageLocale(params);
  const copy = await getPageCopy(locale);
  const meta = copy.clients.metadata;
  return buildLocalizedMetadata(locale, {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    images: [meta.ogImage],
    pathname: meta.canonical,
  });
}

export default async function ClientsPage({ params }: LocaleParams) {
  const locale = await getPageLocale(params);
  const [copy, clients, testimonials] = await Promise.all([
    getPageCopy(locale),
    getPublicClients(),
    getPublicTestimonials(),
  ]);
  const c = copy.clients;

  return (
    <>
      <PageHeader
        title={c.header.title}
        breadcrumbLabel={c.header.breadcrumb}
        homeLabel={copy.common.homeLabel}
        imageSrc={c.header.background}
      />

      <section className="relative bg-cover bg-center py-6 tablet:py-10" style={{ backgroundImage: "url(/assets/backgrounds/clients.webp)" }}>
        <div className="w-full px-5 text-center">
          <div className="flex items-center justify-center gap-2">
            <BlueArrow />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#006DDB] tablet:text-sm">
              {c.partners.label}
            </span>
          </div>

          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 tablet:mt-3 tablet:text-[55px]">
            {c.partners.title}
          </h2>

          <p className="mt-3 w-full text-base leading-7 text-neutral-600 hover:text-red-500 tablet:mt-4 tablet:text-lg tablet:leading-8">
            {c.partners.body}
          </p>
        </div>

        <div className={`mx-auto w-full max-w-[1600px] ${GUTTERS.partnersGrid}`}>
          {clients.length ? (
            <div className="mx-auto mt-8 grid grid-cols-2 gap-y-0 gap-x-5 sm:grid-cols-3 tablet:mt-10 tablet:grid-cols-4 tablet:gap-x-6 laptop:grid-cols-5 desktop:grid-cols-6">
              {clients.map((client) => (
                <DocLogo key={client.id} client={client} />
              ))}
            </div>
          ) : (
            <p className="mt-8 text-center text-sm text-neutral-500">Client logos will appear here soon.</p>
          )}
        </div>
      </section>

      <section className="bg-white py-10 tablet:py-12">
        <div className={`mx-auto w-full max-w-[1500px] ${GUTTERS.testimonials}`}>
          <div className="flex items-center gap-2">
            <BlueArrow />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#006DDB] tablet:text-[15px]">
              {c.testimonials.label}
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-6 tablet:mt-6 tablet:flex-row tablet:items-center tablet:justify-between">
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-gray-900 tablet:text-5xl">
              {c.testimonials.title}
            </h2>

            <Link
              href="https://www.google.com/maps/place/STELZ+Multiparking+-+Manufacturer+of+Multi+Level+Car+Parking+Systems/@13.0035729,77.4623786,17z/data=!4m8!3m7!1s0x3bae3b00384a6735:0xaf079752fd6e8573!8m2!3d13.0035677!4d77.4649589!9m1!1b1!16s%2Fg%2F11w95qqm8l?authuser=0&entry=ttu&g_ep=EgoyMDI2MDQwOC4wIKXMDSoASAFQAw%3D%3D"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-4 self-start rounded-sm bg-[#006DDB] px-9 py-5 font-medium text-white transition hover:bg-[#0a3a85] tablet:self-auto tablet:gap-5"
            >
              {c.testimonials.ctaLabel}
              <ArrowRight className="h-6 w-6" strokeWidth={2.25} />
            </Link>
          </div>

          {/* Videos are managed in the admin (Testimonials). */}
          <div className="mt-8 grid grid-cols-1 gap-6 tablet:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.id} className="aspect-video overflow-hidden rounded-sm ring-1 ring-gray-200 shadow-sm">
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube.com/embed/${t.youtubeId}`}
                  title={t.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
