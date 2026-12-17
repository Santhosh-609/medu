import { useEffect, useRef, useState } from "react"

import FooterShrimp from "@/components/storefront/footer-shrimp"
import { cn } from "@/lib/cn"
import {
  buildWordmarkPath,
  FOOTER_SHRIMP_VIDEO,
  FOOTER_WORDMARK,
  smoothstep,
  type LetterTop,
  type ShrimpSegment,
} from "@/lib/footer-wordmark"
import { STORE_NAME } from "@/lib/util/site"

export type FooterWordmarkProps = {
  /** Wordmark copy. Defaults to the central store name. */
  text?: string
  className?: string
}

/**
 * The giant gradient footer wordmark with a shrimp wandering over its
 * letter tops: it walks each glyph, glides between differing heights,
 * pauses at the ends, then turns around and walks back.
 *
 * The path is re-measured from the rendered glyphs whenever the wrap is
 * resized or the self-hosted font arrives, so it stays glued to the
 * letters at every viewport. Motion stops entirely for
 * `prefers-reduced-motion` visitors and whenever the footer is off
 * screen. The wordmark is decorative here (the brand name already
 * appears in the copyright line above it), so it is aria-hidden.
 */
export default function FooterWordmark({ text = STORE_NAME, className }: FooterWordmarkProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const markRef = useRef<HTMLDivElement>(null)
  const shrimpRef = useRef<HTMLDivElement>(null)
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [walking, setWalking] = useState(true)
  const [inViewState, setInViewState] = useState(false)

  // Follow the visitor's reduced-motion preference, even if it changes.
  useEffect(() => {
    const query = window.matchMedia(FOOTER_WORDMARK.reducedMotionQuery)
    const update = () => setMotionAllowed(!query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    if (!motionAllowed) return

    const wrap = wrapRef.current
    const mark = markRef.current
    const shrimp = shrimpRef.current
    if (!wrap || !mark || !shrimp) return

    let cancelled = false
    let segments: ShrimpSegment[] = []
    let fontSize = 100
    let shrimpWidth = 0
    let shrimpHeight = 0
    let wrapWidth = 0
    let index = 0
    let elapsed = 0
    let angle = 0
    let last = performance.now()
    let walkingNow = true
    let frameId = 0
    let running = false
    let inView = typeof IntersectionObserver === "undefined"
    let resizeTimer: ReturnType<typeof setTimeout> | undefined

    const measure = (): { letters: LetterTop[]; fontSize: number } | null => {
      const styles = getComputedStyle(mark)
      const size = parseFloat(styles.fontSize)
      if (!Number.isFinite(size) || size <= 0) return null

      const context = document.createElement("canvas").getContext("2d")
      if (!context) return null
      context.font = `${styles.fontWeight} ${styles.fontSize} ${styles.fontFamily}`

      const wrapBox = wrap.getBoundingClientRect()
      const letters: LetterTop[] = []
      mark.querySelectorAll<HTMLElement>(".footer-wordmark-letter").forEach((letterEl) => {
        const box = letterEl.getBoundingClientRect()
        // The zero-height marker sits on the baseline; subtracting the
        // glyph's true ascent gives the exact top edge the shrimp walks on.
        const baseline =
          letterEl.querySelector(".footer-wordmark-base")?.getBoundingClientRect().bottom ??
          box.bottom
        const ascent =
          context.measureText(letterEl.dataset.glyph ?? "").actualBoundingBoxAscent || size * 0.72
        const inset = box.width * FOOTER_WORDMARK.letterInsetRatio
        letters.push({
          left: box.left - wrapBox.left + inset,
          right: box.right - wrapBox.left - inset,
          top: baseline - wrapBox.top - ascent,
          glyph: letterEl.dataset.glyph ?? "",
        })
      })
      return letters.length > 0 ? { letters, fontSize: size } : null
    }

    const setup = (reset = true) => {
      const measured = measure()
      if (!measured) return false
      fontSize = measured.fontSize
      segments = buildWordmarkPath(measured.letters, fontSize)
      shrimpWidth = fontSize * FOOTER_WORDMARK.shrimpWidthRatio
      shrimpHeight =
        (shrimpWidth * FOOTER_SHRIMP_VIDEO.move.frame.height) / FOOTER_SHRIMP_VIDEO.move.frame.width
      wrapWidth = wrap.getBoundingClientRect().width
      shrimp.style.width = `${shrimpWidth}px`
      shrimp.style.opacity = "1"
      if (reset) {
        index = 0
        elapsed = 0
        angle = 0
      }
      return true
    }

    const frame = (now: number) => {
      running = true
      const delta = Math.min(FOOTER_WORDMARK.maxFrameSeconds, Math.max(0, (now - last) / 1000))
      last = now

      if (segments.length > 0) {
        elapsed += delta
        let segment = segments[index]
        while (elapsed >= segment.duration) {
          elapsed -= segment.duration
          index = (index + 1) % segments.length
          segment = segments[index]
        }

        const progress = segment.duration > 0 ? elapsed / segment.duration : 0
        const eased = segment.glide ? smoothstep(progress) : progress
        const x = segment.x0 + (segment.x1 - segment.x0) * progress
        let y = segment.y0 + (segment.y1 - segment.y0) * eased

        // Tilt into the slope while gliding between glyph heights.
        let targetAngle = 0
        if (segment.glide) {
          const dxPerStep = Math.max(Math.abs(segment.x1 - segment.x0), fontSize * 0.15)
          const dyPerStep = (segment.y1 - segment.y0) * 6 * progress * (1 - progress)
          targetAngle = Math.max(
            -FOOTER_WORDMARK.maxGlideAngleRad,
            Math.min(FOOTER_WORDMARK.maxGlideAngleRad, Math.atan2(dyPerStep, dxPerStep)),
          )
        }
        angle += (targetAngle - angle) * Math.min(1, delta * 8)

        if (!segment.pause) {
          y -=
            Math.abs(Math.sin(now * FOOTER_WORDMARK.bobRatePerMs)) *
            fontSize *
            FOOTER_WORDMARK.bobAmplitudeEm
        }

        const isWalking = !segment.pause
        if (isWalking !== walkingNow) {
          walkingNow = isWalking
          setWalking(isWalking)
        }

        const feetY = shrimpHeight * FOOTER_WORDMARK.feetRatio
        // Keep the whole shrimp box inside the footer at both ends of
        // the word (the wordmark spans edge to edge, so an unclamped
        // start/end position would clip it off-screen).
        const translateX = Math.max(
          0,
          Math.min(
            Math.max(0, wrapWidth - shrimpWidth),
            x - shrimpWidth * FOOTER_WORDMARK.anchorRatio,
          ),
        )
        shrimp.style.transform =
          `translate(${translateX}px, ${y - feetY + 2}px) ` +
          `scaleX(${segment.dir}) rotate(${angle}rad)`
      }
      frameId = requestAnimationFrame(frame)
    }

    const start = () => {
      if (running || cancelled) return
      last = performance.now()
      frameId = requestAnimationFrame(frame)
    }
    const stop = () => {
      cancelAnimationFrame(frameId)
      running = false
    }

    setup()

    // Glyph metrics shift once the self-hosted font finishes loading.
    void document.fonts?.ready.then(() => {
      if (!cancelled) setup()
    })

    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        if (!cancelled) setup()
      }, FOOTER_WORDMARK.resizeDebounceMs)
    }
    let resizeObserver: ResizeObserver | undefined
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(onResize)
      resizeObserver.observe(wrap)
    } else {
      window.addEventListener("resize", onResize)
    }

    // Only animate while the footer is actually on screen.
    let intersectionObserver: IntersectionObserver | undefined
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting
          setInViewState(inView)
          if (inView) {
            start()
          } else {
            stop()
          }
        },
        { rootMargin: "80px" },
      )
      intersectionObserver.observe(wrap)
    } else {
      setInViewState(true)
      start()
    }

    return () => {
      cancelled = true
      stop()
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      window.removeEventListener("resize", onResize)
      clearTimeout(resizeTimer)
      shrimp.style.opacity = "0"
      shrimp.style.transform = ""
    }
  }, [text, motionAllowed])

  return (
    <div ref={wrapRef} className={cn("footer-wordmark-wrap", className)} aria-hidden="true">
      <div ref={markRef} className="footer-wordmark mx-auto w-full max-w-none text-center">
        {Array.from(text).map((char, charIndex) =>
          char === " " ? (
            <span key={charIndex} className="footer-wordmark-space">
              {"\u00A0"}
            </span>
          ) : (
            <span key={charIndex} className="footer-wordmark-letter" data-glyph={char}>
              {char}
              <i className="footer-wordmark-base" aria-hidden="true" />
            </span>
          ),
        )}
      </div>
      {motionAllowed && <FooterShrimp ref={shrimpRef} walking={walking} visible={inViewState} />}
    </div>
  )
}
