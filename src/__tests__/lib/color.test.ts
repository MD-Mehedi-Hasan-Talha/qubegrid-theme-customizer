import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  inkOn,
  mix,
  normalizeHex,
  readableTextOn,
} from "@/lib/color";

describe("normalizeHex", () => {
  it("accepts 3- and 6-digit hex with or without #", () => {
    expect(normalizeHex("#abc")).toBe("#AABBCC");
    expect(normalizeHex("0d9488")).toBe("#0D9488");
  });

  it("rejects anything else", () => {
    expect(normalizeHex("#12345")).toBeNull();
    expect(normalizeHex("teal")).toBeNull();
  });
});

describe("contrast", () => {
  it("computes the WCAG ratio between black and white", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 0);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 5);
  });

  it("picks white text on dark colours and dark text on light ones", () => {
    expect(readableTextOn("#0F172A")).toBe("#FFFFFF");
    expect(readableTextOn("#4F46E5")).toBe("#FFFFFF");
    expect(readableTextOn("#FDE047")).toBe("#111111");
    expect(readableTextOn("#FFFFFF")).toBe("#111111");
  });

  it("darkens a pale colour until it is readable on white", () => {
    const ink = inkOn("#FDE047");
    expect(contrastRatio(ink, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(inkOn("#0F172A")).toBe("#0F172A");
  });
});

describe("mix", () => {
  it("interpolates between two colours", () => {
    expect(mix("#000000", "#FFFFFF", 0)).toBe("#000000");
    expect(mix("#000000", "#FFFFFF", 1)).toBe("#FFFFFF");
    expect(mix("#000000", "#FFFFFF", 0.5)).toBe("#808080");
  });
});
