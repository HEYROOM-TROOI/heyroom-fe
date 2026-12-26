"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Clapperboard,
  ImagePlus,
  LoaderCircle,
  RotateCcw,
  Star,
  Trash2,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  isVideoMedia,
  useListingMedia,
  type ManagedListingMedia,
  type ManagedPropertyListing,
} from "@/lib/api/property-listings";
import { publicListingMediaUrl } from "@/lib/api/public-marketplace";
import { PHOTO_GOAL } from "@/lib/listing-steps";
import { cn } from "@/lib/utils";
import { shrinkPhoto } from "@/lib/utils/shrink-photo";
import { toast } from "@/lib/utils/toast";

// The same limits as the API (services/property-listing/listingMedia.ts and uploadService.ts).
const MAX = { photo: 20, video: 2 } as const;
const VIDEO_MAX_BYTES = 90 * 1024 * 1024;
const PHOTO_TYPES = "image/jpeg,image/png,image/webp";
const VIDEO_TYPES = "video/mp4,video/quicktime,video/webm";
const PHOTO_IDEAS = ["room", "bathroom", "kitchen", "window", "entrance", "parking"] as const;

type Kind = keyof typeof MAX;

interface Upload {
  key: string;
  kind: Kind;
  file: File;
  preview: string;
  progress: number;
  failed: boolean;
}

interface ListingMediaEditorProps {
  listing: ManagedPropertyListing;
  onUploadingChange: (uploading: boolean) => void;
}

