import type { StoryContent } from "./types";

/** Keep in sync with the invitation content schema on the server (B3). */
export const STORY_LIMITS = {
  maxDays: 8,
  maxEventsPerDay: 8,
  maxHotels: 8,
  maxFaqs: 10,
  /** Names, tags, times, headings. */
  label: 80,
  /** Descriptions, attire, chapter lines. */
  text: 300,
  /** FAQ answers, gift note, venue blurb. */
  longText: 600,
} as const;

/** Returns human-readable problems. An empty array means the story is within limits. */
export function getStoryLimitIssues(story: StoryContent): string[] {
  const issues: string[] = [];

  const checkText = (path: string, value: string | undefined, max: number) => {
    if (value && value.length > max) {
      issues.push(`${path} is longer than ${max} characters`);
    }
  };
  const checkCount = (path: string, count: number, max: number) => {
    if (count > max) issues.push(`${path} has more than ${max} items`);
  };

  checkCount("scheduleDays", story.scheduleDays.length, STORY_LIMITS.maxDays);
  story.scheduleDays.forEach((day, d) => {
    checkText(`scheduleDays[${d}].day`, day.day, STORY_LIMITS.label);
    checkCount(`scheduleDays[${d}].events`, day.events.length, STORY_LIMITS.maxEventsPerDay);
    day.events.forEach((ev, e) => {
      checkText(`scheduleDays[${d}].events[${e}].time`, ev.time, STORY_LIMITS.label);
      checkText(`scheduleDays[${d}].events[${e}].title`, ev.title, STORY_LIMITS.label);
      checkText(`scheduleDays[${d}].events[${e}].description`, ev.description, STORY_LIMITS.text);
    });
  });

  checkCount("hotels", story.hotels.length, STORY_LIMITS.maxHotels);
  story.hotels.forEach((hotel, i) => {
    checkText(`hotels[${i}].name`, hotel.name, STORY_LIMITS.label);
    checkText(`hotels[${i}].tag`, hotel.tag, STORY_LIMITS.label);
    checkText(`hotels[${i}].description`, hotel.description, STORY_LIMITS.text);
    checkText(`hotels[${i}].bookingNote`, hotel.bookingNote, STORY_LIMITS.text);
  });

  checkCount("faqs", story.faqs.length, STORY_LIMITS.maxFaqs);
  story.faqs.forEach((faq, i) => {
    checkText(`faqs[${i}].question`, faq.question, STORY_LIMITS.text);
    checkText(`faqs[${i}].answer`, faq.answer, STORY_LIMITS.longText);
  });

  checkText("womenAttire", story.womenAttire, STORY_LIMITS.text);
  checkText("menAttire", story.menAttire, STORY_LIMITS.text);
  checkText("giftNote", story.giftNote, STORY_LIMITS.longText);
  checkText("directGiftDetails", story.directGiftDetails, STORY_LIMITS.text);

  for (const [key, value] of Object.entries(story.chapters)) {
    const max = key === "venueBlurb" ? STORY_LIMITS.longText : STORY_LIMITS.text;
    checkText(`chapters.${key}`, value, max);
  }

  return issues;
}