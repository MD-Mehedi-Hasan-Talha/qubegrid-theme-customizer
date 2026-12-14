import { notFound } from "next/navigation";
import { PublicStore } from "@/components/public-store/public-store";
import { DEFAULT_PAGES, PAGE_IDS } from "@/config/default-pages";
import { matchStoreRoute } from "@/lib/store-routes";

/** The six store pages are known at build time. */
export function generateStaticParams() {
  return PAGE_IDS.map((id) => ({
    slug: DEFAULT_PAGES[id].path.split("/").filter(Boolean),
  }));
}

export default async function StorePage({
  params,
}: PageProps<"/store/[[...slug]]">) {
  const { slug } = await params;
  if (!matchStoreRoute(`/${(slug ?? []).join("/")}`)) notFound();
  return <PublicStore />;
}
