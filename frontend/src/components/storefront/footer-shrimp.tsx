import { forwardRef, useEffect, useRef, useState } from "react"

import { cn } from "@/lib/cn"
import { FOOTER_SHRIMP_VIDEO } from "@/lib/footer-wordmark"

/**
 * The wandering shrimp: real cherry-shrimp WebM clips (see
 * `FOOTER_SHRIMP_VIDEO` in lib/footer-wordmark). The move clip plays
 * while walking, the idle clip crossfades in for pauses, and both are
 * flipped by the caller's transform on the way back. Playback only
 * starts when `visible` is set (the caller gates this on the footer
 * being on screen), so the clips cost nothing on pages where the
 * wordmark is never scrolled into view.
 *
 * VP9-alpha WebM is not supported everywhere (notably some Safari
 * versions render it opaque black), so support is probed once — seek
 * to a frame, draw it to a canvas, and check for transparent pixels.
 * Until that passes the clips stay invisible (no placeholder artwork),
 * and on browsers without alpha support the shrimp simply doesn't show.
 */
export type FooterShrimpProps = {
  walking?: boolean
  /** Start loading/playing the clips only while this is true. */
  visible?: boolean
  className?: string
}

/** Decorative only: the shrimp carries no meaning, so it is hidden from AT. */
export const FooterShrimp = forwardRef<HTMLDivElement, FooterShrimpProps>(
  ({ walking = true, visible = true, className }, ref) => {
    const moveRef = useRef<HTMLVideoElement>(null)
    const idleRef = useRef<HTMLVideoElement>(null)
    const idleWarmedRef = useRef(false)
    const [alphaOk, setAlphaOk] = useState(false)

    // Probe VP9-alpha support once the clips are actually wanted.
    useEffect(() => {
      if (!visible || alphaOk) return
      let cancelled = false

      const probe = async () => {
        const video = moveRef.current
        if (!video || !video.canPlayType('video/webm; codecs="vp9"')) return
        try {
          video.preload = "auto"
          await new Promise<void>((resolve, reject) => {
            const cleanup = () => {
              video.removeEventListener("loadeddata", onLoad)
              video.removeEventListener("error", onError)
            }
            const onLoad = () => {
              cleanup()
              resolve()
            }
            const onError = () => {
              cleanup()
              reject(new Error("shrimp clip failed to load"))
            }
            video.addEventListener("loadeddata", onLoad)
            video.addEventListener("error", onError)
            video.load()
          })
          if (cancelled || !video.duration) return

          video.currentTime = Math.min(0.15, video.duration / 4)
          await new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, 1500)
            video.addEventListener(
              "seeked",
              () => {
                clearTimeout(timer)
                resolve()
              },
              { once: true },
            )
          })
          if (cancelled) return

          const canvas = document.createElement("canvas")
          canvas.width = 32
          canvas.height = 18
          const context = canvas.getContext("2d", { willReadFrequently: true })
          if (!context) return
          context.drawImage(video, 0, 0, canvas.width, canvas.height)
          const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
          let transparent = 0
          for (let i = 3; i < pixels.length; i += 4) {
            if (pixels[i] < 250) transparent++
          }
          // A transparent-background clip is mostly empty pixels; an
          // opaque render (no alpha support) has none at all.
          if (transparent > pixels.length / 32) setAlphaOk(true)
        } catch {
          // No alpha support: the shrimp simply stays hidden.
        }
      }

      void probe()
      return () => {
        cancelled = true
      }
    }, [visible, alphaOk])

    // Play only the active clip, and only while on screen.
    useEffect(() => {
      const move = moveRef.current
      const idle = idleRef.current
      if (move) move.muted = true
      if (idle) idle.muted = true
      if (!visible || !alphaOk) {
        move?.pause()
        idle?.pause()
        return
      }
      const active = walking ? move : idle
      const inactive = walking ? idle : move
      inactive?.pause()
      if (active) void active.play().catch(() => undefined)

      // Warm the idle clip in the background during the (much longer)
      // walks, so the first pause crossfades instead of blinking while
      // the clip buffers.
      if (walking && idle && !idleWarmedRef.current) {
        idleWarmedRef.current = true
        const timer = setTimeout(() => {
          idle.preload = "auto"
          idle.load()
        }, 2500)
        return () => clearTimeout(timer)
      }
    }, [walking, visible, alphaOk])

    const moveClip = FOOTER_SHRIMP_VIDEO.move
    const idleClip = FOOTER_SHRIMP_VIDEO.idle

    return (
      <div
        ref={ref}
        className={cn("footer-shrimp", className)}
        data-state={walking ? "walking" : "paused"}
        aria-hidden="true"
      >
        <div
          className="footer-shrimp-video"
          data-ready={alphaOk}
          style={{
            aspectRatio: `${moveClip.frame.width} / ${moveClip.frame.height}`,
          }}
        >
          <video
            ref={idleRef}
            className="shrimp-video shrimp-video-idle"
            src={idleClip.src}
            muted
            loop
            playsInline
            preload="none"
            tabIndex={-1}
            aria-hidden="true"
          />
          <video
            ref={moveRef}
            className="shrimp-video shrimp-video-move"
            src={moveClip.src}
            muted
            loop
            playsInline
            preload="none"
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
      </div>
    )
  },
)
FooterShrimp.displayName = "FooterShrimp"

export default FooterShrimp
