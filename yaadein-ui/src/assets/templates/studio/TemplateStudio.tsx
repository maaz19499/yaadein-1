"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Monitor,
  Music,
  Palette,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { EventCategory, InviteData, RevealStyle, TemplateMetadata } from "../core/types";
import { CATEGORY_LIST } from "../core/fonts";
import { DEFAULT_INVITE_DATA } from "../core/defaults";
import { TEMPLATE_SAMPLE_OVERRIDES } from "../core/themeSamples";
import { DEFAULT_OPENING_VIDEO_ID, OPENING_VIDEO_PRESETS } from "../core/openingVideos";
import { getTemplatesMetadataByCategory, searchTemplateMetadata } from "../registry";
import { DynamicTemplateRenderer } from "../engine/DynamicTemplateRenderer";

type EditorTab = "basics" | "honorees" | "itinerary" | "venue" | "rsvp";

export interface TemplateStudioProps {
  initialCategory?: EventCategory;
  initialTemplateId?: string;
  initialData?: InviteData;
  onAudioUpload?: (file: File) => Promise<string>;
  onPublishTemplate?: (payload: { template: TemplateMetadata; data: InviteData }) => void;
}

function InputLabel({ label, htmlFor }: { label: string; htmlFor: string }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1 block text-[11px] font-semibold tracking-wider text-[#6B6567] uppercase"
    >
      {label}
    </label>
  );
}

const MAX_AUDIO_SIZE_BYTES = 15 * 1024 * 1024;
const ALLOWED_AUDIO_EXT = /\.(mp3|wav|ogg|m4a|aac)$/i;

function buildThemeData(category: EventCategory, templateId: string): InviteData {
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

export function TemplateStudio({
  initialCategory = "wedding",
  initialTemplateId,
  initialData,
  onAudioUpload,
  onPublishTemplate,
}: TemplateStudioProps) {
  const defaultTemplateId =
    initialTemplateId ?? getTemplatesMetadataByCategory(initialCategory)[0].id;
  const [category, setCategory] = useState<EventCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(defaultTemplateId);

  const [dataByCategory, setDataByCategory] = useState<Record<EventCategory, InviteData>>(() => {
    const initialSet = {
      ...DEFAULT_INVITE_DATA,
      [initialCategory]: buildThemeData(initialCategory, defaultTemplateId),
    };
    if (!initialData) return initialSet;
    return {
      ...initialSet,
      [initialData.eventCategory]: initialData,
    };
  });
  const [editedCategories, setEditedCategories] = useState<Partial<Record<EventCategory, boolean>>>(
    () => (initialData ? { [initialData.eventCategory]: true } : {})
  );

  const [editorTab, setEditorTab] = useState<EditorTab>("basics");
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [liveRevealMode, setLiveRevealMode] = useState(false);
  const [revealOverride, setRevealOverride] = useState<RevealStyle | "default">("default");
  const [replayKey, setReplayKey] = useState(0);
  const [copiedJson, setCopiedJson] = useState(false);
  const [audioUploadError, setAudioUploadError] = useState<string | null>(null);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);
  const createdBlobUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const blobUrls = createdBlobUrlsRef.current;
    return () => {
      blobUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const visibleTemplates = useMemo(
    () => searchTemplateMetadata(searchQuery, searchQuery.trim() ? "all" : category),
    [searchQuery, category]
  );

  const selectedTemplate = useMemo(() => {
    const found = visibleTemplates.find((t) => t.id === selectedId);
    return found ?? visibleTemplates[0] ?? getTemplatesMetadataByCategory(category)[0];
  }, [visibleTemplates, selectedId, category]);

  const activeData = dataByCategory[selectedTemplate.category];

  useEffect(() => {
    if (previewScrollRef.current) {
      previewScrollRef.current.scrollTop = 0;
    }
  }, [selectedTemplate.id, category]);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFullscreen]);

  const updateActiveData = (updater: (prev: InviteData) => InviteData) => {
    const cat = selectedTemplate.category;
    setEditedCategories((prev) => ({ ...prev, [cat]: true }));
    setDataByCategory((prev) => ({
      ...prev,
      [cat]: updater(prev[cat]),
    }));
  };

  const applyTemplateSelection = (tpl: TemplateMetadata) => {
    setSelectedId(tpl.id);
    setLiveRevealMode(false);
    if (!editedCategories[tpl.category]) {
      setDataByCategory((prev) => ({
        ...prev,
        [tpl.category]: buildThemeData(tpl.category, tpl.id),
      }));
    }
  };

  const handleCategoryChange = (nextCategory: EventCategory) => {
    setCategory(nextCategory);
    setSearchQuery("");
    const first = getTemplatesMetadataByCategory(nextCategory)[0];
    if (first) applyTemplateSelection(first);
  };

  const handleReplayReveal = () => {
    if (previewScrollRef.current) {
      previewScrollRef.current.scrollTop = 0;
    }
    setLiveRevealMode(true);
    setReplayKey((k) => k + 1);
  };

  const handleResetCategoryData = () => {
    const cat = selectedTemplate.category;
    setEditedCategories((prev) => ({ ...prev, [cat]: false }));
    setDataByCategory((prev) => ({
      ...prev,
      [cat]: buildThemeData(cat, selectedTemplate.id),
    }));
  };

  const handleCopyConfig = async () => {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify({ templateId: selectedTemplate.id, data: activeData }, null, 2)
      );
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleAudioFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setAudioUploadError(null);
    if (!activeData.audio.rightsConfirmed) {
      setAudioUploadError("Please confirm music rights & licensing before uploading.");
      return;
    }

    const isValidType = file.type.startsWith("audio/") || ALLOWED_AUDIO_EXT.test(file.name);
    if (!isValidType) {
      setAudioUploadError("Unsupported format. Please upload MP3, WAV, OGG, M4A, or AAC.");
      return;
    }

    if (file.size > MAX_AUDIO_SIZE_BYTES) {
      setAudioUploadError("Audio file must be 15 MB or smaller.");
      return;
    }

    try {
      setIsUploadingAudio(true);
      let resolvedUrl: string;
      if (onAudioUpload) {
        resolvedUrl = await onAudioUpload(file);
      } else {
        resolvedUrl = URL.createObjectURL(file);
        createdBlobUrlsRef.current.push(resolvedUrl);
      }

      const cleanLabel = file.name.replace(/\.[^.]+$/, "");
      updateActiveData((p) => ({
        ...p,
        audio: {
          ...p.audio,
          enabled: true,
          sourceType: "upload",
          fileName: file.name,
          trackLabel: cleanLabel,
          audioUrl: resolvedUrl,
          rightsConfirmedAt: p.audio.rightsConfirmedAt ?? new Date().toISOString(),
        },
      }));
    } catch {
      setAudioUploadError("Could not process audio file. Please try again.");
    } finally {
      setIsUploadingAudio(false);
    }
  };

  const handleRemoveCustomAudio = () => {
    setAudioUploadError(null);
    updateActiveData((p) => ({
      ...p,
      audio: {
        ...p.audio,
        sourceType: "preset",
        fileName: undefined,
        audioUrl: undefined,
        trackLabel: DEFAULT_INVITE_DATA[p.eventCategory].audio.trackLabel,
      },
    }));
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1A1A2E] font-sans-jakarta">
      <header className="sticky top-0 z-30 border-b border-[#EDE8E1] bg-[#FDFCFA]/95 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C4622D] text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-serif-cormorant text-xl font-bold leading-none sm:text-2xl">
                Yaadein Invite Studio
              </h1>
              <p className="text-[11px] text-[#6B6567]">
