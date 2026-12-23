# IMPLEMENTATION PROGRESS

Updated per phase. Status: `done`, `in progress`, `pending`.

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Repository audit (`PROJECT_AUDIT.md`) | done |
| 2 | Light luxury design system | done |
| 3 | Hero section (photo left / intro right) | done |
| 4 | Public portfolio sections | done |
| 5 | Django backend + API | done |
| 6 | Owner dashboard | done |
| 7 | Project/content management | done |
| 8 | Frontend <-> backend connection | done |
| 9 | Advanced animation | done |
| 10 | Responsiveness + performance | done |
| 11 | Tests + deployment documentation | done |

## Verification

- Backend: `python manage.py test` -> **26 tests passing** (public/private
  permissions, published-only visibility, organisation project privacy, slug
  generation, contact validation, honeypot, throttling, session login, CSRF
  enforcement, owner CRUD, image upload, overview counts).
- Frontend: `tsc --noEmit` clean; `npm run build` succeeds (route-split chunks:
  HomePage, ProjectDetailPage, ControlPage, motion, vendor).
- Browser smoke tests (Edge/Playwright):
  - Hero portrait is left of the introduction at 1440px.
  - No horizontal overflow at 320, 375, 390, 430, 768, 1024, 1440px.
  - Mobile menu opens and closes with Escape.
  - Project detail page renders from the API.
  - Owner login, dashboard overview, project list and editor render.
  - Contact form submits and shows the success state.
  - Dashboard create -> save -> delete project flow passes.
  - Dashboard has no horizontal overflow at 390px.
- API served through the Vite proxy during development.

## Bug fixes

### Blank ivory page (2026-12-21)

- **Root cause:** an empty stale `src/components/sections/ProjectsSection.jsx`
  shadowed `ProjectsSection.tsx` (Vite resolves `.jsx` before `.tsx`). The import
  `does not provide an export named 'ProjectsSection'` threw at runtime and, with
  no error boundary, React unmounted the whole tree - leaving only the ivory body.
- **Fix:** removed the stale file; `resolve.extensions` now prefers
  `.tsx`/`.ts` over `.jsx`/`.js`; added a top-level and a layout-level
  `ErrorBoundary`; added a static, self-contained fallback inside `#root` in
  `index.html` so a total JS failure still shows the name, tagline and links.
- **Verified:** dev + production bundles at 360/390/430/768/1440px, API-down
  rendering, deep links, and a simulated lazy-chunk failure (boundary shown,
  navigation preserved).

## Navigation & responsive repair (2026-12-21)

- **Root causes (navigation):** `scroll-behavior: smooth` on `html` competed with
  Lenis; programmatic `scrollIntoView` ran before lazy routes / async sections
  existed; the header offset was a hardcoded `scroll-mt-24`; the initial hash
  handler ran once before fonts/images settled; cross-route links relied on a
  260 ms timer. Direct `/#contact` loads landed ~1670px off target.
- **Root causes (mobile):** the long contact email created a 344px min-content
  grid column that clipped at 320-375px; dashboard overview panels lacked
  `min-width: 0` (document overflow at 320px); the menu drawer did not stop
  Lenis while locking the body; the menu button was 40px; no active nav state.
- **Navigation fixes:** one scroll module (`src/lib/scroll.ts`) - Lenis-aware
  scrolling, live header-height offset written to `--header-offset` and used by
  `scroll-padding-top`; hash + router-state targets wait for the section, then
  re-align after `document.fonts.ready`/`load`; route changes without a target
  reset to top; active-section tracking; menu closes, restores Lenis and then
  scrolls; footer links use the same SPA navigation.
- **Mobile fixes:** `min-w-0` on grid columns and `.admin-panel`, breakable email
  at the `@`, wider touch targets, mobile ambient/parallax animations disabled,
  section padding reduced to 80px on small screens, footer row wraps.
- **Verified:** dev + production at 320/360/375/390/430/768/1024/1280/1440px,
  dashboard routes at 320/390, cross-route and footer navigation, direct hash
  loads, mobile menu, no horizontal overflow, no new console errors.

