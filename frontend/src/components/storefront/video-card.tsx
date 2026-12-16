"use client"

import { Play } from "lucide-react"

import Image from "@/components/ui/image"
import { Skeleton } from "@/components/ui/skeleton"
import {
  LEARN_COPY,
  LearnVideo,
  videoDurationClass,
  videoFrameClass,
  videoMetaClass,
  videoPlayBadgeClass,
  videoPlayClass,
} from "@/lib/learn"

/** YouTube card. Playback is controlled by the page so only one runs at once. */
export function VideoCard({
  video,
  active,
  onPlay,
}: {
  video: LearnVideo
  active: boolean
  onPlay: (id: string) => void
}) {
  return (
    <article className="flex h-full flex-col gap-3">
      <div className={videoFrameClass()}>
        {active ? (
          <iframe
            className="absolute inset-0 h-full w-full rounded-media"
            src={video.embedUrl}
            title={video.title}
            width="100%"
            height="100%"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <>
            <Image
              src={video.thumbnail}
              alt={video.title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="rounded-media object-cover"
            />
            <button
              type="button"
              aria-label={`${LEARN_COPY.watch}: ${video.title}`}
              onClick={() => onPlay(video.id)}
              className={videoPlayClass()}
            >
              <span className={videoPlayBadgeClass()}>
                <Play className="size-5 fill-current" aria-hidden />
              </span>
            </button>
            <span className={videoDurationClass()}>{video.duration}</span>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 px-1">
        <p className={videoMetaClass()}>
          {LEARN_COPY.author}
          <span aria-hidden>•</span>
          {video.published}
        </p>
        <h3 className="font-display text-lg font-semibold leading-snug text-ink">
          {video.title}
        </h3>
        <p className="font-body text-sm leading-relaxed text-ink-2">
          {video.description}
        </p>
      </div>
    </article>
  )
}

export function VideoCardSkeleton() {
  return (
    <div className="flex h-full flex-col gap-3">
      <Skeleton className="aspect-video w-full rounded-media" />
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-5 w-4/5" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-2/3" />
    </div>
  )
}

export default VideoCard
