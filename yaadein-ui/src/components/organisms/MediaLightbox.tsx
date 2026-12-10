"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";

import type { Media } from "@/types/api/media.types";
import { mediaService } from "@/lib/api/media.service";
import { logger } from "@/lib/logger";

interface MediaLightboxProps {
  media: Media[];
  initialIndex: number;
  onClose: () => void;
}

const iconButton =
  "p-2 rounded-full text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

/**
 * Full-screen viewer for photos and videos.
 * Built on Radix Dialog so it traps focus, closes on Escape and returns focus
 * to the thumbnail that opened it.
 */
export function MediaLightbox({ media, initialIndex, onClose }: MediaLightboxProps) {
  const [index, setIndex] = React.useState(initialIndex);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const current = media[index];

  const prev = React.useCallback(
    () => setIndex((i) => (i - 1 + media.length) % media.length),
    [media.length]
  );
  const next = React.useCallback(() => setIndex((i) => (i + 1) % media.length), [media.length]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  };

  const handleDownload = async () => {
    if (!current) return;
    setIsDownloading(true);
    try {
      const url = await mediaService.getDownloadUrl(current.eventId, current.id);
      const a = document.createElement("a");
      a.href = url;
      a.rel = "noopener";
      a.click();
    } catch (error) {
      logger.error("Download failed:", error);
      toast.error(error instanceof Error ? error.message : "Failed to download");
    } finally {
      setIsDownloading(false);
    }
  };

  if (!current) return null;

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-black/95" />
        <Dialog.Content
          onKeyDown={handleKeyDown}
          aria-describedby={undefined}
          className="fixed inset-0 z-[100] flex flex-col focus:outline-none"
        >
          <Dialog.Title className="sr-only">
            Photo {index + 1} of {media.length}
          </Dialog.Title>

          <div className="flex items-center justify-between px-4 py-3 text-white">
            <span className="text-sm text-white/60" aria-hidden="true">
              {index + 1} / {media.length}
            </span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleDownload}
                disabled={isDownloading}
                className={iconButton}
                aria-label="Download"
              >
                <Download className="h-5 w-5" aria-hidden="true" />
              </button>
              <Dialog.Close className={iconButton} aria-label="Close">
                <X className="h-5 w-5" aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>

          <div className="flex-1 relative flex items-center justify-center">
            <button
              type="button"
              onClick={prev}
              className={`absolute left-2 z-10 bg-black/40 hover:bg-black/70 ${iconButton}`}
              aria-label="Previous"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>

            <div key={current.id} className="relative w-full h-full">
              {current.type === "video" ? (
                <video
                  src={current.url}
                  controls
                  className="max-h-full max-w-full mx-auto"
                  style={{ maxHeight: "calc(100vh - 120px)" }}
                />
              ) : (
                // Signed storage URLs are not in next.config's image domains, so
                // Next's optimiser cannot fetch them.
                <Image
                  src={current.url}
                  alt={`Photo ${index + 1} of ${media.length}`}
                  fill
                  className="object-contain"
                  unoptimized
                  priority
                />
              )}
            </div>

            <button
              type="button"
              onClick={next}
              className={`absolute right-2 z-10 bg-black/40 hover:bg-black/70 ${iconButton}`}
              aria-label="Next"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
