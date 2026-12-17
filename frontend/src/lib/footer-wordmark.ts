/**
 * Central configuration for the animated footer wordmark and its shrimp.
 *
 * Copy lives in `lib/util/site` (STORE_NAME), colours and CSS animation
 * timings live in the `:root` tokens in `src/styles/globals.css`, and the
 * motion numbers below are the only place the walk maths reads from, so
 * retuning the wander never requires hunting through the components.
 */
/** SVG canvas the fallback shrimp artwork is drawn on. */
export const FOOTER_SHRIMP_VIEWBOX = { width: 190, height: 90 } as const

/**
 * Real cherry-shrimp WebM clips (true alpha) used in place of the SVG
 * artwork wherever the browser can play VP9-alpha. The SVG shrimp in
 * `footer-shrimp.tsx` remains as the fallback for browsers that cannot
 * (notably some Safari versions). Frame sizes differ slightly between
 * clips; both are 720 tall with the shrimp centred, so one shared
 * aspect box with `object-fit: contain` covers either.
 */
export const FOOTER_SHRIMP_VIDEO = {
  move: {
    src: "/assets/shrimp-move-profile.webm",
    frame: { width: 1222, height: 720 },
  },
  idle: {
    src: "/assets/shrimp-idle-profile.webm",
    frame: { width: 1242, height: 720 },
  },
} as const

export const FOOTER_WORDMARK = {
  /** Media query that disables the wander for reduced-motion visitors. */
  reducedMotionQuery: "(prefers-reduced-motion: reduce)",
  /**
   * Shrimp box width as a share of the wordmark font size. The shrimp
   * itself fills ~90% of the video frame (the rest is transparent
   * padding), so this keeps the visible shrimp about the same size
   * the old full-bleed SVG artwork was.
   */
  shrimpWidthRatio: 0.62,
  /** Horizontal walk speed, in em per second. */
  speedEmPerSecond: 0.45,
  /** Seconds spent standing still (shrimp idle) at each end of the word. */
  pauseSeconds: 10,
  /**
   * Mid-word rest stops: whenever the walk reaches a listed glyph, the
   * shrimp idles on top of it for `seconds` before continuing — in both
   * directions. Matching is exact (case-sensitive), so the capital
   * "C" of "Choice" does not also stop on the lowercase "c" in "Scaper".
   */
  midpointStops: [
    { glyph: "C", seconds: 5 },
    { glyph: "i", seconds: 5 },
  ],
  /** Extra seconds added to every glide between neighbouring letters. */
  glideSeconds: 0.2,
  /** Shortest allowed single-letter walk, in seconds (keeps narrow glyphs calm). */
  minWalkSeconds: 0.2,
  /** Fraction trimmed from each side of a glyph when placing the shrimp's feet. */
  letterInsetRatio: 0.12,
  /**
   * Extra fraction of the first/last glyph's span trimmed from its outer
   * edge, so the shrimp starts and idles on top of the end glyphs
   * (S and e) instead of hovering over the empty space past them.
   */
  endInsetRatio: 0.3,
  /** Horizontal anchor inside the shrimp box that sits over the letter. */
  anchorRatio: 0.5,
  /**
   * Feet tips sit this far down the move clip's frame (calibrated from
   * the lowest foot pixels, ~87% of the height). The idle clip's feet
   * rest lower (~94%); globals.css shifts that clip up by the
   * difference so swapping clips at a pause never drops the shrimp.
   */
  feetRatio: 0.87,
  /** Gentle whole-body bob while walking, relative to the font size. */
  bobAmplitudeEm: 0.006,
  bobRatePerMs: 0.008,
  /** Steepest tilt allowed while gliding between letters of different heights. */
  maxGlideAngleRad: 0.5,
  /** Debounce for resize re-measurement, in milliseconds. */
  resizeDebounceMs: 150,
  /** Upper bound for one animation frame step, in seconds (tab-switch safe). */
  maxFrameSeconds: 0.05,
} as const

