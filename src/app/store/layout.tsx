import type { Metadata } from "next";

// Page titles and the store name are edited in the browser, so <PublicStore> sets
// the real "Page · Store" title on the client. This is only the fallback.
export const metadata: Metadata = { title: "Store" };

export default function StoreLayout({ children }: LayoutProps<"/store">) {
  return children;
}
