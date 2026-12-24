import { describe, expect, it } from "vitest";
import { REVIEWED_LANGUAGES, UI_STRINGS, formatString, getStrings } from "./strings";
import type { LanguageCode } from "./types";

const LANGUAGES = Object.keys(UI_STRINGS) as LanguageCode[];
const EN_KEYS = Object.keys(UI_STRINGS.en).sort();

function placeholders(text: string): string[] {
  return (text.match(/\{(\w+)\}/g) ?? []).sort();
}

describe("UI strings", () => {
  it("covers the five launch languages", () => {
    expect([...LANGUAGES].sort()).toEqual(["en", "kn", "ml", "ta", "te"]);
  });

  it.each(LANGUAGES)("%s has exactly the same keys as English", (lang) => {
    expect(Object.keys(UI_STRINGS[lang]).sort()).toEqual(EN_KEYS);
  });

  it.each(LANGUAGES)("%s has no empty strings", (lang) => {
    for (const [key, value] of Object.entries(UI_STRINGS[lang])) {
      expect(value.trim().length, `${lang}.${key}`).toBeGreaterThan(0);
    }
  });

  it.each(LANGUAGES)("%s keeps the same placeholders as English", (lang) => {
    for (const key of EN_KEYS) {
      const k = key as keyof typeof UI_STRINGS.en;
      expect(placeholders(UI_STRINGS[lang][k]), `${lang}.${key}`).toEqual(
        placeholders(UI_STRINGS.en[k])
      );
    }
  });

  it("only marks real languages as reviewed", () => {
    for (const lang of REVIEWED_LANGUAGES) {
      expect(LANGUAGES).toContain(lang);
    }
  });
});

describe("getStrings", () => {
  it("returns English when no language is given", () => {
    expect(getStrings(undefined)).toBe(UI_STRINGS.en);
  });

  it("returns the requested language", () => {
    expect(getStrings("kn")).toBe(UI_STRINGS.kn);
  });

  it("falls back to English for an unknown code", () => {
    expect(getStrings("xx" as LanguageCode)).toBe(UI_STRINGS.en);
  });
});

describe("formatString", () => {
  it("fills placeholders", () => {
    expect(formatString("Tap · {current}/{total}", { current: 2, total: 6 })).toBe("Tap · 2/6");
  });

  it("leaves unknown placeholders untouched", () => {
    expect(formatString("Moment {n} {x}", { n: 1 })).toBe("Moment 1 {x}");
  });
});