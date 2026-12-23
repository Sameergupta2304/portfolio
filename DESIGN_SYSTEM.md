# DESIGN SYSTEM - LIGHT LUXURY

## 1. Principle

An editorial architecture-studio aesthetic: warm paper, generous negative space, large
serif headlines, fine uppercase labels, restrained champagne accents and glass that looks
like polished museum vitrine rather than a dashboard card. The dark theme is retired.

## 2. Colour tokens

| Token | Value | Use |
| --- | --- | --- |
| `ivory` | `#F7F5EF` | page canvas |
| `white` | `#FFFFFF` | raised surfaces, dashboard panels |
| `sand` | `#F0EDE5` | alternating sections |
| `champagne` | `#E9E4D9` | tints, chips, dividers |
| `taupe` | `#C4B69C` | secondary accents |
| `gold` | `#9C896A` | eyebrows, fine accents, focus |
| `ink` | `#292820` | primary text |
| `muted` | `#777368` | body secondary text |
| `line` | `#E5E0D5` | borders |
| glass | `rgba(255,255,255,0.58)` | selective glass surfaces |

No large black surfaces, no neon, no dark glassmorphism.

## 3. Typography

- Display / editorial: **Playfair Display** (400, 500, 600 + italic).
- Interface / body: **Manrope** (300-700).
- Name and section headlines: oversized serif, tight leading (`0.95-1.05`), balanced.
- Labels: 10-12px uppercase Manrope, tracking `0.24em`, gold or muted.
- Body copy: 15-18px, line-height 1.7-1.8, max width ~62ch.
- No text below 12px except decorative numerals.

## 4. Layout

- Container: 1280px max, 20px mobile gutters, 32-48px desktop.
- Section rhythm: 96-160px vertical.
- Asymmetric 12-column editorial grids; deliberate offset blocks.
- Hairline rules and numbered section indices (`01 - About`).

## 5. Glass

`.glass` = `rgba(255,255,255,.58)` + `backdrop-blur(18px)` + hairline `rgba(255,255,255,.7)`
border + soft warm shadow + inset champagne highlight. Used only for nav, hero metadata,
floating project chips and dashboard headers. Never as a default card background.

## 6. Texture & background

- Layered radial champagne washes.
- Fine SVG noise at 3-4% opacity.
- Thin concentric ring / line decorations, never loud.
- Section transitions through ivory/sand alternation.

## 7. Components

- **Buttons**: pill, ink-filled primary with champagne hover sheen; ghost secondary with
  hairline border; magnetic hover on desktop.
- **Chips**: uppercase 10px, hairline border, champagne background on hover.
- **Project cards**: image-led, no ecommerce card chrome, index numerals, serif titles,
  metadata row, hover image scale + link reveal.
- **Navigation**: floating glass hairline bar, small monogram, generous spacing, mobile
  full-screen ivory drawer with serif links.
- **Dashboard**: ivory canvas, white panels, serif page titles, small uppercase field
  labels, hairline inputs, gold focus rings.

## 8. Motion

- Easing: `cubic-bezier(.22,1,.36,1)` for entrances, `ease-out` for hover.
- Durations: 400-900ms entrances, 200-300ms hovers, 60-90ms stagger.
- Hero: portrait clip reveal, character-by-character name, role crossfade, fade-up copy.
- Scroll: GSAP/ScrollTrigger reveals, subtle parallax on imagery.
- Hover: 2-6px lifts, 1.03-1.05 image scale, magnetic buttons.
- Respect `prefers-reduced-motion`: everything renders instantly and Lenis is disabled.

## 9. Accessibility

- Ink on ivory contrast > 12:1; muted text `#777368` on ivory ~ 4.6:1 for body sizes.
- Visible gold focus ring, minimum 44px touch targets, labelled forms, alt text,
  semantic landmarks, no motion-only information.