/** A single glyph with the horizontal span and top edge the shrimp walks on. */
export type LetterTop = {
  left: number
  right: number
  top: number
  /** The character this span was measured for (drives the midpoint stop). */
  glyph?: string
}

/** One leg of the journey: a walk, a glide to the next glyph, or a pause. */
export type ShrimpSegment = {
  dir: 1 | -1
  x0: number
  y0: number
  x1: number
  y1: number
  duration: number
  glide: boolean
  pause?: boolean
  /** True for the mid-word rest stop (a pause away from the word ends). */
  midpoint?: boolean
}

/** Smoothstep easing used for glides between glyph tops. */
export const smoothstep = (k: number) => k * k * (3 - 2 * k)

/**
 * Path for one direction: walk across every glyph top, gliding smoothly
 * up or down between neighbours, then pause at the far end.
 */
export function buildDirectionalPath(
  letters: LetterTop[],
  dir: 1 | -1,
  fontSize: number,
): ShrimpSegment[] {
  if (letters.length === 0) return []

  const ordered = dir > 0 ? letters : [...letters].reverse()
  const speed = fontSize * FOOTER_WORDMARK.speedEmPerSecond
  const segments: ShrimpSegment[] = []

  ordered.forEach((letter, index) => {
    let x0 = dir > 0 ? letter.left : letter.right
    let x1 = dir > 0 ? letter.right : letter.left
    // Pull the journey's start/end points in over the end glyphs so the
    // shrimp spawns and idles on top of them, not past their outer edges.
    const span = Math.abs(x1 - x0)
    if (index === 0) x0 += dir * span * FOOTER_WORDMARK.endInsetRatio
    if (index === ordered.length - 1) x1 -= dir * span * FOOTER_WORDMARK.endInsetRatio
    // At a midpoint-stop glyph the walk ends over the glyph's centre,
    // where the shrimp idles before gliding on to the next letter.
    const midpointStop = FOOTER_WORDMARK.midpointStops.find((stop) => letter.glyph === stop.glyph)
    if (midpointStop) {
      const centre = (x0 + x1) / 2
      x1 = centre
      // At a word end the opposite direction also ends (idling) at the
      // centre, so the return walk must resume from there to stay joined.
      if (index === 0) x0 = centre
    }
    segments.push({
      dir,
      x0,
      y0: letter.top,
      x1,
      y1: letter.top,
      duration: Math.max(FOOTER_WORDMARK.minWalkSeconds, Math.abs(x1 - x0) / speed),
      glide: false,
    })
    if (midpointStop) {
      segments.push({
        dir,
        x0: x1,
        y0: letter.top,
        x1,
        y1: letter.top,
        duration: midpointStop.seconds,
        glide: false,
        pause: true,
        midpoint: true,
      })
    }

    const next = ordered[index + 1]
    if (next) {
      const nextX = dir > 0 ? next.left : next.right
      const dx = Math.abs(nextX - x1)
      const dy = Math.abs(next.top - letter.top)
      segments.push({
        dir,
        x0: x1,
        y0: letter.top,
        x1: nextX,
        y1: next.top,
        duration: Math.max(dx, dy * 1.8) / speed + FOOTER_WORDMARK.glideSeconds,
        glide: true,
      })
    }
  })

  const end = segments[segments.length - 1]
  segments.push({
    dir,
    x0: end.x1,
    y0: end.y1,
    x1: end.x1,
    y1: end.y1,
    duration: FOOTER_WORDMARK.pauseSeconds,
    pause: true,
    glide: false,
  })
  return segments
}

/** Full loop: walk the word left-to-right, pause, then walk it back. */
export function buildWordmarkPath(letters: LetterTop[], fontSize: number): ShrimpSegment[] {
  if (letters.length === 0) return []
  return [
    ...buildDirectionalPath(letters, 1, fontSize),
    ...buildDirectionalPath(letters, -1, fontSize),
  ]
}
