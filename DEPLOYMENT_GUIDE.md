# DEPLOYMENT GUIDE

Production target: **Vercel** (React SPA) + **Render** (Django/DRF) +
**Supabase PostgreSQL** + **Cloudinary** (media).

This guide is preparation only. Nothing described here has been deployed, and no
cloud resources or production data have been created.

All local commands are shown for Windows PowerShell, using the repository venv at
`.venv`.

---

## 1. Create the Supabase project

1. Sign in at <https://supabase.com> and create a new project.
2. Choose an organisation, a project name (for example `portfolio-prod`), a
   strong database password and the region closest to the Render service
   (ideally the same region).
3. Store the database password in a password manager. It is shown only during
   creation and can be reset later from the dashboard.
4. Wait until the project is fully provisioned.
5. Open **Project Settings → Database** (or the **Connect** button) to find:
   - the direct connection string,
   - the **Session pooler** connection string (port `5432`),
   - the **Transaction pooler** connection string (port `6543`).

### Direct connection vs pooler

- **Direct connection** (`db.<project-ref>.supabase.co:5432`) is the cleanest for
  a persistent Django server, but newer Supabase projects are IPv6-first.
  Render's outbound network may not have IPv6, so this can time out.
- **Session Pooler** (`aws-0-<region>.pooler.supabase.com:5432`, user
  `postgres.<project-ref>`) is IPv4-compatible and keeps session semantics
  (prepared statements, advisory locks, session state). **Use this for Render.**
- **Transaction Pooler** (port `6543`) is intended for short-lived/serverless
  connections. It does not preserve session state and can break Django
  migrations and server-side cursors. Do not use it for this service.

If the direct connection works from the Render shell (IPv4 add-on or IPv6-capable
network), it is also acceptable. The Session Pooler is the safe default.

---

## 2. Configure the database connection

The backend reads `DATABASE_URL` with `dj-database-url`:

- unset → local SQLite at `backend/db.sqlite3`,
- set → the given PostgreSQL URL.

Supabase requires TLS. The settings add `sslmode=require` for PostgreSQL unless
`DB_SSLMODE` or the URL says otherwise.

Example variable (placeholder values only):

```text
DATABASE_URL=postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres?sslmode=require
DB_SSLMODE=require
DB_CONN_MAX_AGE=600
```

Notes:

- URL-encode special characters in the password (`@`, `#`, `?`, `/`, `:`).
- Never put this URL in the frontend, in Vercel, or in Git.
- Keep local development on SQLite by leaving `DATABASE_URL` unset.
- `conn_health_checks` is enabled, so stale pooled connections are recycled.

---

## 3. Configure the Render backend service

1. Push the repository to GitHub (the deployment source).
2. In Render: **New → Web Service**, connect the repository.
3. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `bash build.sh`
   - **Start Command:** `gunicorn config.wsgi:application`
   - **Health Check Path:** `/api/v1/health/`
   - **Python version:** `3.14.5` (or the version pinned in `render.yaml`)
4. `render.yaml` can create the service as a Blueprint, but it now expects
   `DATABASE_URL` to be supplied manually because the database is Supabase, not
   Render PostgreSQL.
5. `build.sh` installs requirements, runs `collectstatic` and applies
   migrations. Static files are served by WhiteNoise from the Gunicorn process.

The correct start command for this project is `gunicorn config.wsgi:application`
(the actual WSGI module is `config.wsgi`). Do not use placeholder module names.

---

## 4. Required Render environment variables

| Variable | Value |
| --- | --- |
| `DJANGO_SECRET_KEY` | Long random secret, unique to production |
| `DJANGO_DEBUG` | `False` |
| `DJANGO_ALLOWED_HOSTS` | `<service>.onrender.com` |
| `FRONTEND_URL` | `https://<project>.vercel.app` |
| `DATABASE_URL` | Supabase **Session Pooler** URL |
| `DB_SSLMODE` | `require` |
| `DB_CONN_MAX_AGE` | `600` (tune to the Supabase pool size) |
| `CORS_ALLOWED_ORIGINS` | `https://<project>.vercel.app` |
| `CSRF_TRUSTED_ORIGINS` | `https://<project>.vercel.app` |
| `COOKIE_SAMESITE` | `None` |
| `COOKIE_SECURE` | `True` |
| `CLOUDINARY_URL` | `cloudinary://<key>:<secret>@<cloud>` |
| `CONTACT_NOTIFICATION_EMAIL` | Recipient for contact notifications |
| `DEFAULT_FROM_EMAIL` | Verified sender address |
| `EMAIL_BACKEND` | SMTP backend in production |
| `EMAIL_HOST` / `EMAIL_PORT` | SMTP provider |
| `EMAIL_HOST_USER` / `EMAIL_HOST_PASSWORD` | SMTP credentials |
| `EMAIL_USE_TLS` | `True` |
| `MAX_UPLOAD_SIZE_MB` | `8` |
| `LOG_LEVEL` | `INFO` |

