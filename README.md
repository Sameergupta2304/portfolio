# Sameer Gupta - Light Luxury Portfolio & CMS

A personal portfolio and private content dashboard for **Sameer Gupta** -
developer, builder, creative thinker.

The public site is an editorial, light-mode experience built with React and Django.
Everything on it (projects, profile, skills, sections, links, settings) is managed
from a single owner dashboard at `/control`.

## Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query,
  Framer Motion, GSAP + ScrollTrigger, Lenis.
- **Backend:** Python, Django 6, Django REST Framework, PostgreSQL (SQLite locally).
- **Auth:** Django session authentication + CSRF, one owner account, no public signup.
- **Media:** local filesystem in development, Cloudinary when configured.
- **Deploy:** Vercel (frontend), Render (backend), Supabase PostgreSQL and
  Cloudinary media.

## Features

- Light luxury design system: warm ivory, champagne glass, Playfair Display +
  Manrope, editorial spacing.
- Hero with the portrait on the **left** and animated introduction on the **right**,
  rotating roles, character reveal and CTAs.
- About, Organisation, Projects (with detail pages), Skills, Experience,
  Achievements, Beyond Code and Contact sections - all dynamic and individually
  hideable.
- Project showcase with cover images, galleries, live/GitHub/extra links, featured
  and published states, ordering.
- Private dashboard: overview statistics, full project editor with image uploads,
  profile, organisation, skills, experience, achievements, interests, social links,
  section copy/visibility, site settings and contact enquiries.
- Contact form with backend validation, honeypot spam protection, rate limiting and
  optional email notifications.
- Accessible motion: respects `prefers-reduced-motion`, no horizontal overflow from
  320px up.

## Repository layout

```
src/                 React + TypeScript app (public site + /control dashboard)
backend/             Django project and apps (core, accounts, profile,
                     projects, portfolio, contact)
public/              favicon, robots.txt, sitemap.xml, OG image
scripts/             asset generation helpers
*.md                 audit, plan, design system, architecture, deployment, progress
```

## Local development (Windows PowerShell)

### 1. Frontend

```powershell
npm install
npm run dev
```

Runs on http://localhost:5173 and proxies `/api` to Django on port 8000.

### 2. Backend

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt

Set-Location backend
python manage.py migrate
python manage.py seed_portfolio
python manage.py createsuperuser   # or: python manage.py create_owner --email you@example.com --password "..."
python manage.py runserver
```

API: http://localhost:8000/api/v1/ - Admin: http://localhost:8000/admin/

### 3. Dashboard

Open http://localhost:5173/control and sign in with the owner account.
There is no registration screen by design.

## Management commands

```powershell
python manage.py seed_portfolio   # idempotent, preserves dashboard edits
python manage.py seed_projects    # upsert the five verified projects (add --update to refresh)
python manage.py create_owner --email you@example.com --password "long-password"
```

## Where things live

- **Professional photograph:** upload at `/control/profile` (Profile -> Portrait).
  Until a real photograph is uploaded, the hero shows an elegant monogram plate.
- **Project images:** `/control/projects/:id` (cover + gallery).
- **Contact email / SEO:** `/control/settings`.
- **Section visibility and copy:** `/control/sections`.

## Content integrity

Only verified content from the previous portfolio was imported. Balaji Kirana Store
and CertiChain exist as **drafts** because no descriptions or URLs were provided.
Organisation, experience, achievements and interests are empty until the owner adds
real information - the site hides those sections rather than inventing content.

## Quality checks

```powershell
# Backend (from backend/)
..\.venv\Scripts\python.exe manage.py test

# Frontend
npm run typecheck
npm run build
```

## Environment

Copy `.env.example` to `.env` and fill in values. Never commit secrets.

## Documentation

- [PROJECT_AUDIT.md](PROJECT_AUDIT.md) - what existed before the rebuild
- [REBUILD_PLAN.md](REBUILD_PLAN.md) - phased plan
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) - light luxury visual language
- [ARCHITECTURE.md](ARCHITECTURE.md) - models, API and frontend structure
- [PRODUCTION_AUDIT.md](PRODUCTION_AUDIT.md) - production readiness findings
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - Supabase + Render + Vercel + Cloudinary
- [DEPLOYMENT.md](DEPLOYMENT.md) - earlier generic deployment notes
- [IMPLEMENTATION_PROGRESS.md](IMPLEMENTATION_PROGRESS.md) - phase log
