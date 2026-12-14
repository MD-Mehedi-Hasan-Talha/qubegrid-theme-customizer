export interface UrlRules {
  /** Accept site-relative links such as `/shop` or `#sale`. */
  allowRelative?: boolean;
  /** Accept `data:image/...` URLs produced by local uploads. */
  allowDataImage?: boolean;
  /** Treat an empty string as valid (the field is optional). */
  allowEmpty?: boolean;
}

/** Returns an error message, or null when `value` is acceptable under `rules`. */
export function validateUrl(
  value: string,
  rules: UrlRules = {},
): string | null {
  const trimmed = value.trim();
  if (trimmed === "") return rules.allowEmpty ? null : "Enter a URL.";

  if (rules.allowDataImage && trimmed.startsWith("data:image/")) return null;

  if (rules.allowRelative && /^[/#?]/.test(trimmed)) {
    return /\s/.test(trimmed) ? "Links cannot contain spaces." : null;
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return rules.allowRelative
      ? "Use a full URL (https://…) or a path starting with /."
      : "Use a full URL starting with https://.";
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return "Only http and https links are allowed.";
  }
  if (!url.hostname.includes(".") && url.hostname !== "localhost") {
    return "That domain doesn't look complete.";
  }
  return null;
}

export const LINK_RULES: UrlRules = { allowRelative: true };
export const IMAGE_RULES: UrlRules = {
  allowRelative: true,
  allowDataImage: true,
  allowEmpty: true,
};
export const SOCIAL_RULES: UrlRules = {};
