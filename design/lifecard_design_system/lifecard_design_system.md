---
name: "LifeCard Clinical Trust"
description: "A calm, high-contrast medical ID design system in light and dark modes, built for rapid emergency legibility and zero-friction trust."
---

## Overview

LifeCard is an emergency medical ID designed for two distinct moments: calm, unhurried setup by everyday users and split-second scanning by first responders under stress. The visual language is clinical yet approachable—combining crisp cards on a soft neutral canvas in light mode, or deep navy-slate surfaces in dark mode, with generous breathing room. Emergency red (`#D32F2F`) is reserved strictly as the single high-urgency accent for critical medical alerts, responder headers, and destructive actions, while green is used exclusively to confirm active encryption and verified success states.

## Colors

The palette supports both light and dark modes. Light mode anchors deep navy text (`#0F1E36`) over white (`#FFFFFF`) and soft clinical gray (`#F4F6F8`) surfaces; dark mode uses deep navy-slate surfaces (`#0B1C30`–`#1B2B3F`) with high-contrast pale blue-white text (`#D3E4FE`) to avoid halation. Every foreground/background pair clears WCAG AA (4.5:1 minimum).

- **Primary:** Deep navy in light mode (`#0F1E36`) and soft ice-blue in dark mode (`#B8C7E6`) for primary actions, headings, and key navigation.
- **Emergency Red:** `#D32F2F` in light mode and a calmer matte crimson (`#9E2F2F`) in dark mode to avoid harsh saturation against deep navy-slate surfaces. Used for the Responder View header, critical allergy highlights, emergency call buttons, and destructive actions like revoking a QR code.
- **Success Green:** Used exclusively for active encryption status chips and saved/verified confirmations.

```yaml
colors:
  emergency-red: "#D32F2F"
  on-emergency-red: "#FFFFFF"
  emergency-red-container: "#FFEBEE"
  on-emergency-red-container: "#8E0000"
  success: "#1B7A43"
  on-success: "#FFFFFF"
  success-container: "#E8F5E9"
  on-success-container: "#0B3D1F"
  light:
    primary: "#0F1E36"
    on-primary: "#FFFFFF"
    primary-container: "#E8EEF7"
    on-primary-container: "#0F1E36"
    secondary: "#3B4B64"
    on-secondary: "#FFFFFF"
    secondary-container: "#EEF2F6"
    on-secondary-container: "#1E293B"
    background: "#F4F6F8"
    on-background: "#0F1E36"
    surface: "#F4F6F8"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8FAFC"
    surface-container: "#EEF2F6"
    surface-container-high: "#E2E8F0"
    on-surface: "#0F1E36"
    on-surface-variant: "#475569"
    outline: "#64748B"
    outline-variant: "#CBD5E1"
    error: "#D32F2F"
    on-error: "#FFFFFF"
    error-container: "#FFEBEE"
    on-error-container: "#8E0000"
  dark:
    primary: "#B8C7E6"
    on-primary: "#223149"
    primary-container: "#1B2B3F"
    on-primary-container: "#D3E4FE"
    secondary: "#C2C6D4"
    on-secondary: "#2B303B"
    secondary-container: "#1B2B3F"
    on-secondary-container: "#D3E4FE"
    background: "#0B1C30"
    on-background: "#D3E4FE"
    surface: "#0B1C30"
    surface-container-lowest: "#102034"
    surface-container-low: "#15263B"
    surface-container: "#1B2B3F"
    surface-container-high: "#26364A"
    on-surface: "#EAF1FF"
    on-surface-variant: "#C5C6CE"
    outline: "#8F9098"
    outline-variant: "#38485D"
    emergency-red: "#9E2F2F"
    on-emergency-red: "#FFFFFF"
    emergency-red-container: "#5C1D22"
    on-emergency-red-container: "#FFDAD6"
    emergency-red-hover: "#7D2222"
    error: "#FFB3AC"
    on-error: "#680008"
    error-container: "#5C1D22"
    on-error-container: "#FFDAD6"
    success: "#80D998"
    on-success: "#00391A"
    success-container: "#005228"
    on-success-container: "#9BF6B2"
```

## Typography

LifeCard uses **Inter** across all display, headline, body, and label roles for its tall x-height, open apertures, and unambiguous numerals at any distance. **JetBrains Mono** is reserved for scan timestamps, PIN digits, and encrypted key identifiers. Large display and headline levels include `-mobile` variants capped at `32px` or smaller for 390px viewports, while the Responder View relies on high-weight, oversized type for instant glanceability.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile screens target a `390px` viewport with `16px` horizontal page padding and generous `16px–24px` vertical gaps between cards. Desktop screens (Landing Page and My LifeCard Dashboard) center content within a `1120px` max-width container using a 12-column grid with `24px` gutters. Every spacing step follows a strict `4px` / `8px` rhythm so cards, form rows, and action bars align cleanly.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 16px
```

## Elevation & Depth

LifeCard uses **subtle tonal separation and crisp `1px` hairline borders** (`light-outline-variant`) rather than heavy drop shadows. Elevated white cards (`light-surface-container-lowest`) sit cleanly on the soft gray canvas (`light-background`), with only the QR card and primary modals using a soft, diffused ambient shadow.

## Shapes

Generous, friendly rounded corners soften the clinical precision of the layout. Cards use `16px` (`lg`) or `24px` (`xl` for the hero QR card), buttons and inputs use `12px` (`md`), and status chips and blood-type pills use `full` (`9999px`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is restrained, deterministic, and honors `prefers-reduced-motion`. Interactive controls respond within `120ms` using color and opacity transitions only; no decorative loops or bouncing animations appear anywhere, especially on the Responder View.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Calm, trustworthy, clinical, and plain-spoken. Avoid marketing hype or technical jargon.
- **Capitalisation:** Sentence case for all headings, buttons, and labels (except the all-caps `EMERGENCY MEDICAL INFO` responder header).
- **Button Labels:** Action-oriented verb phrases (`Create my LifeCard`, `Continue with passkey`, `Revoke and regenerate code`, `Call contact`).
- **Numbers & Dates:** Use `tabular-nums` for dates, times, and phone numbers. Format dates clearly (e.g., `Dec 25, 2026 · 14:32`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
