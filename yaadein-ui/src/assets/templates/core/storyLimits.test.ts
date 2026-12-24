import { describe, expect, it } from "vitest";
import { STORY_LIMITS, getStoryLimitIssues } from "./storyLimits";
import type { StoryContent } from "./types";

function makeStory(): StoryContent {
  return {
    scheduleDays: [
      {
        day: "Friday",
        events: [{ time: "6:00 PM", title: "Welcome dinner", description: "Drinks on the terrace" }],
      },
    ],
    womenAttire: "Linen dresses",
    menAttire: "Light suits",
    hotels: [{ name: "Hotel A", tag: "Closest", description: "5 minutes away" }],
    faqs: [{ question: "Parking?", answer: "Yes, on site." }],
    giftNote: "Your presence is the gift.",
    directGiftDetails: "",
    chapters: {
      countdownEyebrow: "a",
      countdownScript: "b",
      countdownQuote: "c",
      whereScript: "d",
      venueBlurb: "e",
      galleryScript: "f",
      galleryQuote: "g",
      scheduleScript: "h",
      dressScript: "i",
      dressSubtitle: "j",
      stayScript: "k",
      giftScript: "l",
      faqScript: "m",
      closingScript: "n",
      closingNote: "o",
    },
  };
}

describe("getStoryLimitIssues", () => {
  it("accepts a small story", () => {
    expect(getStoryLimitIssues(makeStory())).toEqual([]);
  });

  it("flags too many days", () => {
    const story = makeStory();
    story.scheduleDays = Array.from({ length: STORY_LIMITS.maxDays + 1 }, () => story.scheduleDays[0]);
    expect(getStoryLimitIssues(story)).toContain(
      `scheduleDays has more than ${STORY_LIMITS.maxDays} items`
    );
  });

  it("flags too many hotels and faqs", () => {
    const story = makeStory();
    story.hotels = Array.from({ length: STORY_LIMITS.maxHotels + 1 }, () => story.hotels[0]);
    story.faqs = Array.from({ length: STORY_LIMITS.maxFaqs + 1 }, () => story.faqs[0]);
    const issues = getStoryLimitIssues(story);
    expect(issues).toContain(`hotels has more than ${STORY_LIMITS.maxHotels} items`);
    expect(issues).toContain(`faqs has more than ${STORY_LIMITS.maxFaqs} items`);
  });

  it("flags text that is too long and names the field", () => {
    const story = makeStory();
    story.scheduleDays[0].events[0].title = "x".repeat(STORY_LIMITS.label + 1);
    story.chapters.venueBlurb = "y".repeat(STORY_LIMITS.longText + 1);
    story.chapters.closingNote = "z".repeat(STORY_LIMITS.text + 1);
    const issues = getStoryLimitIssues(story);
    expect(issues).toContain(`scheduleDays[0].events[0].title is longer than ${STORY_LIMITS.label} characters`);
    expect(issues).toContain(`chapters.venueBlurb is longer than ${STORY_LIMITS.longText} characters`);
    expect(issues).toContain(`chapters.closingNote is longer than ${STORY_LIMITS.text} characters`);
  });

  it("allows the long limit on venueBlurb but not on other chapters", () => {
    const story = makeStory();
    story.chapters.venueBlurb = "y".repeat(STORY_LIMITS.text + 1);
    expect(getStoryLimitIssues(story)).toEqual([]);
  });
});