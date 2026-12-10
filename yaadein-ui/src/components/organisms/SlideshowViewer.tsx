"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import type { Media } from "@/types/api/media.types";

export interface SlideshowViewerProps {
  media: Media[];
  onClose: () => void;
}

export function SlideshowViewer({ media, onClose }: SlideshowViewerProps) {
  const readyPhotos = media.filter((m) => m.type === "photo" && m.status === "ready");
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    if (readyPhotos.length === 0) return;
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % readyPhotos.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [readyPhotos.length]);

  if (readyPhotos.length === 0) return null;
  const current = readyPhotos[index];

  // Radix Dialog gives the slideshow a focus trap, Escape to close and focus
  // return to the button that opened it.
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[100] bg-black focus:outline-none"
        >
      <Dialog.Title className="sr-only">Slideshow</Dialog.Title>
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <Image
            src={current.url}
            alt={`Photo ${index + 1} of ${readyPhotos.length}`}
            fill
            className="object-cover"
            unoptimized
            priority
          />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      <Dialog.Close
        className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/40 text-white hover:bg-black/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        aria-label="Close slideshow"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export default SlideshowViewer;
