"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  Share2,
  Download,
  Search,
  X,
  Camera,
  CheckSquare,
  Square,
  Link2,
  Loader2,
  Play,
  Upload,
  CheckCircle2,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import Image from "next/image";
import type { Event } from "@/types/api/events.types";
import type { Media } from "@/types/api/media.types";
import type { GalleryResponse } from "@/types/api/gallery.types";

import { eventsService } from "@/lib/api/events.service";
import { mediaService } from "@/lib/api/media.service";
import { uploadFiles } from "@/lib/api/upload.service";
import { subscribeToGallery } from "@/lib/realtime/gallery.realtime";
import { queryKeys } from "@/lib/queryKeys";
import { logger } from "@/lib/logger";
import { MediaLightbox } from "@/components/organisms/MediaLightbox";
import { HOST_PLANS } from "@/content/plans.content";

import { AlbumChip } from "@/components/molecules/AlbumChip";
import { LiveUpdatePill } from "@/components/molecules/LiveUpdatePill";
import { PhotoThumbnail } from "@/components/molecules/PhotoThumbnail";
import { UploadDropzone } from "@/components/molecules/UploadDropzone";
import { Badge } from "@/components/atoms/Badge";
import { Spinner } from "@/components/atoms/Spinner";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { ProgressBar } from "@/components/atoms/ProgressBar";
import { cn } from "@/lib/utils";

const GALLERY_LIMIT = 30;
const EXPORT_POLL_INTERVAL_MS = 3000;
const EXPORT_MAX_POLLS = 60;

interface PageProps {
  params: Promise<{ id: string }>;
}

interface UploadingFile {
  file: File;
  progress: number;
  status: "uploading" | "processing" | "complete" | "error";
  media?: Media;
  preview: string;
}

