import type { SocialPlatform } from "@/types/theme";

export const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  x: "X (Twitter)",
  youtube: "YouTube",
  tiktok: "TikTok",
};

/** Profile URL prefixes used to prefill a new link. */
export const SOCIAL_BASE_URLS: Record<SocialPlatform, string> = {
  facebook: "https://facebook.com/",
  instagram: "https://instagram.com/",
  x: "https://x.com/",
  youtube: "https://youtube.com/",
  tiktok: "https://tiktok.com/",
};

/** A new social link for the first platform not used yet, or null if all are. */
export function nextSocialLink(
  links: readonly { platform?: unknown }[],
): { platform: SocialPlatform; url: string } | null {
  const used = new Set(links.map((link) => link.platform));
  const platform = (
    Object.keys(SOCIAL_PLATFORM_LABELS) as SocialPlatform[]
  ).find((p) => !used.has(p));
  return platform ? { platform, url: SOCIAL_BASE_URLS[platform] } : null;
}
