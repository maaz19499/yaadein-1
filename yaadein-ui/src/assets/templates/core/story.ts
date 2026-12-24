import type { InviteData, StoryContent } from "./types";
import { STORY_SAMPLES } from "./storySamples";

const FALLBACK_TEMPLATE_ID = "wedding-azure-sea-vows";

/** Story text to render: the customer's own, else the template's sample. */
export function resolveStory(data: Pick<InviteData, "story">, templateId: string): StoryContent {
  return data.story ?? STORY_SAMPLES[templateId] ?? STORY_SAMPLES[FALLBACK_TEMPLATE_ID];
}