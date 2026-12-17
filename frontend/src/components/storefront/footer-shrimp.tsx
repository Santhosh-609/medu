import { forwardRef, useEffect, useId, useRef, useState } from "react"

import { cn } from "@/lib/cn"
import { FOOTER_SHRIMP_VIDEO, FOOTER_SHRIMP_VIEWBOX } from "@/lib/footer-wordmark"

/**
 * The wandering shrimp as a reusable component.
 *
 * Primary artwork is the real cherry-shrimp WebM clips (see
 * `FOOTER_SHRIMP_VIDEO` in lib/footer-wordmark): the move clip plays
 * while walking, the idle clip crossfades in for the end-of-word pause,
 * and both are flipped by the caller's transform on the way back.
 * Playback only starts when `visible` is set (the caller gates this on
 * the footer being on screen), so the clips cost nothing on pages
 * where the wordmark is never scrolled into view.
 *
 * VP9-alpha WebM is not supported everywhere (notably some Safari
 * versions render it opaque black), so support is probed once — seek
 * to a frame, draw it to a canvas, and check for transparent pixels.
 * Until/unless that passes, the lightweight SVG shrimp below is shown
 * instead; it is also what prints if the clips fail to load.
 */
export type FooterShrimpProps = {
  walking?: boolean
  /** Start loading/playing the clips only while this is true. */
  visible?: boolean
  className?: string
}

/** Stylised SVG shrimp, kept as the no-WebM-alpha fallback. */
function ShrimpFallback() {
  // Gradient/clip ids must be unique per instance and colon-free for url().
  const uid = useId().replace(/:/g, "")
  const bodyClipId = `shrimp-body-${uid}`
  const bodyGradientId = `shrimp-body-gradient-${uid}`
  const shineGradientId = `shrimp-shine-${uid}`

  return (
    <svg
      viewBox={`0 0 ${FOOTER_SHRIMP_VIEWBOX.width} ${FOOTER_SHRIMP_VIEWBOX.height}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={bodyClipId}>
          <path d="M3 29 L16 28 C28 24 42 16 58 15 C76 14 96 18 112 24 C124 27 132 30 140 33 L158 33 L139 38 C132 46 120 53 102 54 C80 55 60 50 44 44 C32 40 22 36 14 34 Z" />
        </clipPath>
        <linearGradient id={bodyGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="shrimp-stop-hi" />
          <stop offset=".5" className="shrimp-stop-mid" />
          <stop offset="1" className="shrimp-stop-deep" />
        </linearGradient>
        <linearGradient id={shineGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset=".4" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Walking legs: coloured shaft with a pale tip. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g className="shrimp-leg">
          <path d="M78 48 L80 64 L72 80" className="shrimp-leg-line" strokeWidth="2.2" />
          <path d="M72 80 L69 87" className="shrimp-leg-tip" strokeWidth="2" />
        </g>
        <g className="shrimp-leg">
          <path d="M88 50 L91 65 L84 81" className="shrimp-leg-line" strokeWidth="2.2" />
          <path d="M84 81 L81 87" className="shrimp-leg-tip" strokeWidth="2" />
        </g>
        <g className="shrimp-leg">
          <path d="M98 51 L102 65 L97 81" className="shrimp-leg-line" strokeWidth="2.2" />
          <path d="M97 81 L95 87" className="shrimp-leg-tip" strokeWidth="2" />
        </g>
        <g className="shrimp-leg">
          <path d="M108 51 L113 64 L110 80" className="shrimp-leg-line" strokeWidth="2.2" />
          <path d="M110 80 L109 87" className="shrimp-leg-tip" strokeWidth="2" />
        </g>
        <g className="shrimp-leg">
          <path d="M118 49 L125 62 L125 78" className="shrimp-leg-line" strokeWidth="2.2" />
          <path d="M125 78 L126 85" className="shrimp-leg-tip" strokeWidth="2" />
        </g>
      </g>

      {/* Pulsing swimmerets under the tail half. */}
      <g className="shrimp-swimmerets" strokeWidth="1.8" strokeLinecap="round">
        <path className="shrimp-pleo" d="M34 41 l-3 7" />
        <path className="shrimp-pleo" d="M44 44 l-3 7" />
        <path className="shrimp-pleo" d="M54 47 l-3 7" />
        <path className="shrimp-pleo" d="M64 49 l-3 7" />
      </g>

      {/* Long pale antennae sweeping over the body. */}
      <g fill="none" className="shrimp-antennae" strokeWidth="1" strokeLinecap="round">
        <path className="shrimp-ant" d="M142 32 Q162 16 180 2" />
        <path className="shrimp-ant" d="M144 34 Q168 22 188 10" />
        <path className="shrimp-ant" d="M138 30 Q102 6 62 9" />
        <path className="shrimp-ant" d="M136 42 Q80 52 6 47" />
        <path className="shrimp-ant" d="M146 38 Q160 56 166 76" />
      </g>

      {/* Tail fan. */}
      <path d="M10 29 L-3 23 L-5 30 L0 37 Z" className="shrimp-tail" />

      {/* Segmented body with a glossy sheen. */}
      <g clipPath={`url(#${bodyClipId})`}>
        <rect
          x="0"
          y="0"
          width={FOOTER_SHRIMP_VIEWBOX.width}
          height={FOOTER_SHRIMP_VIEWBOX.height}
          fill={`url(#${bodyGradientId})`}
        />
        <g fill="none" className="shrimp-stripes" strokeWidth="1" strokeLinecap="round">
          <path d="M24 24 Q20 32 26 40" />
          <path d="M36 19 Q31 30 37 43" />
          <path d="M48 16 Q43 30 50 47" />
          <path d="M62 14 Q57 30 64 50" />
          <path d="M78 15 Q72 32 80 53" />
        </g>
        <path
          d="M92 17 Q86 36 96 54"
          fill="none"
          className="shrimp-stripes shrimp-stripes-strong"
          strokeWidth="1.3"
        />
        <rect
          x="0"
          y="0"
          width={FOOTER_SHRIMP_VIEWBOX.width}
          height={FOOTER_SHRIMP_VIEWBOX.height}
          fill={`url(#${shineGradientId})`}
        />
      </g>

      {/* Rostrum, eye ring and pupil. */}
      <path d="M124 27 L160 30 L128 33 Z" className="shrimp-rostrum" />
      <circle cx="127" cy="31" r="4.4" className="shrimp-eye-ring" />
      <circle cx="128.2" cy="31.2" r="2.1" className="shrimp-pupil" />
    </svg>
  )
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
          // Keep the SVG fallback.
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
        {!alphaOk && <ShrimpFallback />}
        <div
          className={cn("footer-shrimp-video", !alphaOk && "shrimp-video-pending")}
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
