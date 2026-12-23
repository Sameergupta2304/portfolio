# DEPLOYMENT

Target setup: **Vercel** (React SPA) + **Render** (Django API) + **PostgreSQL** +
**Cloudinary** (media). All commands are shown for Windows PowerShell.

---

## 1. Prepare the backend for production

```powershell
Set-Location backend
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Required environment variables (Render dashboard):

| Variable | Example | Notes |
| --- | --- | --- |
| `DJANGO_SECRET_KEY` | long random string | never commit |
| `DJANGO_DEBUG` | `False` | enables SSL/HSTS |
| `DJANGO_ALLOWED_HOSTS` | `portfolio-api.onrender.com` | comma separated |
| `DATABASE_URL` | `postgres://...` | Render PostgreSQL internal URL |
| `FRONTEND_URL` | `https://your-site.vercel.app` | used for defaults |
| `CORS_ALLOWED_ORIGINS` | `https://your-site.vercel.app` | exact origin |
| `CSRF_TRUSTED_ORIGINS` | `https://your-site.vercel.app` | exact origin |
| `COOKIE_SAMESITE` | `None` | cross-site cookies |
| `COOKIE_SECURE` | `True` | required with SameSite=None |
| `CONTACT_NOTIFICATION_EMAIL` | your email | contact notifications |
| `DEFAULT_FROM_EMAIL` | `Portfolio <no-reply@...>` | verified sender |
| `EMAIL_HOST` / `EMAIL_PORT` / `EMAIL_HOST_USER` / `EMAIL_HOST_PASSWORD` | SMTP provider | e.g. Gmail app password, Resend, Mailgun |
| `EMAIL_USE_TLS` | `True` | |
| `CLOUDINARY_URL` | `cloudinary://key:secret@cloud` | optional but recommended |

Render service settings:

- Root directory: `backend`
- Build command: `./build.sh` (installs, collects static, migrates)
- Start command: `gunicorn config.wsgi:application`
- Python version: `3.14.x`

A `render.yaml` blueprint is included; edit names/regions before using it.

### Create the owner after the first deploy

Run once in the Render shell:

```bash
python manage.py create_owner --email you@example.com --password "a-long-password"
```

There is deliberately no registration endpoint.

### Media

Without Cloudinary, uploads live on the Render disk and disappear on redeploy.
Set `CLOUDINARY_URL` to store images in Cloudinary.

---

## 2. Prepare the frontend for Vercel

Environment variable in Vercel (Production + Preview):

```
VITE_API_BASE_URL=https://portfolio-api.onrender.com/api/v1
```

Vercel settings:

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: repository root

`vercel.json` already rewrites SPA routes to `index.html` and marks `/control`
as `noindex`.

After deploying, update:

- `public/sitemap.xml` and `public/robots.txt` with the real domain.
- `/control/settings` -> Canonical URL.
- `CORS_ALLOWED_ORIGINS` / `CSRF_TRUSTED_ORIGINS` on Render with the real domain.

---

## 3. Local production-like check

```powershell
# Backend
Set-Location backend
..\.venv\Scripts\python.exe manage.py migrate
..\.venv\Scripts\python.exe manage.py collectstatic --noinput
..\.venv\Scripts\python.exe manage.py runserver

# Frontend (new terminal)
npm run build
npm run preview
```

---

## 4. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `CSRF Failed: Origin checking failed` | Add the exact frontend origin to `CSRF_TRUSTED_ORIGINS` (scheme included, no trailing slash). |
| Login succeeds but session is lost | Set `COOKIE_SAMESITE=None`, `COOKIE_SECURE=True`, and use HTTPS on both sites. |
| CORS error in console | Add the frontend origin to `CORS_ALLOWED_ORIGINS`; credentials require an exact origin, not `*`. |
| Images 404 after deploy | Configure `CLOUDINARY_URL`; the Render disk is ephemeral. |
| Static files missing (admin CSS) | Run `collectstatic` in the build; WhiteNoise is configured. |
| Contact email not delivered | Set SMTP variables and `CONTACT_NOTIFICATION_EMAIL`; messages are still saved in the dashboard. |
| Dashboard 401 after redeploy | Sessions are stored in the database - confirm `migrate` ran. |

---

## 5. Security checklist

- [ ] `DJANGO_DEBUG=False`
- [ ] unique `DJANGO_SECRET_KEY`
- [ ] HTTPS everywhere, `COOKIE_SECURE=True`
- [ ] no secrets in Git (`.env` is ignored)
- [ ] owner password is long and unique
- [ ] `/control` is not indexed (robots + `X-Robots-Tag` + meta noindex)
- [ ] database backups enabled on Render
