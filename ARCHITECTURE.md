# ARCHITECTURE

## Overview

```
Vercel (SPA)  ──HTTPS──▶  Render (Django + DRF)  ──▶  PostgreSQL
                                  │
                                  ├──▶ Cloudinary (media, when configured)
                                  └──▶ SMTP (contact notifications)
```

Single owner, single dashboard, no public accounts.

## Repository

```
portfolio/
├─ src/                     React + TypeScript SPA (Vite, Tailwind)
│  ├─ components/{layout,ui,sections,dashboard}/
│  ├─ pages/                Home, ProjectDetail, Control, NotFound
│  ├─ lib/                  api client, query hooks, types, motion, seo
│  ├─ content/              local seed fallback (from the old site.js)
│  └─ assets/
├─ backend/
│  ├─ config/               settings, urls, wsgi, asgi
│  ├─ apps/
│  │  ├─ core/              SiteSettings, SiteSection, SocialLink, Interest, storage
│  │  ├─ accounts/          owner auth endpoints, IsOwner permission
│  │  ├─ profile/           SiteProfile, Organization
│  │  ├─ projects/          Project, ProjectImage
│  │  ├─ portfolio/         SkillCategory, Skill, Experience, Achievement
│  │  └─ contact/           ContactMessage, throttled public endpoint
│  ├─ templates/
│  ├─ media/
│  ├─ requirements.txt
│  └─ manage.py
├─ public/                  robots.txt, sitemap.xml, favicon
└─ docs: README, ARCHITECTURE, DEPLOYMENT, DESIGN_SYSTEM, PROJECT_AUDIT, REBUILD_PLAN, IMPLEMENTATION_PROGRESS
```

## Data model

| Model | App | Key fields |
| --- | --- | --- |
| `SiteProfile` (singleton) | profile | name, positioning, roles JSON, intro, about text, philosophy, photo, resume |
| `Organization` (singleton) | profile | name, logo, description, role, website, socials, activities, images |
| `Project` | projects | name, slug, short/detailed description, category, tech JSON, cover, live/github/extra links, featured, published, order, completed_on |
| `ProjectImage` | projects | project FK, image, caption, order |
| `SkillCategory` / `Skill` | portfolio | category name/order; skill name/order |
| `Experience` | portfolio | position, organisation, description, dates, current, link, order |
| `Achievement` | portfolio | title, description, date, category, image, reference URL, order |
| `Interest` | core | title, description, image, order |
| `SocialLink` | core | platform, label, url, order, visible |
| `SiteSection` | core | key, eyebrow, title, description, visible, order |
| `SiteSettings` (singleton) | core | site title, SEO, OG image, contact email, location, canonical URL |
| `ContactMessage` | contact | name, email, subject, message, read flag, timestamps |

All content models carry `created_at` / `updated_at`, ordering metadata and slug uniqueness.
Singletons enforce `pk = 1` in `save()`.

## API (`/api/v1/`)

Public (read-only, published content only):
`profile/`, `organization/`, `projects/`, `projects/{slug}/`, `skills/`,
`experience/`, `achievements/`, `interests/`, `sections/`, `settings/`,
`contact/` (POST, throttled), `health/`.

Auth (session + CSRF):
`auth/csrf/`, `auth/login/`, `auth/logout/`, `auth/me/`.

Private (`/control/`, requires authenticated owner):
`control/overview/`, `control/projects/`, `control/project-images/`,
`control/skill-categories/`, `control/skills/`, `control/experience/`,
`control/achievements/`, `control/interests/`, `control/social-links/`,
`control/sections/`, `control/messages/`, `control/profile/` (singleton),
`control/organization/` (singleton), `control/settings/` (singleton).

## Security

- Django session auth, CSRF cookie + `X-CSRFToken`, `credentials: include`.
- `IsOwner` = authenticated + staff; registration routes do not exist.
- Owner created via `python manage.py createsuperuser` or `create_owner`.
- Rate limiting: DRF throttles on login and contact (per IP), honeypot + minimum
  submission time on contact.
- Upload validation: image extensions/content types, size caps, safe names.
- CORS/CSRF trusted origins from environment; cookies `SameSite=None; Secure` in
  cross-site production, `Lax` locally.
- Secrets only through environment variables.

## Frontend

- React 18 + TypeScript, Vite, Tailwind, React Router, TanStack Query, Framer Motion,
  GSAP/ScrollTrigger, Lenis.
- Routes: `/` (editorial home), `/work/:slug`, `/control` (private dashboard),
  `*` 404. Control and detail pages are lazy-loaded.
- Data layer: typed fetch client with seed fallback; queries for public content,
  mutations with invalidation for the dashboard.
- SEO: per-route document metadata, Open Graph, static `robots.txt` and `sitemap.xml`.
- Motion: Framer Motion for component entrances, GSAP ScrollTrigger for scroll work,
  Lenis smooth scroll; all guarded by `prefers-reduced-motion`.

## Environments

- Local: Vite dev server (`:5173`) proxying `/api` to Django (`:8000`), SQLite.
- Production: Vercel SPA + Render Django + Supabase PostgreSQL + Cloudinary.
