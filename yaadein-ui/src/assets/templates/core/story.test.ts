import { describe, expect, it } from "vitest";
import { resolveStory } from "./story";
import { STORY_SAMPLES } from "./storySamples";

describe("resolveStory", () => {
  it("prefers the customer's story", () => {
    const own = { ...STORY_SAMPLES["wedding-azure-sea-vows"], giftNote: "Mine" };
    expect(resolveStory({ story: own }, "wedding-mediterranean-balcony")).toBe(own);
  });

  it("falls back to the template sample", () => {
    expect(resolveStory({}, "wedding-mediterranean-balcony")).toBe(
      STORY_SAMPLES["wedding-mediterranean-balcony"]
    );
  });

  it("falls back to a known sample for an unknown template id", () => {
    expect(resolveStory({}, "nope")).toBe(STORY_SAMPLES["wedding-azure-sea-vows"]);
  });
});