---
version: alpha
name: SCAPER CHOICE
description: Elegant serif headlines and clear sans-serif body text in white, ebony and pale blue.
colors:
  primary: "#111827"
  background: "#FFFFFF"
  text: "#111827"
  accent: "#C9DEE8"
  accent-tint: "#F4F8FA"
  ebony-100: "#BBBDC2"
  ebony-300: "#6F737C"
  ebony-700: "#0B101A"
  ebony-900: "#06090F"
  botticelli-100: "#EFF5F8"
  botticelli-300: "#DEEAF0"
  botticelli-700: "#8C9AA1"
  botticelli-900: "#535C60"
typography:
  display:
    fontFamily: Cormorant Garamond
    fontSize: 64px
    fontWeight: 600
    lineHeight: 1.0
    letterSpacing: -0.02em
  h1:
    fontFamily: Cormorant Garamond
    fontSize: 44px
    fontWeight: 600
    lineHeight: 1.1
  h2:
    fontFamily: Cormorant Garamond
    fontSize: 32px
    fontWeight: 600
    lineHeight: 1.15
  h3:
    fontFamily: Niramit
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: Niramit
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: Niramit
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Niramit
    fontSize: 12px
    fontWeight: 600
    letterSpacing: 0.12em
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  xxl: 64px
rounded:
  sm: 8px
  lg: 20px
  full: 9999px
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.text}"
    typography: "{typography.small}"
    rounded: "{rounded.full}"
    padding: 12px 24px
  button-secondary:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    typography: "{typography.small}"
    rounded: "{rounded.full}"
    padding: 12px 24px
  panel-dark:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.background}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
  panel-tint:
    backgroundColor: "{colors.accent-tint}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
---

# SCAPER CHOICE

## Overview

SCAPER CHOICE looks calm, elegant and easy to read. High-contrast serif headlines bring refinement, a light humanist sans keeps reading comfortable, and generous white space lets both breathe. Websites, menus and posts should all feel like they come from the same place.

## Colors

| Token | Name | Hex | RGB | CMYK | Role | Share |
|---|---|---|---|---|---|---|
| `background` | White | #FFFFFF | 255 255 255 | 0 0 0 0 | Pages and space | 60% |
| `text` / `primary` | Ebony | #111827 | 17 24 39 | 56 38 0 85 | Headlines and body copy | 30% |
| `accent` | Botticelli | #C9DEE8 | 201 222 232 | 13 4 0 9 | Buttons and highlights | 10% |

Approved pairings:

| Foreground on background | Contrast | Use |
|---|---|---|
| Ebony on White | 17.7:1 | Default |
| White on Ebony | 17.7:1 | Dark panels and covers |
| Botticelli on Ebony | 12.8:1 | Accents on dark |
| Ebony on Botticelli | 12.8:1 | Buttons and highlight blocks |
| Ebony on accent tint | 16.7:1 | Soft sections |
| Botticelli on White | 1.4:1 | **Shapes only, never text** |

The 100–900 shade values are sampled from the guide's swatches, so treat them as approximate.

## Typography

- **Cormorant Garamond** (serif): display, H1 and H2.
- **Niramit** (sans-serif): H3, body, labels, buttons and anything else people read.

Fallbacks are `serif` and `sans-serif`. Both fonts are free for commercial use:

- https://fonts.google.com/download?family=Cormorant+Garamond
- https://fonts.google.com/download?family=Niramit

Sizes follow the `typography` tokens. Labels are uppercase. Intro paragraphs may use Niramit at 24px, or 40px for large layouts.

## Layout

Use one left-aligned column with a clear order: label, headline, intro, actions. Keep wide margins and let white space separate sections. The spacing scale is a proposed default; the source guide does not define one.

## Elevation & Depth

The system is flat. Separate content with space, color blocks or a 1px light gray border, not shadows.

## Shapes

Buttons are full pills. Panels and cards have soft corners (`lg`). The radius values are estimated from the guide's layouts.

## Components

- **Primary button:** Botticelli fill, Ebony text.
- **Secondary button:** White fill, Ebony text, 1px Ebony border.
- **Links:** Ebony and underlined on light backgrounds; Botticelli on Ebony.
- **Navigation:** wordmark on the left in Cormorant Garamond capitals, Niramit links on the right.
- **Focus state (proposed):** 2px outline with 2px offset, Ebony on light and Botticelli on dark.

## Do's and Don'ts

- Do use the headline font for headlines and the body font for reading.
- Do use large blocks of the accent for emphasis, while keeping it near 10% of the whole piece or site.
- Don't stretch or squash type.
- Don't use pale text that is hard to read.
- Don't use Botticelli for text on white.

## Implementation

Stack: Vite with Tailwind CSS 3.4.19. Theme tokens live in `tailwind.config.js`, base and component styles in `src/index.css`.

- Use `font-heading`, `font-body`, `text-display` to `text-label`, `text-ebony`, `bg-botticelli` and `rounded-panel`.
- Use `.btn-primary`, `.btn-secondary` and `.label` for those components.
- On dark panels, set links to `text-botticelli` and focus outlines to `outline-botticelli`.
- Use Tailwind v3 syntax (`@tailwind` directives), not v4's `@theme` or `@import "tailwindcss"`.
