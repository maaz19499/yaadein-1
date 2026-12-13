import type { EventCategory, TemplateMetadata } from "../core/types";
import { TEMPLATE_METADATA } from "./metadata";

export { TEMPLATE_METADATA } from "./metadata";
export { TEMPLATE_LOADERS } from "./loaders";

export function getTemplatesMetadataByCategory(category: EventCategory): TemplateMetadata[] {
  return TEMPLATE_METADATA.filter((tpl) => tpl.category === category);
}

export function getTemplateMetadataById(id: string): TemplateMetadata | undefined {
  return TEMPLATE_METADATA.find((tpl) => tpl.id === id);
}

export function searchTemplateMetadata(
  query: string,
  category?: EventCategory | "all"
): TemplateMetadata[] {
  const pool =
    !category || category === "all"
      ? TEMPLATE_METADATA
      : getTemplatesMetadataByCategory(category);
  const q = query.trim().toLowerCase();
  if (!q) return pool;
  return pool.filter(
    (tpl) =>
      tpl.name.toLowerCase().includes(q) ||
      tpl.tagline.toLowerCase().includes(q) ||
      tpl.aesthetic.toLowerCase().includes(q) ||
      tpl.revealStyle.toLowerCase().includes(q)
  );
}
