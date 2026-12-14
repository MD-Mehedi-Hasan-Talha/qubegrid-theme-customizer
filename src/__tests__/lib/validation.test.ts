import { describe, expect, it } from "vitest";
import {
  IMAGE_RULES,
  LINK_RULES,
  SOCIAL_RULES,
  validateUrl,
} from "@/lib/validation";

describe("validateUrl", () => {
  it("accepts relative paths and http(s) for links", () => {
    expect(validateUrl("/shop", LINK_RULES)).toBeNull();
    expect(validateUrl("#sale", LINK_RULES)).toBeNull();
    expect(validateUrl("https://qubegrid.com/x", LINK_RULES)).toBeNull();
  });

  it("rejects malformed links with a message", () => {
    expect(validateUrl("not a url", LINK_RULES)).toMatch(/full URL/);
    expect(validateUrl("/with space", LINK_RULES)).toMatch(/spaces/);
    expect(validateUrl("javascript:alert(1)", LINK_RULES)).toMatch(/http/);
    expect(validateUrl("https://localhostish", LINK_RULES)).toMatch(/domain/);
    expect(validateUrl("", LINK_RULES)).toMatch(/Enter/);
  });

  it("requires absolute URLs for social links", () => {
    expect(validateUrl("/instagram", SOCIAL_RULES)).not.toBeNull();
    expect(
      validateUrl("https://instagram.com/qubegrid", SOCIAL_RULES),
    ).toBeNull();
  });

  it("allows empty values and data URLs for images", () => {
    expect(validateUrl("", IMAGE_RULES)).toBeNull();
    expect(validateUrl("data:image/png;base64,AAAA", IMAGE_RULES)).toBeNull();
    expect(validateUrl("data:text/html,hi", IMAGE_RULES)).not.toBeNull();
  });
});
