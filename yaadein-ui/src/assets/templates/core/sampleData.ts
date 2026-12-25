import type { EventCategory, InviteData } from "./types";
import { DEFAULT_INVITE_DATA } from "./defaults";
import { TEMPLATE_SAMPLE_OVERRIDES } from "./themeSamples";

/** Category defaults merged with the per-template sample copy (used by Studio and the public preview). */
export function buildThemeData(category: EventCategory, templateId: string): InviteData {
  const base = DEFAULT_INVITE_DATA[category];
  const sample = TEMPLATE_SAMPLE_OVERRIDES[templateId];
  if (!sample) return base;
  return {
    ...base,
    ...sample,
    venue: sample.venue ? { ...base.venue, ...sample.venue } : base.venue,
    dressCode: sample.dressCode ? sample.dressCode : base.dressCode,
    closing: sample.closing ? { ...base.closing, ...sample.closing } : base.closing,
  };
}
