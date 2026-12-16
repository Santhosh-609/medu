import { cn } from "@/lib/cn"
import { buttonVariants } from "@/components/ui"

export const LEARN_COPY = {
  kicker: "Learn with us",
  title: "From the channel",
  description:
    "Aquascaping builds, planted-tank guides and store walkthroughs from Venky Rajaram — straight from our YouTube channel.",
  explore: "Explore channel",
  author: "Venky Rajaram",
  watch: "Watch video",
  loading: "Loading videos",
  empty: "No videos available right now.",
} as const

export const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@VenkyRajaram"

type VideoSource = {
  id: string
  title: string
  duration: string
  published: string
}

/** Newest first, in the order published on the channel. */
const VIDEO_SOURCES: VideoSource[] = [
  { id: "VhtViktGQwU", title: "Scaper Choice | Planted aquarium Store | Coimbatore", duration: "12:21", published: "2 mo ago" },
  { id: "paGEc06PYQ8", title: "AquaScapes at Scaper Choice", duration: "6:30", published: "9 mo ago" },
  { id: "Icc2lti4pJg", title: "Life Update 2026 | New Aquarium Store in Coimbatore", duration: "6:57", published: "11 mo ago" },
  { id: "y4AwsBiLivQ", title: "Planted Aquarium Build | Client Project in Salem", duration: "8:44", published: "1 yr ago" },
  { id: "H-n8rqu_0yg", title: "AquaScapes at ToothScape", duration: "5:27", published: "1 yr ago" },
  { id: "wfsuYL_QInk", title: "Dark Start Method | Everything you need to know", duration: "15:31", published: "1 yr ago" },
  { id: "fVZogaZkVJA", title: "Bangalore Mini Pond Setup", duration: "7:36", published: "1 yr ago" },
  { id: "aB99qoAVMb8", title: "Shallow AquaScape", duration: "18:05", published: "1 yr ago" },
  { id: "ZOPv2XIXdV4", title: "Beautiful Aquarium Products", duration: "10:37", published: "1 yr ago" },
  { id: "V0Ch6txSYyw", title: "Why are your Aquarium Plants melting?", duration: "13:17", published: "1 yr ago" },
  { id: "XUYvXVc0rwY", title: "My Nano Aquascapes Collection", duration: "7:11", published: "1 yr ago" },
  { id: "gYlIxTODacY", title: "Aquatic Remedies | Shop Tour", duration: "16:49", published: "1 yr ago" },
  { id: "4V4vlV4v-9o", title: "Planted Aquarium Water Parameters | Tamil", duration: "14:43", published: "1 yr ago" },
  { id: "cXMvFyMiFZc", title: "2025 | New Hopes | Aquascapes", duration: "7:23", published: "1 yr ago" },
  { id: "RpCINRPlQqA", title: "Glass Stand Tank at Lowest Price | Planted Aquarium", duration: "10:03", published: "2 yr ago" },
  { id: "qE5v33TTzs8", title: "Cube Scape Update", duration: "9:09", published: "2 yr ago" },
  { id: "tGajukmybAc", title: "A Visit to Kolathur Fish Street | Planted Aquarium", duration: "10:01", published: "2 yr ago" },
  { id: "Hq0OkuH9Y7M", title: "Oxygen in Planted Aquarium?", duration: "6:03", published: "2 yr ago" },
  { id: "jjaKpUAsIik", title: "Planted Aquarium | Beginner Guide", duration: "11:20", published: "2 yr ago" },
  { id: "EQLkJaMJnBg", title: "Chihiros Vivid Mini Unboxing & Setup", duration: "5:53", published: "2 yr ago" },
]

export type LearnVideo = {
  id: string
  title: string
  description: string
  duration: string
  published: string
  thumbnail: string
  embedUrl: string
  watchUrl: string
}

export const LEARN_VIDEOS: LearnVideo[] = VIDEO_SOURCES.map(
  ({ id, title, duration, published }) => ({
    id,
    title,
    duration,
    published,
    description: `${title} — watch the full video on our YouTube channel.`,
    thumbnail: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`,
    watchUrl: `https://www.youtube.com/watch?v=${id}`,
  })
)

export function learnExploreClass() {
  return cn(
    buttonVariants({ variant: "outline", size: "sm", shape: "pill" }),
    "shrink-0 px-5"
  )
}

/** One card on phones, two on tablets, three on desktop. */
export function learnGridClass() {
  return cn("grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3")
}

export function videoPlayClass() {
  return cn(
    "absolute inset-0 z-10 flex items-center justify-center bg-ink/10 transition-colors hover:bg-ink/20"
  )
}

export function videoPlayBadgeClass() {
  return cn(
    buttonVariants({ variant: "primary", size: "icon-lg", shape: "pill" }),
    "shadow-float"
  )
}

export function videoFrameClass() {
  return cn(
    "video-embed relative aspect-video w-full overflow-hidden rounded-media border border-line bg-well"
  )
}

export function videoMetaClass() {
  return cn(
    "flex flex-wrap items-center gap-1.5 font-body text-[11px] font-semibold text-slate"
  )
}

export function videoDurationClass() {
  return cn(
    "absolute bottom-2 right-2 z-10 rounded-field bg-ink/75 px-2 py-1 font-body text-[11px] font-bold text-white"
  )
}
