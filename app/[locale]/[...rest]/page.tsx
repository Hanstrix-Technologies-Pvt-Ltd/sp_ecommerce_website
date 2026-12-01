import { notFound } from "next/navigation";

// Any website URL that matches no page. The site and admin have separate root layouts, so there
// is no app-wide not-found page; this sends unknown URLs to the standard 404 inside the website
// layout (with the menu and footer) and answers with a real 404 status.
export default function UnknownPage() {
  notFound();
}
