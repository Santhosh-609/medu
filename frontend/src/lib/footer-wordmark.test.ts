import { describe, expect, it } from "vite-plus/test"

import {
  buildDirectionalPath,
  buildWordmarkPath,
  FOOTER_WORDMARK,
  smoothstep,
  type LetterTop,
} from "./footer-wordmark"

const letters: LetterTop[] = [
  { left: 0, right: 40, top: 10 },
  { left: 50, right: 90, top: 30 },
  { left: 100, right: 150, top: 20 },
]

describe("smoothstep", () => {
  it("eases from 0 to 1 through the midpoint", () => {
    expect(smoothstep(0)).toBe(0)
    expect(smoothstep(0.5)).toBe(0.5)
    expect(smoothstep(1)).toBe(1)
  })
})

describe("buildDirectionalPath", () => {
  it("returns no segments for an empty word", () => {
    expect(buildDirectionalPath([], 1, 100)).toEqual([])
    expect(buildWordmarkPath([], 100)).toEqual([])
  })

  it("walks each glyph then glides to the next top, pausing at the end", () => {
    const path = buildDirectionalPath(letters, 1, 100)
    const kinds = path.map((s) => (s.pause ? "pause" : s.glide ? "glide" : "walk"))
    expect(kinds).toEqual(["walk", "glide", "walk", "glide", "walk", "pause"])

    const glides = path.filter((s) => s.glide)
    expect(glides[0]).toMatchObject({ x0: 40, y0: 10, x1: 50, y1: 30 })
    expect(glides[1]).toMatchObject({ x0: 90, y0: 30, x1: 100, y1: 20 })

    const pause = path[path.length - 1]
    expect(pause.pause).toBe(true)
    expect(pause.x0).toBe(pause.x1)
    expect(pause.duration).toBe(FOOTER_WORDMARK.pauseSeconds)
    expect(FOOTER_WORDMARK.pauseSeconds).toBe(10)
    for (const segment of path) {
      expect(segment.duration).toBeGreaterThan(0)
      expect(segment.dir).toBe(1)
    }
  })

  it("reverses glyph order and direction when walking right-to-left", () => {
    const path = buildDirectionalPath(letters, -1, 100)
    // Starts pulled in over the last glyph (150 - 50 * endInsetRatio).
    expect(path[0]).toMatchObject({ dir: -1, x0: 135, x1: 100, y0: 20, y1: 20 })
    const lastWalk = path.filter((s) => !s.pause && !s.glide).at(-1)
    // Ends pulled in over the first glyph (0 + 40 * endInsetRatio).
    expect(lastWalk).toMatchObject({ x0: 40, x1: 12, y0: 10, y1: 10 })
  })

  it("starts and idles over the end glyphs, not past their outer edges", () => {
    const forward = buildDirectionalPath(letters, 1, 100)
    // Spawn point is pulled in over the first glyph (0 + 40 * 0.3).
    expect(forward[0].x0).toBe(12)
    // Idle point is pulled in over the last glyph (150 - 50 * 0.3).
    const forwardPause = forward[forward.length - 1]
    expect(forwardPause.x0).toBe(135)

    const backward = buildDirectionalPath(letters, -1, 100)
    // Idle point at the far end is pulled in over the first glyph.
    const backwardPause = backward[backward.length - 1]
    expect(backwardPause.x0).toBe(12)
  })

  it("idles at the midpoint stop glyph in both directions", () => {
    expect(FOOTER_WORDMARK.midpointStops).toEqual([
      { glyph: "C", seconds: 5 },
      { glyph: "i", seconds: 5 },
    ])

    const word: LetterTop[] = [
      { left: 0, right: 40, top: 30, glyph: "o" },
      { left: 50, right: 90, top: 10, glyph: "i" },
      { left: 100, right: 150, top: 20, glyph: "c" },
    ]

    const forward = buildDirectionalPath(word, 1, 100)
    const forwardKinds = forward.map((s) =>
      s.midpoint ? "midpoint" : s.pause ? "pause" : s.glide ? "glide" : "walk",
    )
    expect(forwardKinds).toEqual(["walk", "glide", "walk", "midpoint", "glide", "walk", "pause"])
    const forwardStop = forward.find((s) => s.midpoint)
    // Idles over the centre of the i (span 50..90), for the configured time.
    expect(forwardStop).toMatchObject({ x0: 70, x1: 70, y0: 10, y1: 10, duration: 5 })

    const backward = buildDirectionalPath(word, -1, 100)
    const backwardStop = backward.find((s) => s.midpoint)
    expect(backwardStop).toMatchObject({ x0: 70, x1: 70, duration: 5 })
    // The end-of-word pause is still the long one.
    expect(backward[backward.length - 1].duration).toBe(10)

    // The full loop stays continuous across the extra stops.
    const loop = buildWordmarkPath(word, 100)
    expect(loop.filter((s) => s.midpoint)).toHaveLength(2)
    for (let i = 1; i < loop.length; i++) {
      expect(loop[i].x0).toBe(loop[i - 1].x1)
      expect(loop[i].y0).toBe(loop[i - 1].y1)
    }
  })

  it("also idles on the capital C, in the direction of travel", () => {
    const word: LetterTop[] = [
      { left: 0, right: 40, top: 30, glyph: "C" },
      { left: 50, right: 90, top: 10, glyph: "o" },
      { left: 100, right: 150, top: 20, glyph: "i" },
    ]

    const forward = buildDirectionalPath(word, 1, 100)
    const forwardStops = forward.filter((s) => s.midpoint)
    expect(forwardStops).toHaveLength(2)
    expect(forwardStops.every((s) => s.duration === 5)).toBe(true)
    // C is the first glyph: its walk starts end-inset (0 + 40 * 0.3 = 12)
    // and ends at the centre of the remaining span ((12 + 40) / 2 = 26).
    expect(forwardStops[0]).toMatchObject({ x0: 26, x1: 26 })

    const backward = buildDirectionalPath(word, -1, 100)
    const backwardStops = backward.filter((s) => s.midpoint)
    expect(backwardStops).toHaveLength(2)
    expect(backwardStops.every((s) => s.duration === 5)).toBe(true)

    // Full loop: two midpoint stops per direction, still continuous.
    const loop = buildWordmarkPath(word, 100)
    expect(loop.filter((s) => s.midpoint)).toHaveLength(4)
    for (let i = 1; i < loop.length; i++) {
      expect(loop[i].x0).toBe(loop[i - 1].x1)
      expect(loop[i].y0).toBe(loop[i - 1].y1)
    }
  })

  it("does not stop on a lowercase c when only capital C is listed", () => {
    const word: LetterTop[] = [
      { left: 0, right: 40, top: 30, glyph: "o" },
      { left: 50, right: 90, top: 20, glyph: "c" },
      { left: 100, right: 150, top: 20, glyph: "e" },
    ]
    expect(buildWordmarkPath(word, 100).some((s) => s.midpoint)).toBe(false)
  })

  it("never lets a narrow glyph walk faster than the minimum duration", () => {
    const narrow: LetterTop[] = [{ left: 0, right: 2, top: 0 }]
    const [walk] = buildDirectionalPath(narrow, 1, 400)
    expect(walk.duration).toBe(0.2)
  })
})

describe("buildWordmarkPath", () => {
  it("loops forward then backward with continuous joins", () => {
    const path = buildWordmarkPath(letters, 100)
    const half = path.length / 2
    expect(path.slice(0, half).every((s) => s.dir === 1)).toBe(true)
    expect(path.slice(half).every((s) => s.dir === -1)).toBe(true)

    for (let i = 1; i < path.length; i++) {
      expect(path[i].x0).toBe(path[i - 1].x1)
      expect(path[i].y0).toBe(path[i - 1].y1)
    }
  })
})
