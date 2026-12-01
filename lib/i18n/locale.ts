import { notFound } from "next/navigation";
import { type Locale, LOCALE_META, SITE_URL, isLocale } from "./config";
import { stripLocaleFromPath, translatePath } from "./slugMap";

/** Props of every page and layout under app/[locale]. */
export type LocaleParams = { params: Promise<{ locale: string }> };

/**
 * The page language, read from the URL (/en/..., /de/...; proxy.ts adds /en when it is missing).
 *
 * Read from the URL rather than request headers or cookies on purpose: those make Next render
 * the page on every visit, which used up the Vercel free plan's CPU allowance. With the locale
 * coming from the URL, every public page is built once and served from the cache until an admin
 * save refreshes it (lib/cms/revalidate.ts).
 */
export async function getPageLocale(params: LocaleParams["params"]): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

export function getHreflangAlternates(pathname: string) {
  const enPath = translatePath(pathname, "en");
  const dePath = translatePath(pathname, "de");
  return {
    [LOCALE_META.en.hrefLang]: `${SITE_URL}${enPath}`,
    [LOCALE_META.de.hrefLang]: `${SITE_URL}${dePath}`,
    // Version for visitors whose language matches neither (Google recommends x-default).
    "x-default": `${SITE_URL}${enPath}`,
  };
}

export function getCanonical(pathname: string, locale: Locale) {
  const localizedPath = translatePath(pathname, locale);
  return `${SITE_URL}${localizedPath}`;
}

export function getLocaleFromPathname(pathname: string): { locale: Locale; cleanedPath: string } {
  const { locale, segments } = stripLocaleFromPath(pathname);
  const cleanedPath = segments.length ? `/${segments.join("/")}` : "/";
  return { locale, cleanedPath };
}
