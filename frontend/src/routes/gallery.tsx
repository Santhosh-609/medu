import GalleryStrip, { GalleryStripSkeleton } from "@/components/storefront/gallery-strip"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import {
  GALLERY_COPY,
  GalleryTile,
  galleryOrientation,
  gallerySequence,
} from "@/lib/gallery"

async function loadGallery(): Promise<{ tiles: GalleryTile[] }> {
  const images = gallerySequence()

  const tiles = await Promise.all(
    images.map(
      (image) =>
        new Promise<GalleryTile>((resolve) => {
          const probe = new Image()
          probe.onload = () =>
            resolve({
              ...image,
              orientation: galleryOrientation(
                probe.naturalWidth,
                probe.naturalHeight
              ),
            })
          probe.onerror = () => resolve({ ...image, orientation: "landscape" })
          probe.src = image.src
        })
    )
  )

  return { tiles }
}

export default function GalleryPage() {
  const { data, loading } = useAsyncData(() => loadGallery(), [])

  usePageMeta({
    title: "Gallery",
    description: GALLERY_COPY.description,
  })

  return (
    <div className="content-container pb-16 pt-10 sm:pt-14">
      <section className="max-w-3xl">
        <p className="section-kicker">{GALLERY_COPY.kicker}</p>
        <h1 className="section-title mt-4">{GALLERY_COPY.title}</h1>
        <p className="mt-4 max-w-2xl font-body text-sm leading-relaxed text-ink-2 sm:text-base">
          {GALLERY_COPY.description}
        </p>
      </section>

      <section className="mt-10" aria-label={GALLERY_COPY.title}>
        {loading || !data ? <GalleryStripSkeleton /> : <GalleryStrip tiles={data.tiles} />}
      </section>
    </div>
  )
}