## Hero portrait & mobile composition (2026-12-21)

- **Problem:** the glass availability card sat over the face in the hero
  portrait, the bottom glass caption covered the photograph, and the mobile hero
  was dominated by an oversized portrait.
- **Portrait:** the overlay caption and floating card were removed from the
  image. The caption is now an editorial line below the frame. Responsive widths
  (320px phone / 400px tablet / 510px desktop), 4:5 ratio, `object-position:
  center 18%` so the head is preserved, unchanged 4:5 crop on square uploads,
  and the existing clip-path reveal, parallax and hover scale are preserved.
- **Metadata:** availability and education now live in a champagne glass strip
  inside the introduction column - no overlap with the photograph at any width.
- **Mobile hero:** reduced top padding and vertical gaps, controlled portrait
  size so the full name, role and introduction are visible in the first
  viewport, full "SAMEER GUPTA" at 320px, stacked full-width CTAs, wrap-safe
  socials. Order: nav, portrait, label, name, role, intro, CTAs, socials.
- **Audit:** every public section at 320/360/375/390/430/768/1024/1440px,
  project detail at 390px, dashboard overview + editor at 390px, production
  build at 390/1440px. No horizontal overflow, no clipped text (except
  intentional sr-only elements), no content left hidden after scrolling, no
  overlay intersecting the portrait, and mobile menu open/close/scroll-lock all
  verified.
- **Touch targets:** hero socials and footer links raised to 44px on phones;
  menu button is 44px.

## Overflow hardening & hero spacing (2026-12-21)

- **Measured root causes:** `body { min-width: 320px }` forced a 320px-wide
  layout in any narrower context (split view, zoom, small devices, reduced
  layout viewport), while `overflow-x: hidden` concealed the result.
  The hero name used a `rem`-based clamp inside an `overflow-hidden` mask, so a
  larger root font size could clip letters. The desktop hero also started 160px
  from the top, leaving ~68px of dead space under the navbar.
- **Fixes:** removed the body `min-width` and the `overflow-x` hiding entirely;
  the hero name now uses a viewport-based `clamp(44px, 12vw, 106px)`; hero grid
  columns and form inputs are `min-w-0`; the portrait offset frame is smaller on
  phones; the introductory label tightens its tracking on mobile; hero top
  padding is 96px phone / 112px tablet / 128px desktop (was 160px).
  Removed the unsupported `fetchPriority` prop that React 18 warned about.
- **Verified without any overflow masking:** document and body `scrollWidth`
  equal the viewport at 280, 300, 320, 360, 375, 390, 430, 768, 1024, 1280 and
  1440px (with and without mobile emulation). Portrait and metadata boxes are
  fully inside the viewport at every width. Production build re-checked at
  390/430/768/1440px with zero console errors.

## Dedicated mobile experience (2026-12-21)

- **Strategy:** a separate mobile presentation is selected below the md
  breakpoint (`useIsMobile`, max-width 767px). Desktop composition is preserved
  in `components/desktop/DesktopHome.tsx`; mobile lives in `components/mobile/`.
  Both consume the same TanStack Query hooks and Django API - no duplicated data,
  records or business logic.
- **New mobile components:** `MobileHome`, `MobileNavigation`, `MobileHero`,
  `MobileAbout`, `MobileOrganization`, `MobileProjects`, `MobileSkills`,
  `MobileExperience`, `MobileAchievements`, `MobileInterests`, `MobileContact`,
  `MobileFooter`, `MobilePrimitives` (container, reveal, section shell), plus
  `components/desktop/DesktopNavigation.tsx` and `DesktopHome.tsx`.
- **Mobile navigation:** right-side ivory drawer with staggered serif links,
  active-section state, 44px controls, focus moved to the close button, Escape
  and backdrop close, Lenis stop/start plus body scroll lock, and automatic close
  before section scrolling.
- **Mobile hero:** full-width 4:5 portrait with editorial frame and metadata line,
  then label, unmasked name reveal, role rotator, introduction, stacked CTAs and
  social links. No floating cards, no parallax.
