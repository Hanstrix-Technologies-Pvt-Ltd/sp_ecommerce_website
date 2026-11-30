import { cache } from "react";
import { prisma } from "./db";
import type { PublicClient, PublicGalleryItem, PublicProject, PublicTestimonial } from "./types";
import { content as enGalleryFallback } from "@/data/locale/en/GalleryContent";
import { content as enHomeFallback } from "@/data/locale/en/HomeFooterContent";

function pickTitle(locale: string, en: string, de: string) {
  return locale === "de" && de ? de : en || de;
}

/**
 * Public pages wait at most this long for the database before showing the built-in content.
 * The CMS client retries slow connections for much longer (fine for the admin), but a visitor
 * shouldn't stare at a blank page while Neon wakes up or if the database is down.
 */
const PUBLIC_QUERY_TIMEOUT_MS = process.env.NEXT_PHASE === "phase-production-build" ? 30000 : 8000;

/**
 * What to do when the database can't be read.
 * The public pages are built once and then served from Vercel's cache, so whatever a page shows
 * when it is built stays up until the next admin save (or the daily refresh). On Vercel we
 * therefore never cache the built-in content: throwing makes Next keep the last good version of
 * the page (or fail the deploy, which leaves the current site live) and try again later.
 * Locally (no VERCEL env var) the built-in content is shown so the site still works offline.
 */
function fallbackOrThrow<T>(section: string, error: unknown, fallback: T): T {
  if (process.env.VERCEL) throw error;
  console.error(`[cms] ${section} unavailable, showing built-in content:`, error instanceof Error ? error.message : error);
  return fallback;
}

