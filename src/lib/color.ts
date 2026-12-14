import type { HexColor } from "@/types/theme";

const HEX_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

export function isHexColor(value: string): value is HexColor {
  return HEX_PATTERN.test(value);
}

/** Expands `#abc` to `#AABBCC`; returns null for anything that is not a hex colour. */
export function normalizeHex(value: string): HexColor | null {
  const trimmed = value.trim();
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  if (!isHexColor(withHash)) return null;
  const digits =
    withHash.length === 4
      ? [...withHash.slice(1)].map((c) => c + c).join("")
      : withHash.slice(1);
  return `#${digits.toUpperCase()}`;
}

type Rgb = [r: number, g: number, b: number];

export function hexToRgb(hex: HexColor): Rgb {
  const normalized = normalizeHex(hex) ?? "#000000";
  const n = Number.parseInt(normalized.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex([r, g, b]: Rgb): HexColor {
  const toHex = (c: number) =>
    Math.round(Math.min(255, Math.max(0, c)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase() as HexColor;
}

/** WCAG 2.x relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance(hex: HexColor): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colours, from 1 to 21. */
export function contrastRatio(a: HexColor, b: HexColor): number {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort(
    (x, y) => y - x,
  ) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

export const LIGHT_TEXT: HexColor = "#FFFFFF";
export const DARK_TEXT: HexColor = "#111111";

/** Screen luminance as defined by APCA (simple 2.4 exponent plus a soft black clamp). */
function apcaLuminance(hex: HexColor): number {
  const [r, g, b] = hexToRgb(hex).map((c) => (c / 255) ** 2.4) as Rgb;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  return y < 0.022 ? y + (0.022 - y) ** 1.414 : y;
}

/**
 * APCA lightness contrast (Lc) of `text` on `background`, roughly -108 to 106.
 * Positive for dark text on a light background, negative for light on dark.
 * Unlike the WCAG 2 ratio, it tracks perception: WCAG 2 rates black on teal
 * (#0D9488) as better than white, while APCA and the human eye prefer white.
 */
export function apcaContrast(text: HexColor, background: HexColor): number {
  const yText = apcaLuminance(text);
  const yBg = apcaLuminance(background);
  if (yBg > yText) {
    const s = (yBg ** 0.56 - yText ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (yBg ** 0.65 - yText ** 0.62) * 1.14;
  return s > -0.1 ? 0 : (s + 0.027) * 100;
}

/** Picks white or near-black text, whichever reads better on `background` (APCA). */
export function readableTextOn(background: HexColor): HexColor {
  return Math.abs(apcaContrast(LIGHT_TEXT, background)) >=
    Math.abs(apcaContrast(DARK_TEXT, background))
    ? LIGHT_TEXT
    : DARK_TEXT;
}

/** Linear mix in sRGB: `amount` 0 returns `a`, 1 returns `b`. */
export function mix(a: HexColor, b: HexColor, amount: number): HexColor {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return rgbToHex(ca.map((c, i) => c + (cb[i]! - c) * amount) as Rgb);
}

/**
 * Darkens `color` just enough to reach `minRatio` contrast against `background`,
 * so a pale brand colour still works for text links and outlined buttons.
 */
export function inkOn(
  color: HexColor,
  background: HexColor = LIGHT_TEXT,
  minRatio = 4.5,
): HexColor {
  for (let amount = 0; amount <= 1; amount += 0.05) {
    const candidate = mix(color, "#000000", amount);
    if (contrastRatio(candidate, background) >= minRatio) return candidate;
  }
  return DARK_TEXT;
}
