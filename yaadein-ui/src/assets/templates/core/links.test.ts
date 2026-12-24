import { describe, expect, it } from "vitest";
import { buildMapsLink, buildWhatsAppLink } from "./links";

describe("buildMapsLink", () => {
  it("passes https urls through", () => {
    expect(buildMapsLink("https://maps.app.goo.gl/abc")).toBe("https://maps.app.goo.gl/abc");
  });

  it("does not pass http urls through", () => {
    const link = buildMapsLink("http://evil.example/x");
    expect(link.startsWith("https://www.google.com/maps/search/")).toBe(true);
  });

  it("neutralises script schemes", () => {
    const link = buildMapsLink("javascript:alert(1)");
    expect(link.startsWith("https://www.google.com/maps/search/")).toBe(true);
    expect(link).not.toContain("javascript:alert");
  });

  it("encodes plain text queries", () => {
    expect(buildMapsLink("Taj Palace, Mumbai")).toBe(
      "https://www.google.com/maps/search/?api=1&query=Taj%20Palace%2C%20Mumbai"
    );
  });
});


describe("buildWhatsAppLink", () => {
  it("formats a number with country code and spaces", () => {
    expect(buildWhatsAppLink("+91 98200 11223", "Hi")).toBe("https://wa.me/919820011223?text=Hi");
  });

  it("assumes India for a bare 10-digit number", () => {
    expect(buildWhatsAppLink("98200 11223", "Hi")).toBe("https://wa.me/919820011223?text=Hi");
  });

  it("drops leading zeros", () => {
    expect(buildWhatsAppLink("00919820011223", "Hi")).toBe("https://wa.me/919820011223?text=Hi");
  });

  it("encodes the message", () => {
    expect(buildWhatsAppLink("+919820011223", "A & B")).toBe(
      "https://wa.me/919820011223?text=A%20%26%20B"
    );
  });

  it("returns null for missing or implausible numbers", () => {
    expect(buildWhatsAppLink(undefined, "Hi")).toBeNull();
    expect(buildWhatsAppLink("", "Hi")).toBeNull();
    expect(buildWhatsAppLink("12345", "Hi")).toBeNull();
    expect(buildWhatsAppLink("1234567890123456", "Hi")).toBeNull();
  });
});