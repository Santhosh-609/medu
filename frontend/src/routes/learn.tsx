import { ArrowUpRight } from "lucide-react"
import { useState } from "react"

import VideoCard, { VideoCardSkeleton } from "@/components/storefront/video-card"
import { Reveal } from "@/components/ui"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import {
  LEARN_COPY,
  LEARN_VIDEOS,
  YOUTUBE_CHANNEL_URL,
  learnExploreClass,
} from "@/lib/learn"

async function loadVideos() {
  return { videos: LEARN_VIDEOS }
}

export default function LearnPage() {
  const { data, loading } = useAsyncData(() => loadVideos(), [])
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null)

  usePageMeta({
    title: "Learn",
    description: LEARN_COPY.description,
  })

  return (
    <div className="content-container pb-16 pt-10 sm:pt-14">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <p className="section-kicker">{LEARN_COPY.kicker}</p>
          <h1 className="section-title mt-4">{LEARN_COPY.title}</h1>
          <p className="mt-4 max-w-2xl font-body text-sm leading-relaxed text-ink-2 sm:text-base">
            {LEARN_COPY.description}
          </p>
        </div>
        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noreferrer"
          className={learnExploreClass()}
        >
          {LEARN_COPY.explore}
          <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </section>

      <section className="mt-10" aria-label={LEARN_COPY.title}>
        {loading || !data ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3" role="status" aria-label={LEARN_COPY.loading}>
            {Array.from({ length: 3 }, (_, index) => (
              <VideoCardSkeleton key={index} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {data.videos.map((video) => (
              <Reveal key={video.id}>
                <VideoCard
                  video={video}
                  active={activeVideoId === video.id}
                  onPlay={setActiveVideoId}
                />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
