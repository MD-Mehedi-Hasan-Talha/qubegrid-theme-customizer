import { memo } from "react";

export const AnnouncementBar = memo(function AnnouncementBar({
  text,
}: {
  text: string;
}) {
  return (
    <section
      aria-label="Announcement"
      className="bg-store-secondary px-4 py-2 text-center text-xs font-medium tracking-wide wrap-anywhere text-store-on-secondary"
    >
      {text}
    </section>
  );
});