// ─── Share Link Dialog ────────────────────────────────────────────────────────
function ShareLinkDialog({
  open,
  onClose,
  selectedIds,
  eventId,
}: {
  open: boolean;
  onClose: () => void;
  selectedIds: string[];
  eventId: string;
}) {
  // The link is built from props and the current origin, so it needs no state or
  // effect. The dialog only mounts in the browser after a click.
  const shareLink =
    open && selectedIds.length > 0 && typeof window !== "undefined"
      ? `${window.location.origin}/e/${eventId}/gallery?shared=${encodeURIComponent(selectedIds.join(","))}`
      : "";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-w-md bg-surface-primary rounded-2xl shadow-elevated p-6 flex flex-col gap-4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <Dialog.Title className="font-display font-semibold text-lg text-text-primary">
            Share Selected Photos
          </Dialog.Title>
          <Dialog.Description className="text-sm text-text-secondary">
            Share {selectedIds.length} selected {selectedIds.length === 1 ? "photo" : "photos"} with others
          </Dialog.Description>

          {!shareLink ? (
            <div className="flex items-center justify-center py-8">
              <Spinner size="lg" />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 p-3 bg-surface-secondary rounded-lg">
                <Link2 className="h-4 w-4 text-text-muted shrink-0" />
                <input
                  type="text"
                  value={shareLink}
                  readOnly
                  className="flex-1 bg-transparent text-sm text-text-primary outline-none"
                />
              </div>

              <div className="flex gap-2">
                <Button variant="primary" fullWidth onClick={handleCopyLink}>
                  Copy Link
                </Button>
                <Button variant="secondary" fullWidth onClick={onClose}>
                  Close
                </Button>
              </div>
            </>
          )}

          <Dialog.Close asChild>
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition-colors"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ─── Upload Dialog ────────────────────────────────────────────────────────────
function UploadDialog({
  open,
  onClose,
  eventId,
  onUploadComplete,
}: {
  open: boolean;
  onClose: () => void;
  eventId: string;
  onUploadComplete: () => void;
}) {
  const [uploadingFiles, setUploadingFiles] = React.useState<UploadingFile[]>([]);
  const [isUploading, setIsUploading] = React.useState(false);

  const handleFilesSelected = async (fileList: FileList) => {
    const files = Array.from(fileList);
    
    // Create preview URLs and initial upload state
    const newFiles: UploadingFile[] = files.map((file) => ({
      file,
      progress: 0,
      status: "uploading" as const,
      preview: URL.createObjectURL(file),
    }));

    setUploadingFiles(newFiles);
    setIsUploading(true);

    try {
      await uploadFiles({
        eventId,
        files,
        onProgress: (fileIndex, progress) => {
          setUploadingFiles((prev) =>
            prev.map((f, i) => (i === fileIndex ? { ...f, progress } : f))
          );
        },
        onFileComplete: (fileIndex, media) => {
          setUploadingFiles((prev) =>
            prev.map((f, i) =>
              i === fileIndex ? { ...f, status: "complete" as const, media } : f
            )
          );
        },
        onError: (fileIndex, error) => {
          logger.error(`Upload error for file ${fileIndex}:`, error);
          setUploadingFiles((prev) =>
            prev.map((f, i) => (i === fileIndex ? { ...f, status: "error" as const } : f))
          );
        },
      });

      toast.success("All files uploaded successfully!");
      onUploadComplete();
      
      // Close dialog after a short delay
      setTimeout(() => {
        newFiles.forEach((f) => URL.revokeObjectURL(f.preview));
        onClose();
        setUploadingFiles([]);
      }, 1500);
    } catch (error) {
      logger.error("Upload failed:", error);
      toast.error("Some files failed to upload");
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (!isUploading) {
      // Clean up preview URLs
      uploadingFiles.forEach((f) => URL.revokeObjectURL(f.preview));
      setUploadingFiles([]);
      onClose();
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && handleClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-w-2xl max-h-[80vh] bg-surface-primary rounded-2xl shadow-elevated p-6 flex flex-col gap-4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <Dialog.Title className="font-display font-semibold text-lg text-text-primary">
            Upload Photos & Videos
          </Dialog.Title>

          {uploadingFiles.length === 0 ? (
            <UploadDropzone onFilesSelected={handleFilesSelected} />
          ) : (
            <div className="flex-1 overflow-y-auto space-y-3">
              {uploadingFiles.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-surface-secondary rounded-lg"
                >
                  <div className="relative w-16 h-16 rounded overflow-hidden shrink-0">
                    <Image
                      src={file.preview}
                      alt={file.file.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">
                      {file.file.name}
                    </p>
                    <p className="text-xs text-text-muted">
                      {(file.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    {file.status === "uploading" && (
                      <ProgressBar value={file.progress} className="mt-2" />
                    )}
                  </div>
                  <div className="shrink-0">
                    {file.status === "complete" && (
                      <CheckCircle2 className="h-5 w-5 text-success" />
                    )}
                    {file.status === "uploading" && (
                      <Loader2 className="h-5 w-5 text-brand-primary animate-spin" />
                    )}
                    {file.status === "error" && (
                      <X className="h-5 w-5 text-error" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isUploading && uploadingFiles.length > 0 && (
            <Button variant="primary" fullWidth onClick={handleClose}>
              Done
            </Button>
          )}

          {!isUploading && uploadingFiles.length === 0 && (
            <Dialog.Close asChild>
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition-colors"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ─── Storage Progress Bar ─────────────────────────────────────────────────────
function StorageProgressBar({ event, totalSizeBytes }: { event: Event; totalSizeBytes: number }) {
  const plan = HOST_PLANS.find((p) => p.id === event.plan);
  const storageGB = plan?.storageGB || 20;
  const storageLimitBytes = storageGB * 1024 * 1024 * 1024;
  const usedGB = totalSizeBytes / 1024 / 1024 / 1024;
  const percentage = Math.min((totalSizeBytes / storageLimitBytes) * 100, 100);
  const isNearLimit = percentage > 80;
  const isAtLimit = percentage >= 100;

  return (
    <div className="px-4 py-3 bg-surface-primary border-b border-border">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-text-secondary">Storage Used</span>
        <span className={cn(
          "text-xs font-semibold",
          isAtLimit ? "text-error" : isNearLimit ? "text-warning" : "text-text-primary"
        )}>
          {usedGB.toFixed(2)} GB / {storageGB} GB
        </span>
      </div>
      <ProgressBar
        value={percentage}
        className={cn(
          isAtLimit && "bg-error/20",
          isNearLimit && !isAtLimit && "bg-warning/20"
        )}
      />
      {isAtLimit && (
        <p className="text-xs text-error mt-1">
          Storage limit reached. Upgrade your plan to upload more.
        </p>
      )}
      {isNearLimit && !isAtLimit && (
        <p className="text-xs text-warning mt-1">
          You&apos;re running low on storage space.
        </p>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function DashboardEventGalleryPage({ params }: PageProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [event, setEvent] = React.useState<Event | null>(null);
  const [initialGallery, setInitialGallery] = React.useState<GalleryResponse | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(false);

  const [activeAlbum, setActiveAlbum] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [newMediaCount, setNewMediaCount] = React.useState(0);
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);
  const [shareLinkOpen, setShareLinkOpen] = React.useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = React.useState(false);

  // Selection mode state
  const [isSelectionMode, setIsSelectionMode] = React.useState(false);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [isDownloading, setIsDownloading] = React.useState(false);

  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const topRef = React.useRef<HTMLDivElement>(null);

  // Load initial data
  React.useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const resolvedParams = await params;
        const { id } = resolvedParams;

        // The event is fetched first: the gallery needs its UUID, not the slug.
        const fetchedEvent = await eventsService.getEvent(id);
        const fetchedGallery = await mediaService.getGallery(fetchedEvent.id, { limit: 30 });

        if (!isMounted) return;

        setEvent(fetchedEvent);
        setInitialGallery(fetchedGallery);
      } catch (err) {
        logger.error("Failed to load gallery data:", err);
        if (isMounted) {
          setLoadError(true);
          toast.error("Failed to load event gallery");
        }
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

  // Debounce search
  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Realtime: a photo just became visible, so refetch the list from the API.
  const eventId = event?.id;
  React.useEffect(() => {
    if (!eventId) return;
    const unsubscribe = subscribeToGallery(eventId, () => {
      setNewMediaCount((c) => c + 1);
      void queryClient.invalidateQueries({ queryKey: ["gallery", eventId] });
    });
    return unsubscribe;
  }, [eventId, queryClient]);

  // Infinite query
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } = useInfiniteQuery({
    queryKey: queryKeys.gallery.list(event?.id || "", {
      albumId: activeAlbum ?? undefined,
      search: debouncedSearch,
    }),
    queryFn: ({ pageParam }) =>
      mediaService.getGallery(event!.id, {
        limit: GALLERY_LIMIT,
        albumId: activeAlbum ?? undefined,
        search: debouncedSearch || undefined,
        cursor: pageParam as string | undefined,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialData:
      activeAlbum === null && debouncedSearch === "" && initialGallery
        ? {
            pages: [initialGallery],
            pageParams: [undefined],
          }
        : undefined,
    enabled: !!event && !!initialGallery,
  });

  // Intersection observer for infinite scroll
  React.useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) fetchNextPage();
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allMedia = React.useMemo(
    () => data?.pages.flatMap((p) => p.media) ?? initialGallery?.media ?? [],
    [data, initialGallery?.media]
  );

  // Calculate total storage used
  const totalStorageBytes = React.useMemo(() => {
    return allMedia.reduce((sum, media) => sum + (media.sizeBytes || 0), 0);
  }, [allMedia]);

  const handleScrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth" });
    setNewMediaCount(0);
  };

  const toggleSelection = (mediaId: string) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(mediaId)) {
        newSet.delete(mediaId);
      } else {
        newSet.add(mediaId);
      }
      return newSet;
    });
  };

  const selectAll = () => {
    setSelectedIds(new Set(allMedia.map((m) => m.id)));
  };

  const deselectAll = () => {
    setSelectedIds(new Set());
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    if (isSelectionMode) {
      // Exiting selection mode, clear selections
      setSelectedIds(new Set());
    }
  };

  const handleMediaClick = (index: number) => {
    if (isSelectionMode) {
      toggleSelection(allMedia[index].id);
    } else {
      setLightboxIndex(index);
    }
  };

  const startDownload = (url: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.rel = "noopener";
    a.click();
  };

  // One file downloads straight from storage through a signed URL. Several files
  // use a server-side ZIP of the whole event, so the browser never holds the
  // files in memory.
  const handleDownloadSelected = async () => {
    if (selectedIds.size === 0 || !event) return;

    setIsDownloading(true);
    try {
      if (selectedIds.size === 1) {
        const [mediaId] = Array.from(selectedIds);
        startDownload(await mediaService.getDownloadUrl(event.id, mediaId));
        toast.success("Download started!");
        return;
      }

      toast.info("Preparing your download. This can take a minute...");
      const exportId = await mediaService.requestExport(event.id);
      for (let attempt = 0; attempt < EXPORT_MAX_POLLS; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, EXPORT_POLL_INTERVAL_MS));
        const exportStatus = await mediaService.getExportStatus(event.id, exportId);
        if (exportStatus.status === "ready" && exportStatus.downloadUrl) {
          startDownload(exportStatus.downloadUrl);
          toast.success("Download started!");
          return;
        }
        if (exportStatus.status === "failed") break;
      }
      toast.error("The download could not be prepared. Please try again.");
    } catch (error) {
      logger.error("Download failed:", error);
      toast.error("Failed to download files");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleUploadComplete = () => {
    refetch();
  };

  // Check if storage limit reached
  const plan = HOST_PLANS.find((p) => p.id === event?.plan);
  const storageGB = plan?.storageGB || 20;
  const storageLimitBytes = storageGB * 1024 * 1024 * 1024;
  const isStorageFull = totalStorageBytes >= storageLimitBytes;

  if (loadError) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-surface-secondary gap-4 p-8 text-center">
        <p role="alert" className="text-text-primary font-semibold">
          We couldn&apos;t load this gallery.
        </p>
        <div className="flex gap-2">
          <Button variant="primary" onClick={() => window.location.reload()}>
            Try again
          </Button>
          <Button variant="secondary" onClick={() => router.push("/dashboard")}>
            Back to dashboard
          </Button>
        </div>
      </main>
    );
  }

  if (isLoading || !event || !initialGallery) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-surface-secondary gap-4">
        <Spinner size="lg" />
        <p className="text-text-secondary text-sm">Loading gallery...</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col" ref={topRef}>
      {/* Live Update Pill */}
      <LiveUpdatePill count={newMediaCount} onClick={handleScrollToTop} />

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-surface-primary/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            onClick={() => router.push("/dashboard")}
            className="p-1 -ml-1 rounded-full hover:bg-surface-secondary transition-colors text-text-primary"
            aria-label="Back to dashboard"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="font-bold text-text-primary truncate flex-1 text-sm">
            {event.name}
          </span>
          {event.status === "active" && <Badge variant="live">Live</Badge>}
          
          {/* Upload Button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setUploadDialogOpen(true)}
            disabled={isStorageFull}
            className="shrink-0"
          >
            <Upload className="h-4 w-4 mr-1" />
            Upload
          </Button>

          {/* Selection Mode Toggle */}
          <Button
            variant={isSelectionMode ? "primary" : "secondary"}
            size="sm"
            onClick={toggleSelectionMode}
            className="shrink-0"
          >
            {isSelectionMode ? (
              <>
                <CheckSquare className="h-4 w-4 mr-1" />
                Done
              </>
            ) : (
              <>
                <Square className="h-4 w-4 mr-1" />
                Select
              </>
            )}
          </Button>
        </div>

        {/* Storage Progress Bar */}
        <StorageProgressBar event={event} totalSizeBytes={totalStorageBytes} />

        {/* Selection Controls */}
        {isSelectionMode && selectedIds.size > 0 && (
          <div className="flex items-center justify-between px-4 py-2 bg-brand-primary-subtle border-t border-brand-primary/20">
            <span className="text-sm font-medium text-brand-primary">
              {selectedIds.size} selected
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={deselectAll}
                className="text-xs"
              >
                Clear
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShareLinkOpen(true)}
                className="text-xs"
              >
                <Share2 className="h-3 w-3 mr-1" />
                Share
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleDownloadSelected}
                isLoading={isDownloading}
                className="text-xs"
              >
                <Download className="h-3 w-3 mr-1" />
                Download
              </Button>
            </div>
          </div>
        )}

        {/* Album Chips */}
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto scrollbar-none">
          <AlbumChip
            label="All"
            isActive={activeAlbum === null}
            count={initialGallery.totalCount}
            onClick={() => setActiveAlbum(null)}
          />
          {initialGallery.albums.map((album) => (
            <AlbumChip
              key={album.id}
              label={album.name}
              icon={album.emoji}
              isActive={activeAlbum === album.id}
              count={album.mediaCount}
              onClick={() => setActiveAlbum(album.id)}
            />
          ))}
        </div>

        {/* Search Bar & Select All */}
        <div className="px-4 pb-3 flex gap-2">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search photos..."
            leftIcon={<Search className="h-4 w-4 text-text-muted" />}
            className="flex-1"
          />
          {isSelectionMode && (
            <Button
              variant="secondary"
              size="sm"
              onClick={selectedIds.size === allMedia.length ? deselectAll : selectAll}
              className="shrink-0"
            >
              {selectedIds.size === allMedia.length ? "Deselect All" : "Select All"}
            </Button>
          )}
        </div>
      </header>

      {/* Masonry Gallery */}
      <main
        className="flex-1 p-1 columns-2 lg:columns-3 gap-[3px] space-y-0"
        aria-label={`Gallery — ${allMedia.length} photos`}
      >
        {allMedia.length === 0 && debouncedSearch ? (
          <div className="col-span-full flex flex-col items-center justify-center py-24 gap-4 text-center px-6">
            <div className="h-14 w-14 rounded-full bg-surface-secondary flex items-center justify-center">
              <Search className="h-7 w-7 text-text-muted" />
            </div>
            <div>
              <p className="font-semibold text-text-primary">
                No photos match &ldquo;{debouncedSearch}&rdquo;
              </p>
              <p className="text-sm text-text-secondary mt-1">Try a different search term.</p>
            </div>
          </div>
        ) : allMedia.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-24 gap-4 text-center px-6">
            <div className="h-14 w-14 rounded-full bg-brand-primary-subtle flex items-center justify-center">
              <Camera className="h-7 w-7 text-brand-primary" />
            </div>
            <div>
              <p className="font-semibold text-text-primary">No photos yet</p>
              <p className="text-sm text-text-secondary mt-1">
                Upload photos or share the QR code with your guests.
              </p>
            </div>
            <Button variant="primary" onClick={() => setUploadDialogOpen(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Upload Photos
            </Button>
          </div>
        ) : (
          allMedia.map((media, i) => {
            const isSelected = selectedIds.has(media.id);
            return (
              <div
                key={media.id}
                className="break-inside-avoid mb-[3px] relative cursor-pointer"
                onClick={() => handleMediaClick(i)}
              >
                <PhotoThumbnail
                  src={media.thumbnailUrl || media.url}
                  alt={`Event photo ${i + 1}`}
                  status={media.status as "uploading" | "processing" | "ready" | "error" | "rejected"}
                  selectable={isSelectionMode}
                  isSelected={isSelected}
                  className={cn("w-full", isSelected && "ring-2 ring-brand-primary")}
                />
                {media.type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="bg-black/50 rounded-full p-2">
                      <Play className="h-5 w-5 text-white fill-white" aria-hidden="true" />
                    </div>
                    {media.duration && (
                      <span className="absolute bottom-2 right-2 text-[10px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded">
                        {Math.floor(media.duration / 60)}:{String(media.duration % 60).padStart(2, "0")}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </main>

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="py-6 flex justify-center">
        {isFetchingNextPage && <Spinner />}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && !isSelectionMode && (
        <MediaLightbox
          media={allMedia}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {/* Share Link Dialog */}
      <ShareLinkDialog
        open={shareLinkOpen}
        onClose={() => setShareLinkOpen(false)}
        selectedIds={Array.from(selectedIds)}
        eventId={event.id}
      />

      {/* Upload Dialog */}
      <UploadDialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        eventId={event.id}
        onUploadComplete={handleUploadComplete}
      />
    </div>
  );
}

// Made with Bob