/** Photos and videos of one listing. Every change is saved at once, apart from the form below it. */
export function ListingMediaEditor({ listing, onUploadingChange }: ListingMediaEditorProps) {
  const t = useTranslations("properties.propertyListings.media");
  const { add, order, remove } = useListingMedia(listing.id);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dropping, setDropping] = useState(false);
  const [dragged, setDragged] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<ManagedListingMedia | null>(null);
  // One photo after another keeps the order they were picked in; a long video does not hold them up.
  const lanes = useRef<Record<Kind, Promise<void>>>({
    photo: Promise.resolve(),
    video: Promise.resolve(),
  });

  const photos = listing.media.filter((item) => !isVideoMedia(item));
  const videos = listing.media.filter(isVideoMedia);
  const uploading = uploads.some((upload) => !upload.failed);
  useEffect(() => onUploadingChange(uploading), [uploading, onUploadingChange]);

  const patch = (key: string, change: Partial<Upload>) =>
    setUploads((list) =>
      list.map((item) => (item.key === key ? { ...item, ...change } : item)),
    );
  const drop = (upload: Upload) => {
    URL.revokeObjectURL(upload.preview);
    setUploads((list) => list.filter((item) => item.key !== upload.key));
  };

  async function send(upload: Upload) {
    let file = upload.file;
    if (upload.kind === "photo") {
      try {
        file = await shrinkPhoto(file);
      } catch {
        toast.error(t("unreadable", { name: file.name }));
        drop(upload);
        return;
      }
    }
    try {
      await add.mutateAsync({
        file,
        onProgress: (progress) => patch(upload.key, { progress }),
      });
      drop(upload);
    } catch (error) {
      toast.apiError(error, t("uploadFailed"));
      patch(upload.key, { failed: true });
    }
  }

  const queue = (upload: Upload) => {
    lanes.current[upload.kind] = lanes.current[upload.kind].then(() => send(upload));
  };

  function pick(files: Iterable<File>) {
    const free = {
      photo: MAX.photo - photos.length - uploads.filter((u) => u.kind === "photo").length,
      video: MAX.video - videos.length - uploads.filter((u) => u.kind === "video").length,
    };
    const accepted: Upload[] = [];
    const problems = new Set<string>();
    for (const file of files) {
      const kind: Kind = file.type.startsWith("video/") ? "video" : "photo";
      const types = kind === "video" ? VIDEO_TYPES : PHOTO_TYPES;
      if (!types.split(",").includes(file.type)) problems.add(t("wrongType"));
      else if (kind === "video" && file.size > VIDEO_MAX_BYTES)
        problems.add(t("videoTooLarge"));
      else if (free[kind] <= 0)
        problems.add(t(kind === "video" ? "videoLimit" : "photoLimit", { max: MAX[kind] }));
      else {
        free[kind] -= 1;
        accepted.push({
          key: crypto.randomUUID(),
          kind,
          file,
          preview: URL.createObjectURL(file),
          progress: 0,
          failed: false,
        });
      }
    }
    problems.forEach((problem) => toast.error(problem));
    if (!accepted.length) return;
    setUploads((list) => [...list, ...accepted]);
    accepted.forEach(queue);
  }

  function reorder(ids: string[]) {
    order.mutate([...ids, ...videos.map((item) => item.id)], {
      onError: (error) => toast.apiError(error, t("orderFailed")),
    });
  }
  function moveTo(id: string, index: number) {
    const ids = photos.map((item) => item.id).filter((item) => item !== id);
    ids.splice(index, 0, id);
    reorder(ids);
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      setDeleting(null);
    } catch (error) {
      toast.apiError(error, t("deleteFailed"));
    }
  }

  const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");
  const openIndex = photos.findIndex((item) => item.id === openId);
  const open = photos[openIndex];
  const photoUploads = uploads.filter((upload) => upload.kind === "photo");
  const videoUploads = uploads.filter((upload) => upload.kind === "video");
  const empty = photos.length + photoUploads.length === 0;

  return (
    <div
      onDragOver={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setDropping(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setDropping(false);
      }}
      onDrop={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setDropping(false);
        pick(event.dataTransfer.files);
      }}
      className={cn(
        "rounded-md transition-shadow",
        dropping && "ring-brand-500 ring-2 ring-offset-8",
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900">
          <Camera className="size-4 text-slate-500" aria-hidden />
          {t("photos")}
          <span className="text-sm font-normal text-slate-500 tabular-nums">
            {photos.length}/{MAX.photo}
          </span>
        </h3>
        {photos.length > 1 && (
          <p className="text-sm text-slate-500">
            {t("arrangeHint")}
            {/* Touch screens have no drag here; the photo's own buttons move it. */}
            <span className="hidden pointer-fine:inline"> {t("dragHint")}</span>
          </p>
        )}
      </div>

      {empty ? (
        <FileButton
          accept={PHOTO_TYPES}
          onPick={pick}
          className="mt-3 flex flex-col items-center gap-2 px-6 py-12 text-center"
        >
          <span className="bg-brand-50 text-brand-500 flex size-14 items-center justify-center rounded-full">
            <ImagePlus className="size-7" aria-hidden />
          </span>
          <span className="mt-1 text-base font-semibold text-slate-900">
            {t("emptyTitle")}
          </span>
          <span className="max-w-md text-sm leading-6 text-slate-600">{t("emptyHint")}</span>
        </FileButton>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {photos.map((photo, index) => (
            <li
              key={photo.id}
              draggable
              // The button lets the pointer through: Firefox does not start a drag on a button. Enter on it bubbles up here.
              onClick={() => setOpenId(photo.id)}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = "move";
                setDragged(photo.id);
              }}
              onDragEnd={() => setDragged(null)}
              onDragOver={(event) => {
                if (dragged) event.preventDefault();
              }}
              onDrop={(event) => {
                if (!dragged || dragged === photo.id) return;
                event.preventDefault();
                moveTo(dragged, index);
                setDragged(null);
              }}
              className={cn(
                "group relative aspect-[4/3] h-full w-full cursor-pointer overflow-hidden rounded-md bg-slate-100",
                index === 0 && "col-span-2 row-span-2",
                dragged === photo.id && "opacity-40",
              )}
            >
              <button
                type="button"
                aria-label={t("openPhoto", { index: index + 1, count: photos.length })}
                className="focus-visible:outline-brand-500 pointer-events-none absolute inset-0 focus-visible:outline-3 focus-visible:-outline-offset-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- private file served by our API */}
                <img
                  src={publicListingMediaUrl(photo.url)}
                  alt=""
                  draggable={false}
                  loading="lazy"
                  className="size-full object-cover transition group-hover:brightness-90"
                />
                {index === 0 && (
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 shadow-sm">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
                    {t("cover")}
                  </span>
                )}
              </button>
            </li>
          ))}
          {photoUploads.map((upload) => (
            <li
              key={upload.key}
              className="relative aspect-[4/3] overflow-hidden rounded-md bg-slate-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the picked file */}
              <img src={upload.preview} alt="" className="size-full object-cover" />
              <UploadState
                upload={upload}
                onRetry={() => {
                  patch(upload.key, { failed: false, progress: 0 });
                  queue(upload);
                }}
                onDiscard={() => drop(upload)}
              />
            </li>
          ))}
          {photos.length + photoUploads.length < MAX.photo && (
            <li>
              <FileButton
                accept={PHOTO_TYPES}
                onPick={pick}
                className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 text-sm font-medium text-slate-700"
              >
                <ImagePlus className="size-6" aria-hidden />
                {t("addPhotos")}
              </FileButton>
            </li>
          )}
        </ul>
      )}

      {photos.length < PHOTO_GOAL && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <span>{t("ideasTitle")}</span>
          {PHOTO_IDEAS.map((idea) => (
            <span key={idea} className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
              {t(`ideas.${idea}`)}
            </span>
          ))}
        </div>
      )}

      <div className="mt-8 border-t border-slate-200 pt-6">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900">
          <Video className="size-4 text-slate-500" aria-hidden />
          {t("videos")}
          <span className="text-sm font-normal text-slate-500 tabular-nums">
            {videos.length}/{MAX.video}
          </span>
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {videos.map((video, index) => (
            <div key={video.id} className="overflow-hidden rounded-md border border-slate-200">
              <video
                src={publicListingMediaUrl(video.url)}
                controls
                playsInline
                preload="metadata"
                aria-label={t("videoLabel", { index: index + 1 })}
                className="aspect-video w-full bg-slate-900 object-contain"
              />
              <button
                type="button"
                onClick={() => setDeleting(video)}
                className="flex min-h-11 w-full items-center justify-center gap-2 text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="size-4" aria-hidden />
                {t("deleteVideo")}
              </button>
            </div>
          ))}
          {videoUploads.map((upload) => (
            <div
              key={upload.key}
              className="relative aspect-video overflow-hidden rounded-md bg-slate-900"
            >
              <video src={upload.preview} muted preload="metadata" className="size-full" />
              <UploadState
                upload={upload}
                onRetry={() => {
                  patch(upload.key, { failed: false, progress: 0 });
                  queue(upload);
                }}
                onDiscard={() => drop(upload)}
              />
            </div>
          ))}
          {videos.length + videoUploads.length < MAX.video && (
            <FileButton
              accept={VIDEO_TYPES}
              onPick={pick}
              className={cn(
                "flex min-h-24 items-center gap-4 px-5 py-4 text-left",
                videos.length + videoUploads.length === 0 && "sm:col-span-2",
              )}
            >
              <span className="bg-brand-50 text-brand-500 flex size-11 shrink-0 items-center justify-center rounded-full">
                <Clapperboard className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">
                  {t("addVideo")}
                </span>
                <span className="mt-0.5 block text-sm leading-6 text-slate-600">
                  {t("videoHint")}
                </span>
              </span>
            </FileButton>
          )}
        </div>
      </div>

      {open && (
        <Dialog open onOpenChange={(next) => !next && setOpenId(null)}>
          <DialogContent
            className="max-h-[94dvh] overflow-y-auto sm:max-w-2xl"
            title={t("photoTitle", { index: openIndex + 1, count: photos.length })}
            aria-describedby={undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- private file served by our API */}
            <img
              src={publicListingMediaUrl(open.url)}
              alt=""
              className="h-[45dvh] w-full rounded-md bg-slate-100 object-contain"
            />
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button
                className="col-span-2 h-12 rounded-md"
                variant={openIndex === 0 ? "outline" : "primary"}
                disabled={openIndex === 0}
                leftIcon={<Star className="size-4" />}
                onClick={() => moveTo(open.id, 0)}
              >
                {openIndex === 0 ? t("isCover") : t("makeCover")}
              </Button>
              <Button
                variant="outline"
                className="h-12 rounded-md"
                disabled={openIndex === 0}
                leftIcon={<ArrowLeft className="size-4" />}
                onClick={() => moveTo(open.id, openIndex - 1)}
              >
                {t("moveEarlier")}
              </Button>
              <Button
                variant="outline"
                className="h-12 rounded-md"
                disabled={openIndex === photos.length - 1}
                rightIcon={<ArrowRight className="size-4" />}
                onClick={() => moveTo(open.id, openIndex + 1)}
              >
                {t("moveLater")}
              </Button>
              <Button
                variant="danger"
                className="col-span-2 h-12 rounded-md"
                leftIcon={<Trash2 className="size-4" />}
                onClick={() => {
                  setOpenId(null);
                  setDeleting(open);
                }}
              >
                {t("deletePhoto")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
      <ConfirmDialog
        variant="delete"
        open={deleting !== null}
        onOpenChange={(next) => !next && setDeleting(null)}
        title={t(deleting && isVideoMedia(deleting) ? "deleteVideoTitle" : "deletePhotoTitle")}
        description={t("deleteDescription")}
        confirmLabel={t("deleteConfirm")}
        isLoading={remove.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

function FileButton({
  accept,
  onPick,
  className,
  children,
}: {
  accept: string;
  onPick: (files: File[]) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "hover:border-brand-500 hover:bg-brand-50/50 focus-within:outline-brand-500 cursor-pointer rounded-md border border-dashed border-slate-300 bg-slate-50 transition-colors focus-within:outline-2",
        className,
      )}
    >
      {children}
      <input
        type="file"
        multiple
        accept={accept}
        className="sr-only"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          onPick(files);
        }}
      />
    </label>
  );
}

