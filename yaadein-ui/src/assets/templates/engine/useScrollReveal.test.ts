import { describe, it, expect } from "vitest";
import { useScrollReveal } from "./useScrollReveal";

describe("useScrollReveal", () => {
  it("exports useScrollReveal function", () => {
    expect(typeof useScrollReveal).toBe("function");
  });
});