`RENDER_EXTERNAL_HOSTNAME` is provided by Render automatically and is appended to
`ALLOWED_HOSTS`; do not set it manually.

`COOKIE_SAMESITE=None` requires HTTPS and `COOKIE_SECURE=True`. The SPA and API are
on different sites, so `Lax` would drop the session cookie on API requests.

---

## 5. Configure the Vercel frontend

1. In Vercel: **Add New → Project**, import the same repository.
2. Settings:
   - **Framework Preset:** Vite
   - **Root Directory:** repository root (`.`)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
3. `vercel.json` already rewrites every SPA route to `index.html` (so refreshing
   `/work/<slug>` or `/control/...` works) and marks `/control` as `noindex`.
4. Add the environment variable from section 6, then deploy.
5. Copy the resulting free `*.vercel.app` domain and put it into the Render
   variables `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`,
   then redeploy the backend.

No custom domain is required.

---

## 6. Required Vercel environment variables

| Variable | Value |
| --- | --- |
| `VITE_API_BASE_URL` | `https://<service>.onrender.com/api/v1` |

That is the only application variable. Vite bakes it into the build, so redeploy
the frontend after changing it. Do not add database, Django, Cloudinary or SMTP
secrets to Vercel.

For local development, leave `VITE_API_BASE_URL` unset so the Vite proxy sends
`/api` to `http://localhost:8000`.

---

## 7. Configure Cloudinary

1. Create a Cloudinary account and open the dashboard.
2. Copy the API environment variable:
   `CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>`.
3. Set it **only** on the Render backend. Local development can leave it unset and
   keep using `backend/media/`.
4. Uploads then use `CloudinaryMediaStorage`:
   - images → Cloudinary `image` assets,
   - non-images such as the resume PDF → Cloudinary `raw` assets.
5. The frontend only receives the resulting public URLs; it never receives the
   Cloudinary secret.

Render's disk is ephemeral, so without Cloudinary every uploaded image is lost on
the next deploy.

---

## 8. SQLite backup and data migration

> Do this only with explicit approval. It has **not** been executed.

### 8.1 Back up SQLite

Stop the local server, then make a timestamped copy:

```powershell
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
Copy-Item backend\db.sqlite3 "backend\db.sqlite3.backup-$stamp"
```

For a consistent backup while the app may still be running, use SQLite's backup
API instead:

```powershell
& ".\.venv\Scripts\python.exe" -c "import sqlite3; s=sqlite3.connect('backend/db.sqlite3'); d=sqlite3.connect('backend/db.sqlite3.hotbackup'); s.backup(d); d.close(); s.close()"
```

Keep the backup outside the repository (or leave it gitignored) and never delete
`backend/db.sqlite3`.

### 8.2 Verify migration status

```powershell
Set-Location backend
& "..\.venv\Scripts\python.exe" manage.py showmigrations --plan
& "..\.venv\Scripts\python.exe" manage.py makemigrations --check --dry-run
```

All SQLite migrations must be applied before exporting data.

### 8.3 Create the PostgreSQL schema

Point the shell at Supabase (Session Pooler), not at SQLite:

```powershell
$env:DATABASE_URL = "postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres?sslmode=require"
& "..\.venv\Scripts\python.exe" manage.py migrate --plan
& "..\.venv\Scripts\python.exe" manage.py migrate
```