function UploadState({
  upload,
  onRetry,
  onDiscard,
}: {
  upload: Upload;
  onRetry: () => void;
  onDiscard: () => void;
}) {
  const t = useTranslations("properties.propertyListings.media");
  const percent = Math.round(upload.progress * 100);
  if (upload.failed)
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-slate-900/70 p-2 text-sm font-medium text-white">
        <span>{t("failed")}</span>
        <span className="flex flex-wrap justify-center gap-x-4">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-10 items-center gap-1.5 underline underline-offset-4"
          >
            <RotateCcw className="size-4" aria-hidden />
            {t("retry")}
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="min-h-10 underline underline-offset-4"
          >
            {t("discard")}
          </button>
        </span>
      </div>
    );
  return (
    <div
      role="progressbar"
      aria-label={t("uploading")}
      aria-valuenow={percent}
      className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900/55 text-sm font-medium text-white tabular-nums"
    >
      <LoaderCircle className="size-6 animate-spin" aria-hidden />
      {/* All sent: the server is still checking and resizing. */}
      {percent >= 100 ? t("processing") : `${percent}%`}
      <span className="absolute inset-x-0 bottom-0 h-1 bg-white/30">
        <span className="block h-full bg-white" style={{ width: `${percent}%` }} />
      </span>
    </div>
  );
}
