import { memo } from "react";
import { SOCIAL_PLATFORM_LABELS } from "@/config/social";
import type { FooterSettings } from "@/types/theme";
import { SOCIAL_ICONS } from "../social-icons";
import { StoreLink } from "../store-navigation";

/** Replaces `{year}` and `{store}` in the copyright text. */
export function formatCopyright(
  template: string,
  storeName: string,
  year: number,
) {
  return template
    .replaceAll("{year}", String(year))
    .replaceAll("{store}", storeName);
}

export const StoreFooter = memo(function StoreFooter({
  settings,
  storeName,
}: {
  settings: FooterSettings;
  storeName: string;
}) {
  const name = storeName.trim() || "Your store";
  const { description, socialLinks, copyright } = settings;

  return (
    <footer className="bg-store-secondary text-store-on-secondary">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 @2xl:flex-row @2xl:justify-between @2xl:px-8">
        <div className="flex max-w-md flex-col gap-3">
          <p className="text-lg font-bold wrap-anywhere">{name}</p>
          {description.trim() && (
            <p className="text-sm wrap-anywhere opacity-80">{description}</p>
          )}
        </div>
        {socialLinks.length > 0 && (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold">Follow us</p>
            <ul className="flex gap-2">
              {socialLinks.map((link) => {
                const Icon = SOCIAL_ICONS[link.platform];
                return (
                  <li key={link.id}>
                    <StoreLink
                      href={link.url}
                      aria-label={SOCIAL_PLATFORM_LABELS[link.platform]}
                      className="flex size-10 items-center justify-center rounded-full border border-current/25 transition hover:bg-current/10"
                    >
                      <Icon className="size-5" aria-hidden />
                    </StoreLink>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
      {copyright.trim() && (
        <div className="border-t border-current/15">
          <p className="mx-auto max-w-6xl px-4 py-5 text-xs wrap-anywhere opacity-70 @2xl:px-8">
            {formatCopyright(copyright, name, new Date().getFullYear())}
          </p>
        </div>
      )}
    </footer>
  );
});