Do **not** use `--fake`, `flush`, `sqlflush` or any destructive command. The
target database must be empty (apart from Supabase's own system schemas).

### 8.4 Export SQLite content

```powershell
& "..\.venv\Scripts\python.exe" manage.py dumpdata `
  --natural-foreign --natural-primary `
  --exclude contenttypes `
  --exclude auth.Permission `
  --exclude admin.logentry `
  --exclude sessions.session `
  --indent 2 `
  -o ..\backend-sqlite-data.json
```

Then switch back to SQLite (`Remove-Item Env:DATABASE_URL`) if needed.

Why these exclusions:

- `contenttypes` and `auth.Permission` are recreated automatically by
  `post_migrate` on the target. Importing stale primary keys would conflict.
- `admin.logentry` references content types and old object ids; it is not needed.
- `sessions.session` is deliberately dropped: users simply sign in again.

Before exporting, check the auth join tables. If
`auth_user_user_permissions` or `auth_group_permissions` is non-empty, either
re-grant those permissions after import or extend the procedure with a reviewed
permission import. In the current SQLite database both are empty.

### 8.5 Import into Supabase

With `DATABASE_URL` still pointing at Supabase:

```powershell
& "..\.venv\Scripts\python.exe" manage.py loaddata ..\backend-sqlite-data.json
```

Run this **once**. Loading twice creates duplicates.

### 8.6 Verify counts and relationships

Run the same read-only count script against both databases. Expected SQLite
baseline (2026-12-23):

```text
auth_user 2, django_content_type 20,
core_sitesection 9, core_sitesettings 1, core_sociallink 2,
portfolio_skill 15, portfolio_skillcategory 4,
profile_organization 1, profile_siteprofile 1,
projects_project 7, projects_projectimage 5
```

Target checks:

```powershell
& "..\.venv\Scripts\python.exe" manage.py shell -c "from apps.projects.models import Project, ProjectImage; from apps.profile.models import SiteProfile, Organization; print({'projects': Project.objects.count(), 'images': ProjectImage.objects.count(), 'profile': SiteProfile.objects.count(), 'org': Organization.objects.count(), 'orphan_images': ProjectImage.objects.exclude(project_id__in=Project.objects.values('id')).count(), 'org_projects': Organization.load().projects.count()})"
```

Also verify:

- every `ProjectImage.project_id` exists,
- the published/draft flags match SQLite,
- image/resume file names in the database match files you migrate to
  Cloudinary,
- the owner can sign in at `/control` and `/admin/` with the existing password.

`django_content_type` and `auth_permission` counts on the target may differ
slightly from SQLite because they are generated from the installed apps; that is
expected.

### 8.7 Migrate media files

Do not delete `backend/media`. Upload each file to Cloudinary while preserving
the path stored in the database as the public id:

- images: public id = relative path without the extension
  (`projects/covers/x.webp` → `projects/covers/x`),
- non-images: public id = relative path with the extension
  (`profile/resume/cv.pdf` → `profile/resume/cv.pdf`, resource type `raw`).

Sketch (run manually, with the Cloudinary URL in the environment):

```python
from pathlib import Path
import cloudinary, cloudinary.uploader

cloudinary.config(url="cloudinary://KEY:SECRET@CLOUD", secure=True)
root = Path("backend/media")
image_ext = {"jpg","jpeg","png","webp","avif","gif","svg"}
for path in root.rglob("*"):
    if not path.is_file():
        continue
    rel = path.relative_to(root).as_posix()
    ext = path.suffix.lower().lstrip(".")
    is_image = ext in image_ext
    public_id = rel.rsplit(".", 1)[0] if is_image else rel
    cloudinary.uploader.upload(
        str(path),
        public_id=public_id,
        resource_type="image" if is_image else "raw",
        overwrite=False,
    )
```

Afterwards, open the public site and the dashboard and confirm every image and
the resume resolve. New uploads made after this point go to `portfolio/...` in
Cloudinary automatically.

---

## 9. Deployment sequence

1. Back up SQLite and verify migrations (section 8).
2. Create the Supabase project and store the password.
3. Run the PostgreSQL schema migration and the one-time data import (section 8),
   or deploy Render first and run them from its shell.
4. Migrate existing media to Cloudinary (section 8.7).
5. Configure the Render service and all environment variables (sections 3-4).
6. Deploy the backend and confirm `https://<service>.onrender.com/api/v1/health/`
   returns `{"status": "ok"}`.
7. Confirm the owner can sign in at `/control` and `/admin/`, and that the
   dashboard lists the migrated projects.
8. Configure Vercel with `VITE_API_BASE_URL` and deploy (sections 5-6).
9. Copy the final Vercel URL into Render's `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`
   and `CSRF_TRUSTED_ORIGINS`; redeploy the backend.
10. Update `public/sitemap.xml`, `public/robots.txt` and `/control/settings` →
    canonical URL with the final Vercel domain, then redeploy the frontend.
11. Smoke test: home, project detail, contact form, `/control` login, image
    upload, and a hard refresh on `/work/<slug>`.

---

## 10. Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| Connection timeout to Supabase | You are using the IPv6 direct host. Switch to the Session Pooler URL. |
| `server closed the connection unexpectedly` | Missing TLS. Keep `sslmode=require`. |
| `prepared statement "..." already exists` | You are on the Transaction Pooler (6543). Use the Session Pooler (5432). |
| `DisallowedHost` | Add the exact `onrender.com` host to `DJANGO_ALLOWED_HOSTS`. |
| Health check returns 301 | `SECURE_SSL_REDIRECT`; the health path is exempt, but confirm the path is exactly `/api/v1/health/`. |
| Login succeeds but the dashboard logs out | Use `COOKIE_SAMESITE=None`, `COOKIE_SECURE=True`, HTTPS, and an exact CORS origin with credentials. |
| `CSRF Failed: Origin checking failed` | Add the exact frontend origin (`https://`, no trailing slash) to `CSRF_TRUSTED_ORIGINS`. |
| CORS error in the browser | Add the exact origin to `CORS_ALLOWED_ORIGINS`; credentials do not work with `*`. |
| Admin CSS missing | Run `collectstatic` during the build; WhiteNoise must be enabled. |
| Uploaded images disappear after redeploy | `CLOUDINARY_URL` is missing or invalid on Render. |
| Resume/PDF upload fails | Confirm the storage fix is deployed; PDFs are stored as Cloudinary `raw`. |
| Contact email not delivered | Configure SMTP variables; messages are still saved in the dashboard. |
| Duplicate records after import | `loaddata` was run twice. Restore the target from a Supabase backup with approval rather than deleting rows blindly. |
| Dashboard shows stale images after media migration | The database file name and the Cloudinary public id must match exactly. |