Cinematic, Illustrated & Couture Templates · Live Content Editor              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#EDE8E1] bg-[#F5F1EC] p-0.5">
              <button
                type="button"
                onClick={() => setDevice("mobile")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  device === "mobile" ? "bg-white text-[#1A1A2E] shadow-xs" : "text-[#6B6567]"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile
              </button>
              <button
                type="button"
                onClick={() => setDevice("desktop")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  device === "desktop" ? "bg-white text-[#1A1A2E] shadow-xs" : "text-[#6B6567]"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                Desktop
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              aria-label="Open fullscreen preview"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EDE8E1] bg-white px-3 py-1.5 text-xs font-medium text-[#1A1A2E] hover:bg-[#F5F1EC]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Fullscreen
            </button>

            <button
              type="button"
              onClick={handleReplayReveal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4A853]/50 bg-[#D4A853]/10 px-3 py-1.5 text-xs font-semibold text-[#8A6420] hover:bg-[#D4A853]/20"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Replay Reveal
            </button>

            <button
              type="button"
              onClick={handleCopyConfig}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#EDE8E1] bg-white px-3 py-1.5 text-xs font-medium text-[#1A1A2E] hover:bg-[#F5F1EC]"
            >
              {copiedJson ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedJson ? "Copied JSON" : "Export JSON"}
            </button>

            <button
              type="button"
              onClick={() => onPublishTemplate?.({ template: selectedTemplate, data: activeData })}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C4622D] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#A8512A]"
            >
              <span>Use Template</span>
            </button>
          </div>
        </div>

        <div className="mx-auto mt-3 flex max-w-[1600px] items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORY_LIST.map((cat) => {
            const active = category === cat.id && !searchQuery.trim();
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "border-[#C4622D] bg-[#C4622D]/10 text-[#C4622D]"
                    : "border-[#EDE8E1] bg-white text-[#6B6567] hover:border-[#C4622D]/40"
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
                <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[10px]">
                  {getTemplatesMetadataByCategory(cat.id).length}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1600px] flex-1 gap-4 p-4 lg:grid-cols-12">
        <aside className="flex flex-col gap-3 rounded-2xl border border-[#EDE8E1] bg-white p-3.5 lg:col-span-3 lg:max-h-[calc(100vh-148px)] lg:overflow-y-auto">
          <div className="relative">
            <label htmlFor="studio-template-search" className="sr-only">
              Search templates
            </label>
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#A09B9D]" />
            <input
              id="studio-template-search"
              name="templateSearch"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onInput={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
              placeholder="Search templates..."
              className="w-full rounded-xl border border-[#EDE8E1] bg-[#FAF8F5] py-2 pr-8 pl-9 text-xs outline-none focus:border-[#C4622D]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear template search"
                onClick={() => setSearchQuery("")}
                className="absolute top-2 right-2 cursor-pointer rounded-full p-0.5 text-[#6B6567] hover:bg-black/5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {visibleTemplates.map((tpl) => {
              const isSelected = tpl.id === selectedTemplate.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplateSelection(tpl)}
                  className={`w-full cursor-pointer rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? "border-[#C4622D] bg-[#C4622D]/[0.04] ring-1 ring-[#C4622D]"
                      : "border-[#EDE8E1] bg-[#FDFCFA] hover:border-[#D4A853]"
                  }`}
                >
                  <div
                    className="mb-2.5 flex h-14 items-center justify-between rounded-lg border px-3"
                    style={{
                      backgroundColor: tpl.palette.bg,
                      borderColor: `${tpl.palette.accent}55`,
                      color: tpl.palette.text,
                    }}
                  >
                    <span className="font-serif-cormorant text-base font-semibold truncate">
                      {tpl.name}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <span
                        className="h-3 w-3 rounded-full border border-white/30"
                        style={{ backgroundColor: tpl.palette.accent }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-white/30"
                        style={{ backgroundColor: tpl.palette.surface }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold tracking-wider text-[#C4622D] uppercase">
                      {tpl.revealStyle}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#6B6567]">
                    {tpl.tagline}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        <section
          aria-label="Live Invite Editor"
          className="flex flex-col rounded-2xl border border-[#EDE8E1] bg-white lg:col-span-4 lg:max-h-[calc(100vh-148px)]"
        >
          <div className="flex items-center justify-between border-b border-[#EDE8E1] px-4 py-3">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-[#C4622D]" />
              <h2 className="text-sm font-bold">Live Invite Editor</h2>
            </div>
            <button
              type="button"
              onClick={handleResetCategoryData}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#6B6567] hover:text-[#C4622D]"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          <div className="flex gap-1 overflow-x-auto border-b border-[#EDE8E1] px-3 py-2 scrollbar-none">
            {(
              [
                ["basics", "Basics"],
                ["honorees", "Honorees"],
                ["itinerary", "Itinerary"],
                ["venue", "Venue & Dress"],
                ["rsvp", "RSVP, Music & Yaadein"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setEditorTab(id)}
                className={`shrink-0 cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  editorTab === id
                    ? "bg-[#1A1A2E] text-white"
                    : "text-[#6B6567] hover:bg-[#F5F1EC]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            {editorTab === "basics" && (
              <>
                <div>
                  <InputLabel
                    htmlFor="editor-sacred-verse"
                    label="Sacred Verse / Top Greeting (Optional)"
                  />
                  <input
                    id="editor-sacred-verse"
                    name="sacredVerse"
                    type="text"
                    value={activeData.sacredVerse ?? ""}
                    onChange={(e) =>
                      updateActiveData((p) => ({ ...p, sacredVerse: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <InputLabel htmlFor="editor-eyebrow" label="Eyebrow Tagline" />
                  <input
                    id="editor-eyebrow"
                    name="eyebrow"
                    type="text"
                    value={activeData.eyebrow}
                    onChange={(e) => updateActiveData((p) => ({ ...p, eyebrow: e.target.value }))}
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <InputLabel htmlFor="editor-headline" label="Main Headline" />
                  <input
                    id="editor-headline"
                    name="headline"
                    type="text"
                    value={activeData.headline}
                    onChange={(e) => updateActiveData((p) => ({ ...p, headline: e.target.value }))}
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-sm font-semibold"
                  />
                </div>
                <div>
                  <InputLabel htmlFor="editor-subheadline" label="Subheadline" />
                  <textarea
                    id="editor-subheadline"
                    name="subheadline"
                    rows={2}
                    value={activeData.subheadline}
                    onChange={(e) =>
                      updateActiveData((p) => ({ ...p, subheadline: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <InputLabel htmlFor="editor-display-date" label="Display Date" />
                    <input
                      id="editor-display-date"
                      name="displayDate"
                      type="text"
                      value={activeData.displayDate}
                      onChange={(e) =>
                        updateActiveData((p) => ({ ...p, displayDate: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <InputLabel htmlFor="editor-display-time" label="Display Time" />
                    <input
                      id="editor-display-time"
                      name="displayTime"
                      type="text"
                      value={activeData.displayTime}
                      onChange={(e) =>
                        updateActiveData((p) => ({ ...p, displayTime: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <InputLabel htmlFor="editor-reveal-override" label="Opening Reveal Override" />
                  <select
                    id="editor-reveal-override"
                    name="revealOverride"
                    value={revealOverride}
                    onChange={(e) => {
                      const next = e.target.value as RevealStyle | "default";
                      setRevealOverride(next);
                      if (next === "video") {
                        updateActiveData((p) => ({
                          ...p,
                          openingVideo: {
                            enabled: true,
                            videoId: p.openingVideo?.videoId || DEFAULT_OPENING_VIDEO_ID,
                          },
                        }));
                        handleReplayReveal();
                      } else if (next !== "default") {
                        updateActiveData((p) => ({
                          ...p,
                          openingVideo: p.openingVideo
                            ? { ...p.openingVideo, enabled: false }
                            : undefined,
                        }));
                      }
                    }}
                    className="w-full rounded-xl border border-[#EDE8E1] bg-white px-3 py-2 text-xs"
                  >
                    <option value="default">
                      Template Default ({selectedTemplate.revealStyle})
                    </option>
                    <option value="video">
                      Cinematic Video Envelope ({OPENING_VIDEO_PRESETS.length} Styles)
                    </option>
                    <option value="none">Instant Open (No Intro)</option>
                  </select>
                </div>

                {(revealOverride === "video" || activeData.openingVideo?.enabled) && (
                  <div className="space-y-2 rounded-xl border border-[#EDE8E1] bg-[#FAF8F5] p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-bold tracking-wider text-[#1A1A2E] uppercase">
                        Choose Opening Video ({OPENING_VIDEO_PRESETS.length})
                      </span>
                      <span className="rounded-full bg-[#C4622D]/10 px-2 py-0.5 text-[9.5px] font-semibold text-[#C4622D]">
                        Dynamic Overlay
                      </span>
                    </div>
                    <div className="grid max-h-[340px] grid-cols-2 gap-2 overflow-y-auto pr-1">
                      {OPENING_VIDEO_PRESETS.map((preset) => {
                        const isSelected =
                          (activeData.openingVideo?.videoId || DEFAULT_OPENING_VIDEO_ID) ===
                          preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setRevealOverride("video");
                              updateActiveData((p) => ({
                                ...p,
                                openingVideo: { enabled: true, videoId: preset.id },
                              }));
                              handleReplayReveal();
                            }}
                            className={`group cursor-pointer overflow-hidden rounded-lg border text-left transition ${
                              isSelected
                                ? "border-[#C4622D] bg-white ring-1 ring-[#C4622D]"
                                : "border-[#EDE8E1] bg-white hover:border-[#C4622D]/50"
                            }`}
                          >
                            <div className="relative h-20 w-full overflow-hidden bg-[#1A1A2E]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={preset.endFrameUrl}
                                alt={preset.label}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              {isSelected && (
                                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C4622D] text-white">
                                  <Check className="h-2.5 w-2.5" />
                                </span>
                              )}
                            </div>
                            <div className="p-1.5">
                              <p className="truncate text-[10px] font-semibold text-[#1A1A2E]">
                                {preset.label}
                              </p>
                              {preset.note && (
                                <p className="truncate text-[8.5px] text-[#8B6B5C]">
                                  {preset.note}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            {editorTab === "honorees" && (
              <>
                <div>
                  <InputLabel htmlFor="editor-hosts-line" label="Hosts Line" />
                  <input
                    id="editor-hosts-line"
                    name="hostsLine"
                    type="text"
                    value={activeData.hostsLine}
                    onChange={(e) =>
                      updateActiveData((p) => ({ ...p, hostsLine: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <InputLabel htmlFor="editor-invitation-msg" label="Invitation Message" />
                  <textarea
                    id="editor-invitation-msg"
                    name="invitationMessage"
                    rows={3}
                    value={activeData.invitationMessage}
                    onChange={(e) =>
                      updateActiveData((p) => ({ ...p, invitationMessage: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <InputLabel htmlFor="editor-primary-name" label="Honoree 1 Name" />
                    <input
                      id="editor-primary-name"
                      name="primaryName"
                      type="text"
                      value={activeData.honorees.primaryName}
                      onChange={(e) =>
                        updateActiveData((p) => ({
                          ...p,
                          honorees: { ...p.honorees, primaryName: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <InputLabel htmlFor="editor-monogram" label="Monogram / Crest" />
                    <input
                      id="editor-monogram"
                      name="monogram"
                      type="text"
                      value={activeData.honorees.monogram ?? ""}
                      onChange={(e) =>
                        updateActiveData((p) => ({
                          ...p,
                          honorees: { ...p.honorees, monogram: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <InputLabel htmlFor="editor-primary-subtext" label="Honoree 1 Family / Bio Line" />
                  <input
                    id="editor-primary-subtext"
                    name="primarySubtext"
                    type="text"
                    value={activeData.honorees.primarySubtext ?? ""}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        honorees: { ...p.honorees, primarySubtext: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <InputLabel htmlFor="editor-secondary-name" label="Honoree 2 Name (Optional)" />
                  <input
                    id="editor-secondary-name"
                    name="secondaryName"
                    type="text"
                    value={activeData.honorees.secondaryName ?? ""}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        honorees: { ...p.honorees, secondaryName: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <InputLabel htmlFor="editor-photo-url" label="Portrait Photo URL" />
                  <input
                    id="editor-photo-url"
                    name="photoUrl"
                    type="url"
                    value={activeData.honorees.photoUrl ?? ""}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        honorees: { ...p.honorees, photoUrl: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
              </>
            )}

            {editorTab === "itinerary" && (
              <div className="space-y-3">
                {activeData.itinerary.map((ev, index) => (
                  <div
                    key={ev.id}
                    className="space-y-2 rounded-xl border border-[#EDE8E1] bg-[#FAF8F5] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#C4622D] uppercase">
                        Event {index + 1}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove Event ${index + 1}`}
                        onClick={() =>
                          updateActiveData((p) => ({
                            ...p,
                            itinerary: p.itinerary.filter((item) => item.id !== ev.id),
                          }))
                        }
                        className="cursor-pointer text-[#A09B9D] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      id={`itinerary-title-${ev.id}`}
                      name={`itineraryTitle-${index}`}
                      aria-label={`Event ${index + 1} Title`}
                      type="text"
                      value={ev.title}
                      onChange={(e) =>
                        updateActiveData((p) => ({
                          ...p,
                          itinerary: p.itinerary.map((item) =>
                            item.id === ev.id ? { ...item, title: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Ceremony / Event Title"
                      className="w-full rounded-lg border border-[#EDE8E1] bg-white px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        id={`itinerary-date-${ev.id}`}
                        name={`itineraryDate-${index}`}
                        aria-label={`Event ${index + 1} Date`}
                        type="text"
                        value={ev.date}
                        onChange={(e) =>
                          updateActiveData((p) => ({
                            ...p,
                            itinerary: p.itinerary.map((item) =>
                              item.id === ev.id ? { ...item, date: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="Date"
                        className="w-full rounded-lg border border-[#EDE8E1] bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        id={`itinerary-time-${ev.id}`}
                        name={`itineraryTime-${index}`}
                        aria-label={`Event ${index + 1} Time`}
                        type="text"
                        value={ev.time}
                        onChange={(e) =>
                          updateActiveData((p) => ({
                            ...p,
                            itinerary: p.itinerary.map((item) =>
                              item.id === ev.id ? { ...item, time: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="Time"
                        className="w-full rounded-lg border border-[#EDE8E1] bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <input
                      id={`itinerary-venue-${ev.id}`}
                      name={`itineraryVenue-${index}`}
                      aria-label={`Event ${index + 1} Venue`}
                      type="text"
                      value={ev.venueName}
                      onChange={(e) =>
                        updateActiveData((p) => ({
                          ...p,
                          itinerary: p.itinerary.map((item) =>
                            item.id === ev.id ? { ...item, venueName: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Venue Name"
                      className="w-full rounded-lg border border-[#EDE8E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    updateActiveData((p) => ({
                      ...p,
                      itinerary: [
                        ...p.itinerary,
                        {
                          id: `event-${Date.now()}`,
                          title: "New Celebration",
                          date: activeData.displayDate,
                          time: "7:00 PM Onwards",
                          venueName: activeData.venue.name,
                          address: activeData.venue.city,
                          mapQuery: activeData.venue.mapQueryOrUrl,
                        },
                      ],
                    }))
                  }
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#C4622D] py-2 text-xs font-semibold text-[#C4622D] hover:bg-[#C4622D]/5"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Itinerary Event
                </button>
              </div>
            )}

            {editorTab === "venue" && (
              <>
                <div>
                  <InputLabel htmlFor="editor-venue-name" label="Primary Venue Name" />
                  <input
                    id="editor-venue-name"
                    name="venueName"
                    type="text"
                    value={activeData.venue.name}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        venue: { ...p.venue, name: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <InputLabel htmlFor="editor-venue-address" label="Address" />
                  <input
                    id="editor-venue-address"
                    name="venueAddress"
                    type="text"
                    value={activeData.venue.addressLine1}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        venue: { ...p.venue, addressLine1: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <InputLabel htmlFor="editor-venue-maps" label="Google Maps Query or URL" />
                  <input
                    id="editor-venue-maps"
                    name="venueMapsQuery"
                    type="text"
                    value={activeData.venue.mapQueryOrUrl}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        venue: { ...p.venue, mapQueryOrUrl: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <InputLabel htmlFor="editor-dress-code" label="Dress Code Title" />
                  <input
                    id="editor-dress-code"
                    name="dressCodeTitle"
                    type="text"
                    value={activeData.dressCode?.title ?? ""}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        dressCode: {
                          title: e.target.value,
                          note: p.dressCode?.note,
                          swatches: p.dressCode?.swatches ?? ["#1A1A2E", "#D4A853", "#F5F1EC"],
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
              </>
            )}

            {editorTab === "rsvp" && (
              <>
                <label
                  htmlFor="editor-rsvp-enabled"
                  className="flex items-center justify-between rounded-xl border border-[#EDE8E1] p-3 text-xs font-semibold"
                >
                  <span>Show WhatsApp RSVP</span>
                  <input
                    id="editor-rsvp-enabled"
                    name="rsvpEnabled"
                    type="checkbox"
                    checked={activeData.rsvp.enabled}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        rsvp: { ...p.rsvp, enabled: e.target.checked },
                      }))
                    }
                  />
                </label>
                <div>
                  <InputLabel htmlFor="editor-rsvp-deadline" label="RSVP Deadline Text" />
                  <input
                    id="editor-rsvp-deadline"
                    name="rsvpDeadline"
                    type="text"
                    value={activeData.rsvp.deadlineText}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        rsvp: { ...p.rsvp, deadlineText: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                </div>
                                <div>
                  <InputLabel htmlFor="editor-rsvp-whatsapp" label="WhatsApp number for RSVPs" />
                  <input
                    id="editor-rsvp-whatsapp"
                    name="rsvpWhatsapp"
                    type="tel"
                    inputMode="tel"
                    placeholder="+91 98200 11223"
                    value={activeData.rsvp.whatsappNumber ?? ""}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        rsvp: { ...p.rsvp, whatsappNumber: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs"
                  />
                  <p className="mt-1 text-[10px] text-[#6B6567]">
                    Guests tap the button to message this number. The button is hidden until a valid number is entered.
                  </p>
                </div>
                <label
                  htmlFor="editor-gallery-enabled"
                  className="flex items-center justify-between rounded-xl border border-[#EDE8E1] p-3 text-xs font-semibold"
                >
                  <span className="font-semibold">
                    Include Yaadein Live Photo Gallery & QR Pass (Optional Add-On)
                  </span>
                  <input
                    id="editor-gallery-enabled"
                    name="yaadeinGalleryEnabled"
                    type="checkbox"
                    checked={activeData.yaadeinGallery.enabled}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        yaadeinGallery: { ...p.yaadeinGallery, enabled: e.target.checked },
                      }))
                    }
                  />
                </label>
                {activeData.yaadeinGallery.enabled && (
                  <>
                <div>
                  <InputLabel htmlFor="editor-gallery-slug" label="Yaadein Event Slug (/e/[slug])" />
                  <input
                    id="editor-gallery-slug"
                    name="yaadeinEventSlug"
                    type="text"
                    value={activeData.yaadeinGallery.eventSlug}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        yaadeinGallery: { ...p.yaadeinGallery, eventSlug: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <InputLabel htmlFor="editor-gallery-pin" label="Guest PIN (4 digits)" />
                  <input
                    id="editor-gallery-pin"
                    name="yaadeinGuestPin"
                    type="text"
                    maxLength={4}
                    value={activeData.yaadeinGallery.guestPin ?? ""}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        yaadeinGallery: { ...p.yaadeinGallery, guestPin: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[#EDE8E1] px-3 py-2 text-xs font-mono"
                  />
                </div>
                  </>
                )}
                <label
                  htmlFor="editor-audio-enabled"
                  className="flex items-center justify-between rounded-xl border border-[#EDE8E1] p-3 text-xs font-semibold"
                >
                  <span>Ambient Background Music Toggle</span>
                  <input
                    id="editor-audio-enabled"
                    name="audioEnabled"
                    type="checkbox"
                    checked={activeData.audio.enabled}
                    onChange={(e) =>
                      updateActiveData((p) => ({
                        ...p,
                        audio: { ...p.audio, enabled: e.target.checked },
                      }))
                    }
                  />
                </label>

                {activeData.audio.enabled && (
                  <div className="space-y-3 rounded-xl border border-[#EDE8E1] bg-[#FAF8F5] p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A1A2E]">
                        <Music className="h-3.5 w-3.5 text-[#C4622D]" />
                        Custom Invitation Music
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#6B6567]">
                        {activeData.audio.sourceType === "upload"
                          ? "Uploaded Track"
                          : activeData.audio.sourceType === "url"
                          ? "Custom URL"
                          : "Built-in Ambient"}
                      </span>
                    </div>

                    {/* Mandatory Copyright & Licensing Attestation */}
                    <label
                      htmlFor="editor-audio-rights"
                      className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#D4A853]/45 bg-[#FFFDF8] p-3 text-[11px] leading-relaxed text-[#2A211B]"
                    >
                      <input
                        id="editor-audio-rights"
                        name="audioRightsConfirmed"
                        type="checkbox"
                        className="mt-0.5 shrink-0"
                        checked={Boolean(activeData.audio.rightsConfirmed)}
                        onChange={(e) => {
                          const confirmed = e.target.checked;
                          setAudioUploadError(null);
                          updateActiveData((p) => ({
                            ...p,
                            audio: confirmed
                              ? {
                                  ...p.audio,
                                  rightsConfirmed: true,
                                  rightsConfirmedAt: new Date().toISOString(),
                                }
                              : {
                                  ...p.audio,
                                  rightsConfirmed: false,
                                  rightsConfirmedAt: undefined,
                                  sourceType: "preset",
                                  fileName: undefined,
                                  audioUrl: undefined,
                                  trackLabel: DEFAULT_INVITE_DATA[p.eventCategory].audio.trackLabel,
                                },
                          }));
                        }}
                      />
                      <span>
                        <strong className="inline-flex items-center gap-1 font-semibold text-[#8A6420]">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Music Rights Confirmation:
                        </strong>{" "}
                        I confirm that I own the copyright or hold valid licenses/permissions to use
                        and share any music I upload or link, and I accept sole responsibility for
                        any copyright claims.
                      </span>
                    </label>

                    <div>
                      <InputLabel htmlFor="editor-audio-label" label="Track Display Name" />
                      <input
                        id="editor-audio-label"
                        name="audioTrackLabel"
                        type="text"
                        value={activeData.audio.trackLabel}
                        onChange={(e) =>
                          updateActiveData((p) => ({
                            ...p,
                            audio: { ...p.audio, trackLabel: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-[#EDE8E1] bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    <div>
                      <InputLabel
                        htmlFor="editor-audio-upload"
                        label="Upload Audio File (MP3, WAV, M4A, OGG · Max 15 MB)"
                      />
                      <label
                        htmlFor="editor-audio-upload"
                        className={`flex items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-2.5 text-xs font-semibold transition-colors ${
                          activeData.audio.rightsConfirmed
                            ? "cursor-pointer border-[#C4622D] bg-white text-[#C4622D] hover:bg-[#C4622D]/5"
                            : "cursor-not-allowed border-[#EDE8E1] bg-black/[0.03] text-[#A09B9D]"
                        }`}
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {isUploadingAudio
                            ? "Uploading track..."
                            : activeData.audio.rightsConfirmed
                            ? "Choose Audio File"
                            : "Confirm music rights above to upload"}
                        </span>
                      </label>
                      <input
                        id="editor-audio-upload"
                        name="audioFileUpload"
                        type="file"
                        accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/aac,audio/mp4,.mp3,.wav,.ogg,.m4a,.aac"
                        disabled={!activeData.audio.rightsConfirmed || isUploadingAudio}
                        onChange={handleAudioFileSelected}
                        className="sr-only"
                      />
                    </div>

                    {activeData.audio.audioUrl && (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#2D7A5F]/30 bg-[#2D7A5F]/10 px-3 py-2 text-[11px] text-[#1E4D3B]">
                        <span className="truncate font-medium">
                          Active: {activeData.audio.fileName || activeData.audio.audioUrl}
                        </span>
                        <button
                          type="button"
                          onClick={handleRemoveCustomAudio}
                          className="shrink-0 cursor-pointer font-semibold underline hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    )}

                    {audioUploadError && (
                      <p role="alert" className="text-[11px] font-medium text-red-600">
                        {audioUploadError}
                      </p>
                    )}

                    <div>
                      <InputLabel
                        htmlFor="editor-audio-url"
                        label="Or Paste Licensed Audio URL (Optional)"
                      />
                      <input
                        id="editor-audio-url"
                        name="audioUrl"
                        type="url"
                        disabled={!activeData.audio.rightsConfirmed}
                        value={
                          activeData.audio.sourceType === "url"
                            ? activeData.audio.audioUrl ?? ""
                            : ""
                        }
                        onChange={(e) => {
                          const url = e.target.value.trim();
                          updateActiveData((p) => ({
                            ...p,
                            audio: url
                              ? {
                                  ...p.audio,
                                  sourceType: "url",
                                  fileName: undefined,
                                  audioUrl: url,
                                }
                              : {
                                  ...p.audio,
                                  sourceType: "preset",
                                  audioUrl: undefined,
                                },
                          }));
                        }}
                        placeholder={
                          activeData.audio.rightsConfirmed
                            ? "https://cdn.example.com/licensed-song.mp3"
                            : "Confirm music rights above first"
                        }
                        className="w-full rounded-lg border border-[#EDE8E1] bg-white px-2.5 py-1.5 text-xs disabled:cursor-not-allowed disabled:bg-black/[0.03]"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <section
          aria-label="Template Live Preview"
          className={
            isFullscreen
              ? "fixed inset-0 z-50 flex flex-col items-center bg-[#121218]/95 p-3 backdrop-blur-md sm:p-5"
              : "flex flex-col items-center rounded-2xl border border-[#EDE8E1] bg-[#EFECE6] p-4 lg:col-span-5 lg:max-h-[calc(100vh-148px)]"
          }
        >
          <div
            className={`mb-3 flex w-full flex-wrap items-center justify-between gap-2 text-xs ${
              isFullscreen ? "max-w-[1440px] text-white/80" : "text-[#6B6567]"
            }`}
          >
            <div className="flex items-center gap-2">
              <span>
                Previewing{" "}
                <strong className={isFullscreen ? "text-white" : "text-[#1A1A2E]"}>
                  {selectedTemplate.name}
                </strong>
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                  isFullscreen ? "bg-white/10 text-white/90" : "bg-white text-[#6B6567]"
                }`}
              >
                {selectedTemplate.aesthetic}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isFullscreen && (
                <>
                  <div className="inline-flex rounded-xl border border-white/15 bg-white/10 p-0.5">
                    <button
                      type="button"
                      onClick={() => setDevice("mobile")}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        device === "mobile" ? "bg-white text-[#1A1A2E]" : "text-white/75"
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      Mobile
                    </button>
                    <button
                      type="button"
                      onClick={() => setDevice("desktop")}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        device === "desktop" ? "bg-white text-[#1A1A2E]" : "text-white/75"
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                      Desktop
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleReplayReveal}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4A853]/60 bg-[#D4A853]/20 px-3 py-1 text-xs font-semibold text-[#F5DC99] hover:bg-[#D4A853]/30"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Replay Reveal
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setIsFullscreen((prev) => !prev)}
                aria-label={isFullscreen ? "Exit fullscreen preview" : "Enter fullscreen preview"}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  isFullscreen
                    ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                    : "border-[#EDE8E1] bg-white text-[#1A1A2E] hover:bg-[#F5F1EC]"
                }`}
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="h-3.5 w-3.5" />
                    <span>Exit Fullscreen</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Expand</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Inline transform + contain creates a guaranteed containing block for fixed reveal overlays & music pills */}
          <div
            style={{ transform: "translate3d(0, 0, 0)", contain: "layout paint" }}
            className={`relative overflow-hidden bg-white shadow-2xl transition-all duration-300 ${
              isFullscreen
                ? device === "mobile"
                  ? "w-[390px] max-w-full min-h-0 flex-1 rounded-[38px] border-[8px] border-[#2A2A3C]"
                  : "w-full max-w-[1440px] min-h-0 flex-1 rounded-2xl border border-white/15"
                : device === "mobile"
                ? "h-[740px] w-[390px] max-w-full rounded-[38px] border-[8px] border-[#1A1A2E]"
                : "h-[740px] w-full rounded-2xl border border-[#EDE8E1]"
            }`}
          >
            <div ref={previewScrollRef} className="h-full w-full overflow-y-auto">
              <DynamicTemplateRenderer
                key={`${selectedTemplate.id}-${replayKey}-${liveRevealMode ? "live" : "edit"}`}
                templateId={selectedTemplate.id}
                data={activeData}
                mode={liveRevealMode ? "live" : "edit"}
                viewportMode={device}
                revealOverride={revealOverride === "default" ? undefined : revealOverride}
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
