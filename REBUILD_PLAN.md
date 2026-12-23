# REBUILD PLAN

## Direction

Replace the dark, blue-accented developer template with a **light luxury editorial
experience** built around warm ivory, champagne glass, Playfair Display headlines and
Manrope interface text. Nothing from the old theme is reused except genuine content.

## Phases

### Phase 1 - Audit
- Inspect repo, stack, content, images, Git state. (see `PROJECT_AUDIT.md`)

### Phase 2 - Design system
- Define tokens (ivory, champagne, taupe, gold, ink), typography scale, glass surfaces,
  editorial spacing, motion rules in `DESIGN_SYSTEM.md` and `src/index.css`.

### Phase 3 - Hero
- Two-column desktop hero: portrait **left**, animated introduction **right**.
- Portrait placeholder with editorial frame, champagne border, parallax.
- Character reveal of the name, rotating roles, CTA pair, floating glass metadata.
- Mobile: portrait first, then introduction, no overflow.

### Phase 4 - Public portfolio
- Navigation (glass bar + animated mobile drawer), About, Organisation, Projects
  (editorial grid + detail page), Skills, Experience, Achievements, Beyond Code,
  Contact, Footer.
- All content comes from TanStack Query hooks backed by the Django API, with a local
  seed fallback so the site still renders if the API is offline during development.

### Phase 5 - Django backend
- Django 6 + DRF, apps `core`, `accounts`, `profile`, `projects`, `portfolio`, `contact`.
- Normalised models, singleton settings/profile/organisation, published-only public
  serializers, private `/api/v1/control/` endpoints, session auth + CSRF, throttling.
- SQLite locally; PostgreSQL via `DATABASE_URL` in deployment.
- Owner account through a management command (no public registration).

### Phase 6 - Owner dashboard
- Single private `/control` route in the same SPA, light-luxury shell.
- Login gate → overview, projects (+ editor), profile, organisation, skills, experience,
  achievements, interests, social links, sections, settings, enquiries.

### Phase 7 - Content management
- Full CRUD, image uploads, publish/feature toggles, ordering controls, URL editing,
  multi-image galleries for projects.

### Phase 8 - Connection
- Typed API client, CSRF-aware mutating requests, TanStack Query invalidation so public
  pages refresh after saves.

### Phase 9 - Animation
- Framer Motion for hero and interface transitions; GSAP + ScrollTrigger for scroll
  reveals and parallax; Lenis for smooth scrolling (all disabled under
  `prefers-reduced-motion`).

### Phase 10 - Responsiveness / performance
- Mobile-first checks at 320-1440px, no horizontal overflow, responsive dashboard.
- Lazy routes, lazy images, query caching, semantic HTML, metadata, robots/sitemap.

### Phase 11 - Test / deploy
- Django tests, frontend type-check + production build.
- README, ARCHITECTURE, DEPLOYMENT, `.env.example`, PowerShell instructions.

## Content policy

- Preserve: portfolio live/GitHub URLs, furniture project description, email, LinkedIn,
  GitHub, skills that were explicitly stated.
- Do not invent: photograph, organisation, internships, awards, testimonials, project
  URLs, achievements.
- Projects named by the owner but without details (Balaji Kirana Store, CertiChain) are
  seeded as **drafts** with no fabricated descriptions or links, ready to complete in the
  dashboard.
