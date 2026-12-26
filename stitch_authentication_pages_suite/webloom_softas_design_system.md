---
name: "Webloom — Softas"
description: "Soft, tactile editorial design system for Webloom, pairing warm rose-tinted surfaces and deep burgundy accents with expressive Syne display typography."
---

## Overview

Webloom is an independent creative technology studio and parent company of BotBloom. The **Softas** theme expresses Webloom's craft through warm, pillowy light surfaces, generous rounded geometry, and calm editorial pacing—balancing tactile friendliness with technical precision.

The primary canvas is light (`#FFF8F8`), anchored by deep burgundy (`#5D021D`) and warm ochre (`#875200`) accents, while structural bands such as the footer and mobile drawer shift to a deep plum-charcoal dark surface (`#171214`) for dramatic contrast.

## Colors

The palette pairs warm blush-ivory surfaces with a rich burgundy primary, warm ochre secondary, and electric loom-thread accents (`#3B5BFF`, `#7B4DF5`, `#C26BF0`) reserved for motion indicators, scroll progress, and the Webloom loading animation.

- **Primary:** Deep burgundy (`#5D021D`) for primary actions, active navigation states, and focus rings.
- **Secondary:** Warm ochre (`#875200`) for editorial eyebrows and subtle category markers.
- **Surface Hierarchy:** Steps gently from `light-background` (`#FFF8F8`) to `light-surface-container-low` (`#FDF0F4`) and `light-surface-container-lowest` (`#FFFFFF`) for elevated cards and form inputs.

```yaml
colors:
  accent: "#7C1D32"
  on-accent: "#FFFFFF"
  accent-soft: "#F9DBDD"
  on-accent-soft: "#5D021D"
  ochre: "#875200"
  ochre-soft: "#FFEEDF"
  loom-blue: "#3B5BFF"
  loom-violet: "#7B4DF5"
  loom-magenta: "#C26BF0"
  light:
    primary: "#5D021D"
    on-primary: "#FFFFFF"
    primary-container: "#7C1D32"
    on-primary-container: "#FFECED"
    secondary: "#875200"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFEEDF"
    on-secondary-container: "#482900"
    background: "#FFF8F8"
    on-background: "#201A1C"
    surface: "#FFF8F8"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FDF0F4"
    surface-container: "#F7EBEE"
    surface-container-high: "#F1E5E8"
    on-surface: "#201A1C"
    on-surface-variant: "#564243"
    outline: "#897173"
    outline-variant: "#DCC0C2"
  dark:
    primary: "#FFB2BA"
    on-primary: "#640822"
    primary-container: "#7C1D32"
    on-primary-container: "#FFECED"
    secondary: "#FFB866"
    on-secondary: "#482900"
    secondary-container: "#8E5700"
    on-secondary-container: "#FFDAB4"
    background: "#171214"
    on-background: "#ECDFE3"
    surface: "#171214"
    surface-container-low: "#201A1C"
    surface-container: "#241E20"
    surface-container-high: "#2F282B"
    on-surface: "#ECDFE3"
    on-surface-variant: "#DCC0C2"
    outline: "#A48B8C"
    outline-variant: "#564243"
```

## Typography

Expressive **Syne** display and headline typography is paired with geometric **Montserrat** for body copy, labels, and form controls, and **Space Mono** for uppercase section eyebrows, metadata, and legal captions.

```yaml
typography:
  display-xl:
    fontFamily: "Syne"
    fontSize: 84px
    fontWeight: 700
    lineHeight: 88px
    letterSpacing: -2.4px
  display-xl-mobile:
    fontFamily: "Syne"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.8px
  display-lg:
    fontFamily: "Syne"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 70px
    letterSpacing: -1.8px
  display-lg-mobile:
    fontFamily: "Syne"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.8px
  headline-lg:
    fontFamily: "Syne"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 52px
    letterSpacing: -1.1px
  headline-lg-mobile:
    fontFamily: "Syne"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Syne"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.6px
  headline-sm:
    fontFamily: "Syne"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Montserrat"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  body-lg:
    fontFamily: "Montserrat"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Montserrat"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Montserrat"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Montserrat"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.6px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.4px
```

## Layout & Spacing

Content sits within a `max-w-7xl` centered container with a 12-column responsive grid on desktop and single-column flow on mobile. Spacing follows a strict 4px/8px base rhythm, separating internal component gutters (`gutter-*`) from generous section bands (`section-*`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  gutter-2xl: 48px
  section-sm: 64px
  section-md: 96px
  section-lg: 128px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through soft tonal layering (`light-surface` → `light-surface-container-low` → `light-surface-container-lowest`), crisp 1px `light-outline-variant` borders, and diffused rose-tinted ambient shadows on hover (`0 20px 40px -12px rgba(124, 29, 50, 0.08)`).

## Shapes

The **Softas** shape language uses generous, tactile radii: pill-shaped (`full`) buttons, chips, and single-line inputs, paired with soft `xl` (`24px`) or `lg` (`16px`) corners on multi-line cards, containers, and textareas—never `rounded-full` on multi-line cards.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is fluid and decelerated (`cubic-bezier(0.16, 1, 0.3, 1)`), with quick 200ms state transitions on interactive controls and 700ms entrance reveals. All animations respect `prefers-reduced-motion: reduce` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.25, 1, 0.5, 1)
  reveal:
    duration: 700ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  media-zoom:
    duration: 600ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, warm, and human—no agency jargon or filler.
- **Capitalisation:** Sentence case for headings, buttons, and labels; uppercase `Space Mono` for short section eyebrows.
- **Action labels:** Clear verb phrases (`Send message`, `Say hello`, `Copy email`, `Replay loader`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Loading** → `@components/loading.html` — `loading-linear`, `loading-linear-2`, `loading-circular`, `loading-circular-2`, `loading-meter`
