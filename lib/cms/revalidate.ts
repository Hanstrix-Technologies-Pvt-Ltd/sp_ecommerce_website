import { revalidatePath } from "next/cache";

/**
 * Refresh every public page after a CMS change.
 *
 * The public pages are built once and served from the cache. CMS content appears on several of
 * them (home, gallery, clients, about, services) in both languages (/en/..., /de/...), so this
 * marks every page under the website layout (app/[locale]/layout.tsx) as out of date. The next
 * visit to each page rebuilds it with fresh database rows, so the change shows straight away.
 * The site is small, so rebuilding it all is cheap.
 */
export function revalidatePublicSite() {
  revalidatePath("/[locale]", "layout");
}
