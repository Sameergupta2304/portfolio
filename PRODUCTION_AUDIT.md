# PRODUCTION AUDIT

Audit of the actual repository on 2026-12-23. No assumptions about directory or
module names were made; every item below was verified in the working tree.

## 1. Project structure

| Item | Actual value |
| --- | --- |
| Repository root | `D:\dell\Documents\portfolio` |
| Frontend root | Repository root (`package.json`, `index.html`, `vite.config.ts`, `src/`) |
| Backend root | `backend/` |
| `manage.py` | `backend/manage.py` |
| Django settings module | `config.settings` (`backend/config/settings.py`) |
| WSGI module | `config.wsgi:application` (`backend/config/wsgi.py`) |
| ASGI module | `config.asgi:application` (`backend/config/asgi.py`) |
| URL configuration | `config.urls` → `/admin/` and `/api/v1/` (`config/api_urls.py`) |
| Python environment | `.venv` at repository root (Windows venv) |

The backend is a Django project named `config` with six local apps under
`backend/apps`: `accounts`, `contact`, `core`, `portfolio`, `profile`, `projects`.

## 2. Runtime and dependencies

Installed in the local venv (verified with `pip list`):

| Package | Installed |
| --- | --- |
| Django | 6.0.11 |
| djangorestframework | 3.18.3 |
| django-cors-headers | 4.9.0 |
| dj-database-url | 3.2.0 |
| psycopg / psycopg-binary | 3.3.10 |
| python-dotenv | 1.2.4 |
| Pillow | 13.0.0 |
| cloudinary | 1.48.0 |
| whitenoise | 6.12.0 |
| gunicorn | 27.0.1 |

`backend/requirements.txt` already contains Django, DRF, CORS headers,
`dj-database-url`, `psycopg[binary]`, `python-dotenv`, Pillow, cloudinary,
WhiteNoise and gunicorn. `render.yaml` declares `PYTHON_VERSION=3.14.5`.

Frontend dependencies are in `package.json` (React 18, TypeScript, Vite 5,
Tailwind, React Router 7, TanStack Query, Framer Motion, GSAP, Lenis).

## 3. Database configuration

`backend/config/settings.py` uses:

```python
DATABASES = {
    "default": dj_database_url.config(
        default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}",
        conn_max_age=int(os.environ.get("DB_CONN_MAX_AGE", "600")),
        conn_health_checks=True,
    )
}
```

- Local development: SQLite at `backend/db.sqlite3`.
- Production: any `DATABASE_URL`, parsed by `dj-database-url`.
- PostgreSQL connections now default to `sslmode=require` (`DB_SSLMODE` can override).
- No credentials are hardcoded and `DATABASE_URL` is never exposed to the frontend.

The SQLite file is present and gitignored (`backend/db.sqlite3` in `.gitignore`).

### Existing SQLite data (read-only inspection)

25 tables, all migrations applied. Row counts:

```
auth_user 2, auth_permission 80, django_admin_log 7, django_content_type 20,
django_migrations 24, django_session 16,
core_sitesection 9, core_sitesettings 1, core_sociallink 2,
portfolio_skill 15, portfolio_skillcategory 4,
profile_organization 1, profile_siteprofile 1,
projects_project 7, projects_projectimage 5
```

Empty tables include `contact_contactmessage`, `core_interest`,
`portfolio_achievement`, `portfolio_experience`, `profile_organization_projects`,
`profile_organizationimage`, and the auth group/permission join tables.

## 4. Models and migrations

Local migrations:

