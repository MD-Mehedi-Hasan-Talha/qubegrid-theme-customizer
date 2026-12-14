import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { createElement, type ImgHTMLAttributes } from "react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

// next/image needs the Next.js runtime; a plain <img> is enough for tests.
vi.mock("next/image", () => ({
  default: (
    props: ImgHTMLAttributes<HTMLImageElement> & {
      fill?: boolean;
      priority?: boolean;
    },
  ) => {
    const imgProps = { ...props };
    delete imgProps.fill;
    delete imgProps.priority;
    return createElement("img", imgProps);
  },
}));

// next/font loaders are compiled away by Next; in tests each returns a stub font.
vi.mock("next/font/google", () => {
  const font = (options: { variable?: string } = {}) => ({
    className: "font-stub",
    variable: options.variable ?? "",
    style: { fontFamily: "stub" },
  });
  return {
    Geist: font,
    Geist_Mono: font,
    Inter: font,
    Poppins: font,
    Playfair_Display: font,
    DM_Serif_Display: font,
    Space_Grotesk: font,
  };
});

// Browser APIs that Radix and Framer Motion expect but jsdom does not provide.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??=
  ResizeObserverStub as unknown as typeof ResizeObserver;

window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList;

Element.prototype.scrollIntoView ??= () => {};
Element.prototype.scrollTo ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};
