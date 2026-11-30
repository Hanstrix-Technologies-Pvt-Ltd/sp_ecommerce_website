import Link from "next/link";

// 404 page inside the website layout (menu and footer). Used for unknown URLs (see
// [...rest]/page.tsx) and anywhere a page calls notFound().
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-sm font-semibold tracking-widest text-[#2458a4]">404</p>
      <h1 className="mt-3 text-3xl font-semibold text-neutral-900">Page not found</h1>
      <p className="mt-3 text-neutral-600">
        The page you are looking for does not exist or has moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex rounded-sm bg-[#2458a4] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0e3e85]"
      >
        Go to the home page
      </Link>
    </main>
  );
}