| App | Migrations |
| --- | --- |
| accounts | 0 (uses Django's built-in auth user) |
| contact | 0001_initial |
| core | 0001_initial |
| portfolio | 0001_initial |
| profile | 0001_initial, 0002_organization_projects |
| projects | 0001_initial |

`python manage.py showmigrations --plan` reports all 24 migrations applied to
SQLite. `python manage.py makemigrations --check --dry-run` reports
`No changes detected`, so models and migrations are consistent.

## 5. API surface (`/api/v1/`)

Public (read-only unless noted):

- `health/`, `profile/`, `organization/`, `settings/`, `sections/`,
  `social-links/`, `interests/`, `skills/`, `experience/`, `achievements/`
- `projects/`, `projects/<slug>/` (published only)
- `contact/` (POST, throttled, honeypot)

Auth (session + CSRF): `auth/csrf/`, `auth/login/`, `auth/logout/`, `auth/me/`.

Owner-only control endpoints: `control/overview/`, `control/profile/`,
`control/organization/`, `control/settings/`, and the registered viewsets for
projects, project images, organization images, skill categories, skills,
experience, achievements, interests, social links, sections and messages.

## 6. Frontend API configuration

`src/lib/api.ts`:

```ts
const BASE = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/$/, '');
```

- `VITE_API_BASE_URL` is declared in `src/vite-env.d.ts`.
- No hardcoded `localhost`, `127.0.0.1`, `:8000` or `:5173` URL exists in `src/`.
- Local development uses the Vite proxy in `vite.config.ts` (`/api` and `/media`
  → `http://localhost:8000`).
- Requests use `credentials: 'include'` and send `X-CSRFToken` for mutations.
- `vercel.json` already rewrites SPA routes to `index.html` and marks `/control`
  as `noindex`.

## 7. Authentication and owner dashboard

- Session authentication with CSRF (`SessionAuthentication` is the only DRF
  authentication class).
- `apps.accounts.permissions.IsOwner` requires an authenticated, active, staff
  user. Every control endpoint inspected uses `IsOwner` (the overview view also
  requires `IsAuthenticated`).
- Login is throttled (`login`, 10/hour); contact is throttled (5/hour).
- `/control` in the SPA checks `auth/me/` through `useOwner()` and shows the login
  panel when unauthenticated. There is no registration endpoint.
- Django admin is mounted at `/admin/` and protected by Django's staff check.
- SQLite contains two auth users; the owner account is a staff user.

## 8. Static files and media

- `STATIC_URL=/static/`, `STATIC_ROOT=backend/staticfiles/`, WhiteNoise in the
  middleware, compressed manifest storage when `DEBUG=False`.
- `MEDIA_URL=/media/`, `MEDIA_ROOT=backend/media/`, served by Django only when
  `DEBUG=True`.
- `backend/media` currently contains 22 files (4.94 MB): PNG, WebP, GIF and one
  PDF resume.
- When `CLOUDINARY_URL` is set, `apps.core.storage.CloudinaryMediaStorage` is used.
  It now handles image uploads as Cloudinary images and non-image files (resume
  PDF) as raw assets; without the variable the local filesystem is used.

## 9. Environment variables used by the code

Frontend: `VITE_API_BASE_URL`.

Backend: `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`,
`RENDER_EXTERNAL_HOSTNAME` (read automatically when Render provides it),
`FRONTEND_URL`, `DATABASE_URL`, `DB_SSLMODE`, `DB_CONN_MAX_AGE`,
`CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, `COOKIE_SAMESITE`, `COOKIE_SECURE`,
`CLOUDINARY_URL`, `MAX_UPLOAD_SIZE_MB`, `LOG_LEVEL`, `EMAIL_BACKEND`, `EMAIL_HOST`,
`EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_USE_TLS`,
`DEFAULT_FROM_EMAIL`, `CONTACT_NOTIFICATION_EMAIL`, `OWNER_EMAIL`, `OWNER_PASSWORD`
(owner commands only).

`.env.example` lists these names with empty or local-development values; it
contains no real secrets. `.env` is gitignored.

## 10. Build and run scripts

Frontend (`package.json`): `dev`, `build` (`tsc --noEmit && vite build`),
`preview`, `typecheck`.

Backend: `backend/build.sh` (pip install, `collectstatic`, `migrate`),
`backend/Procfile` (`web: gunicorn config.wsgi:application`) and `render.yaml`
(rootDir `backend`, build `bash build.sh`, start
`gunicorn config.wsgi:application`, health check `/api/v1/health/`).

## 11. Baseline validation results

| Check | Result |
| --- | --- |
| `python manage.py check` | No issues |
| `python manage.py makemigrations --check --dry-run` | No changes detected |
| `python manage.py test` | 28 tests, OK (27 pre-existing + 1 resume-validation test) |
| `python manage.py check --deploy` (production env vars) | No issues |
| `npm run typecheck` | Passed |
| `npm run build` | Passed |

## 12. Findings, risks and notes

1. **Supabase was not yet wired into the Render blueprint.** `render.yaml`
   previously created a Render PostgreSQL database. It has been updated to take
   `DATABASE_URL` from the environment (Supabase Session Pooler) instead.
2. **Direct vs pooled connections.** Supabase direct connections are IPv6-first
   for newer projects; Render's outbound networking may not support IPv6. The
   Session Pooler is IPv4 and preserves session semantics needed by Django.
   Transaction Pooler is not recommended for this persistent service.
3. **Cross-site cookies.** The Vercel SPA and Render API are different sites, so
   the session/CSRF cookies need `SameSite=None` and `Secure`. Production now
   defaults to that when `DEBUG=False`; local development still defaults to `Lax`.
4. **Media persistence.** Render's filesystem is ephemeral. Existing media must be
   uploaded to Cloudinary and the stored file names kept consistent with the
   database values (procedure in `DEPLOYMENT_GUIDE.md`).
5. **Repository links.** Public project serializers already exclude `github_url`
   and repository URLs inside `extra_links` (covered by a regression test). The
   configured GitHub social link has `visible = 0` in SQLite, so it is not in
   public output either. No GitHub repository was modified.
6. **Upload validation.** Project/organization/achievement images use the model
   validator. `og_image`, interest images and the resume PDF are now validated in
   their serializers (size/type) without a schema change.
7. **Resume on Cloudinary.** The storage previously forced every upload to
   `resource_type=image`; it now stores non-image files as raw assets.
8. **SEO files.** `public/robots.txt` and `public/sitemap.xml` currently reference
   an existing Vercel subdomain. They must be refreshed once the final free Vercel
   domain is known.
9. **`backend/db.sqlite3` is gitignored.** It exists locally only, so the backup
   step in the migration procedure is mandatory.
10. **`build.sh` runs migrations during the Render build.** This is safe for a
    single instance, but should be watched if the service is ever scaled.
