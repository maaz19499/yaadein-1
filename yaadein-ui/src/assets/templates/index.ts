// Core types, presets, Yaadein Event mapper & category definitions
export * from "./core/types";
export * from "./core/defaults";
export * from "./core/fonts";

// Lightweight metadata registry & code-split loader map
export * from "./registry";

// Code-split dynamic renderer & shared primitives
export { DynamicTemplateRenderer } from "./engine/DynamicTemplateRenderer";
export type { DynamicTemplateRendererProps } from "./engine/DynamicTemplateRenderer";
export { TemplateFontLoader } from "./engine/TemplateFontLoader";
export { RevealOverlay } from "./engine/RevealOverlay";
export { CountdownTimer } from "./engine/CountdownTimer";
export { ShareInviteButton } from "./engine/ShareInviteButton";
export { WhatsAppRsvp } from "./engine/WhatsAppRsvp";
export { AudioPlayerPill } from "./engine/AudioPlayerPill";
export { YaadeinGalleryBridge } from "./engine/YaadeinGalleryBridge";
export { useScrollReveal } from "./engine/useScrollReveal";
export type { ScrollRevealOptions } from "./engine/useScrollReveal";

// Live Interactive Template Studio
export { TemplateStudio } from "./studio/TemplateStudio";
export type { TemplateStudioProps } from "./studio/TemplateStudio";
