"use client";

import * as React from "react";
import { eventsService } from "@/lib/api/events.service";
import { mediaService } from "@/lib/api/media.service";
import dynamic from "next/dynamic";
import { Spinner } from "@/components/atoms/Spinner";
import { logger } from "@/lib/logger";
import type { Event } from "@/types/api/events.types";
import type { GalleryResponse } from "@/types/api/gallery.types";

const GalleryScreen = dynamic(() => import("@/components/organisms/GalleryScreen").then((mod) => mod.GalleryScreen), {
  ssr: false,
  loading: () => (
    <main className="min-h-screen flex flex-col items-center justify-center bg-surface-secondary gap-4">
      <Spinner size="lg" />
      <p className="text-text-secondary text-sm">Loading gallery...</p>
    </main>
  ),
});

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function GalleryPage({ params }: PageProps) {
  const [event, setEvent] = React.useState<Event | null>(null);
  const [initialGallery, setInitialGallery] = React.useState<GalleryResponse | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const resolvedParams = await params;
        const { slug } = resolvedParams;

        // Resolve the slug to the event UUID once; the gallery API is keyed by UUID.
        const fetchedEvent = await eventsService.getEvent(slug);
        const fetchedGallery = await mediaService.getGallery(fetchedEvent.id, { limit: 30 });

        if (!isMounted) return;

        setEvent(fetchedEvent);
        setInitialGallery(fetchedGallery);
      } catch (err) {
        logger.error("Failed to load gallery data:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [params]);

  if (isLoading || !event || !initialGallery) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-surface-secondary gap-4">
        <Spinner size="lg" />
        <p className="text-text-secondary text-sm">Loading gallery...</p>
      </main>
    );
  }

  return (
    <GalleryScreen
      event={event}
      initialData={initialGallery}
      initialAlbums={initialGallery.albums}
    />
  );
}