- **Mobile sections:** distinct vertical compositions - editorial About with
  metadata rows and a pull quote, stacked Organisation, numbered project
  stories with large imagery, technology pills and live/GitHub links, pill-based
  Skills, vertical Experience timeline, stacked Achievements and Interests, and
  a closing Contact with the shared form.
- **Shared contact form:** extracted to `components/shared/ContactForm.tsx`,
  used by both presentations (one implementation of validation/submission).
- **Project detail:** mobile swipe gallery with scroll-snap; desktop keeps the
  two-column grid.
- **Backend:** project list serializer now exposes `live_url` and `github_url`
  so mobile project entries can link out without extra requests.
- **Verified in a real browser:** 320/360/375/390/430px mobile (no overflow, no
  clipped text, portrait and metadata inside the viewport), breakpoint switch at
  767/768px, drawer open/close/scroll-lock/positioning, mobile contact
  submission, project detail 320/390, dashboard 390, desktop navigation offsets
  and footer at 1024/1440, and the production build at 390/430/768/1440.

## Mobile About editorial redesign (2026-12-21)

- **Component:** `MobileAbout` rebuilt around five content groups - About
  introduction (label, serif heading, italic supporting line), My Approach,
  Education, Current Focus and a philosophy quotation.
- **Typography:** 16px / 1.75 lead paragraph, 15px / 1.8 body paragraphs,
  9px uppercase metadata labels, constrained reading widths (19-34ch), and
  16-24px paragraph rhythm inside a 20px page gutter.
- **Content:** the CMS `about_text` was reorganised into four short paragraphs
  (dashboard-managed, also updated in `seed_portfolio`), preserving the factual
  meaning. Education and focus are presented as editorial metadata divided by
  hairlines rather than form fields; the philosophy quote uses a champagne panel.
- **Animation:** light staggered `MobileReveal` fades per paragraph, metadata and
  quote; all content still renders with reduced motion.
- **Desktop:** the desktop About component is unchanged and verified at 768px
  and 1440px.
- **Verified in a browser at 320/360/375/390/430/768px:** no horizontal
  overflow, quote inside the viewport, measured body sizes and line heights,
  and screenshots reviewed at every width.

## Mobile About composition - final (2026-12-21)

- **Diagnosis:** the rendered mobile component was still a single flow of four
  long CMS paragraphs plus separated metadata, so the hierarchy read as one
  dense block regardless of font size.
- **New composition:** `ABOUT ME / 01` label, serif heading, italic subtitle,
  two editorial blocks ("A little about me" - two short paragraphs; "What
  drives me" - one paragraph), two compact information cards (Education,
  Current focus) and a champagne philosophy card. Only the information and
  quote blocks are cards; the narrative stays typographic.
- **Spacing:** tighter internal rhythm (12-28px between groups, 10px paragraph
  gaps), 15px / 1.7 body, no min-height padding.
- **Content:** subtitle, three-paragraph about text and philosophy updated in
  the CMS and `seed_portfolio`; no invented experience.
- **Navbar clearance verified through the real navigation path:** at 320-430px
  the About section starts at 80px, the label at 138px, the nav ends at 64px.
- **Verified at 320/360/375/390/430/768px:** no horizontal overflow, quote card
  inside the viewport, two info cards present, screenshots reviewed.

## Notes and deliberate gaps

- The professional photograph and project images did not exist in the repo.
  The hero uses an elegant monogram plate until a portrait is uploaded at
  `/control/profile`. The OG share image (`public/og-cover.png`) was generated
  locally with `scripts/generate_og.py`.
- Balaji Kirana Store and CertiChain are seeded as drafts - no descriptions,
  stacks or URLs were invented.
- Organisation, experience, achievements and interests are empty until real
  information is added; the public site hides those sections.
- `public/sitemap.xml`, `public/robots.txt` and the canonical URL use the current
  known deployment address; update them (and `/control/settings`) after the final
  domain is known.
- PostgreSQL and Cloudinary are configured through environment variables;
  local development uses SQLite and the filesystem.
