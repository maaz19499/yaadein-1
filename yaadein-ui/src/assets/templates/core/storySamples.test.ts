import { describe, expect, it } from "vitest";
import { STORY_SAMPLES } from "./storySamples";
import { getStoryLimitIssues } from "./storyLimits";
import { TEMPLATE_SAMPLE_OVERRIDES } from "./themeSamples";

const CINEMATIC_IDS = [
  "wedding-mediterranean-balcony",
  "wedding-azure-sea-vows",
  "wedding-lavender-tulle",
  "wedding-blush-petals",
  "wedding-bordeaux-lace",
  "wedding-white-feathers",
  "wedding-crimson-key-door",
];

describe("story samples", () => {
  it.each(CINEMATIC_IDS)("%s has a sample that fits the limits", (id) => {
    expect(getStoryLimitIssues(STORY_SAMPLES[id])).toEqual([]);
  });

  it.each(CINEMATIC_IDS)("%s sample has content in every chapter", (id) => {
    for (const [key, value] of Object.entries(STORY_SAMPLES[id].chapters)) {
      expect(value.trim().length, `chapters.${key}`).toBeGreaterThan(0);
    }
  });

  it.each(CINEMATIC_IDS)("%s sample is attached to the template overrides", (id) => {
    expect(TEMPLATE_SAMPLE_OVERRIDES[id]?.story).toBe(STORY_SAMPLES[id]);
  });

  it("does not leak story into templates that do not use it", () => {
    const others = Object.entries(TEMPLATE_SAMPLE_OVERRIDES).filter(
      ([id]) => !CINEMATIC_IDS.includes(id)
    );
    for (const [id, sample] of others) {
      expect(sample.story, id).toBeUndefined();
    }
  });
});