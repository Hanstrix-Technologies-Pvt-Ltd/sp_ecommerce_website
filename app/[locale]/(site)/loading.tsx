// app/[locale]/(site)/loading.tsx: kept inside (site) so it does not wrap the catch-all 404 page
// (a loading screen starts the response early, which turned 404s into 200s)
"use client";

import BrandLoader from "@/components/common/BrandLoader";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-9999 grid place-items-center bg-white">
      <BrandLoader />
    </div>
  );
}