function withTimeout<T>(promise: Promise<T>, ms = PUBLIC_QUERY_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`CMS query timed out after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/*
 * When to show the built-in (static) content instead of the CMS:
 * - the database can't be reached in time, or
 * - the table has never had any content (fresh, unseeded database).
 * If content exists but the admin has hidden/unpublished all of it, that choice is respected
 * (the section is left empty) instead of the old static content silently coming back.
 */

/*
 * Caching: the public pages themselves are cached (built once, served from Vercel's cache), so
 * these queries only run when a page is (re)built: at deploy, after an admin save
 * (revalidatePublicSite) or by the daily refresh set in app/[locale]/layout.tsx.
 * There used to be a second cache for these rows (unstable_cache). It was removed because, with
 * cached pages, an admin save rebuilt the page from the old rows and the change never showed.
 * React cache() only shares one query between the components of the same page build.
 */

const loadGalleryRows = cache(async () => {
  const items = await prisma.galleryItem.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, section: true, imageUrl: true, altText: true, title: true, titleDe: true, category: true },
  });
  const tableEmpty = !items.length && (await prisma.galleryItem.count()) === 0;
  return { items, tableEmpty };
});

const loadProjectRows = cache(async () => {
  const rows = await prisma.project.findMany({
    where: { status: "published" },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true, title: true, coverImageUrl: true, location: true, spaces: true, spacesDe: true,
      instagramUrl: true, slug: true,
    },
  });
  const tableEmpty = !rows.length && (await prisma.project.count()) === 0;
  return { rows, tableEmpty };
});

const loadClientRows = cache(async () => {
  const rows = await prisma.client.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, logoUrl: true, websiteUrl: true },
  });
  const tableEmpty = !rows.length && (await prisma.client.count()) === 0;
  return { rows, tableEmpty };
});

const loadTestimonialRows = cache(async () => {
  const rows = await prisma.testimonial.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, title: true, youtubeId: true },
  });
  const tableEmpty = !rows.length && (await prisma.testimonial.count()) === 0;
  return { rows, tableEmpty };
});

/** Testimonial videos on the Clients page, in the admin's order. */
export async function getPublicTestimonials(): Promise<PublicTestimonial[]> {
  try {
    const { rows, tableEmpty } = await withTimeout(loadTestimonialRows());
    return tableEmpty ? FALLBACK_TESTIMONIALS : rows;
  } catch (error) {
    return fallbackOrThrow("testimonials", error, FALLBACK_TESTIMONIALS);
  }
}

// The videos the page showed before testimonials moved into the admin.
const FALLBACK_TESTIMONIALS: PublicTestimonial[] = [
  { id: "static-1", title: "TGN Lotus Elite Mall", youtubeId: "hp3cmrW7xsM" },
  { id: "static-2", title: "Mr. Anil Kumar", youtubeId: "njkMD_fyX-I" },
  { id: "static-3", title: "Trusted by our customers", youtubeId: "MO3C_pTyy-g" },
];

/** Published gallery items for public carousels. */
export async function getPublicGallery(locale: string): Promise<{
  gallery: { title: string; items: PublicGalleryItem[] };
  concepts: { title: string; items: PublicGalleryItem[] };
}> {
  const staticTitles = locale === "de"
    ? await import("@/data/locale/de/GalleryContent").then((m) => m.content)
    : enGalleryFallback;
  const staticContent = {
    gallery: staticTitles.gallery as { title: string; items: PublicGalleryItem[] },
    concepts: staticTitles.concepts as { title: string; items: PublicGalleryItem[] },
  };

  try {
    const { items, tableEmpty } = await withTimeout(loadGalleryRows());
    if (tableEmpty) return staticContent;

    const installations = items
      .filter((i) => i.section === "installation")
      .map((i) => ({
        id: i.id,
        image: i.imageUrl,
        altText: i.altText || i.title || "Gallery image",
        category: i.category || undefined,
      }));

    const concepts = items
      .filter((i) => i.section === "concept")
      .map((i) => ({
        id: i.id,
        image: i.imageUrl,
        title: pickTitle(locale, i.title, i.titleDe),
        altText: i.altText || pickTitle(locale, i.title, i.titleDe) || "Concept image",
        category: i.category || undefined,
      }));

    return {
      gallery: { title: staticTitles.gallery.title, items: installations },
      concepts: { title: staticTitles.concepts.title, items: concepts },
    };
  } catch (error) {
    return fallbackOrThrow("gallery", error, staticContent);
  }
}

/** Published key projects (Footprint carousel). */
export async function getPublicProjects(locale: string): Promise<PublicProject[]> {
  const staticProjects = (enHomeFallback.footprint.projects as unknown as PublicProject[]) ?? [];
  try {
    const { rows, tableEmpty } = await withTimeout(loadProjectRows());
    if (tableEmpty) return staticProjects;

    return rows.map((p) => ({
      id: p.id,
      name: p.title,
      image: p.coverImageUrl,
      location: p.location,
      spaces: pickTitle(locale, p.spaces, p.spacesDe) || undefined,
      instagram: p.instagramUrl || undefined,
      slug: p.slug,
    }));
  } catch (error) {
    return fallbackOrThrow("projects", error, staticProjects);
  }
}

/** Active clients for logos. */
export async function getPublicClients(): Promise<PublicClient[]> {
  try {
    const { rows, tableEmpty } = await withTimeout(loadClientRows());
    if (tableEmpty) return fallbackClients();
    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      logoUrl: c.logoUrl,
      websiteUrl: c.websiteUrl || undefined,
    }));
  } catch (error) {
    return fallbackOrThrow("clients", error, fallbackClients());
  }
}

function fallbackClients(): PublicClient[] {
  const logos = [
    "sattva", "brigade", "shriram", "purvankara", "phoenix", "kalyani", "sumadura",
    "vaishnavi", "confident", "bhartiya", "vamsiram", "suvarna", "indiqube", "manipal",
    "concorde", "pavani", "tamara", "ginger", "supreme", "divyasree", "gar", "swojas",
    "sapra", "cmr", "skav", "dmart", "lohia", "durga", "sparsh", "aragen", "apurupadeco",
    "taksh", "esic", "ushodaya", "nanik", "maavi",
  ];
  const jpg = new Set(["sumadura", "tamara", "apurupadeco"]);
  return logos.map((name) => ({
    id: `static-${name}`,
    name,
    logoUrl: `/assets/clients/${name}.${jpg.has(name) ? "jpg" : "webp"}`,
  }));
}
