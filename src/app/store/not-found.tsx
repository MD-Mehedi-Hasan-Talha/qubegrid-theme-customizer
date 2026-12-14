import { PublicStore } from "@/components/public-store/public-store";

/** Unknown store paths render the store's own 404 inside its header and footer. */
export default function StoreNotFound() {
  return <PublicStore />;
}
