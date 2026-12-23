# PROJECT AUDIT

Date: 2026-12-21
Repository: `D:\dell\Documents\portfolio`
Remote: `https://github.com/Sameergupta2304/portfolio.git`
Branch: `main`

## 1. Existing stack

| Layer | Found | Notes |
| --- | --- | --- |
| Frontend | React 18.3, Vite 5.4, Tailwind CSS 3.4, PostCSS, Autoprefixer | JavaScript/JSX only |
| Animation | Framer Motion 11 | `Reveal` + hover lifts |
| Fonts | `@fontsource/inter` | 400/500/600/700 |
| Backend | **None** | No Django, no API, no database |
| Dashboard | **None** | No authentication or CMS |
| Deployment | Vercel-style static output (`dist/`) | No `vercel.json`, no backend config |
| Tests | **None** | No test runner configured |
| TypeScript | **Not installed** | Requirement asks for TypeScript |

## 2. Existing files

```
index.html
package.json / package-lock.json
vite.config.js / tailwind.config.js / postcss.config.js
.gitignore
src/main.jsx
src/index.css
src/App.jsx
src/content/site.js
src/components/layout/Header.jsx
src/components/sections/{Hero,About,Projects,Skills,Contact}Section.jsx
src/components/ui/{Button,Container,Footer,ProjectCard,Reveal,SectionHeading}.jsx
```

## 3. Existing content (preserved)

From `src/content/site.js`:

- Name: Sameer Gupta
- Role line: Frontend Developer | Engineering Student
- Value statement: builds clean, responsive, performance-focused web interfaces.
- About: engineering student focused on frontend development; React, Tailwind, JavaScript; maintainable code, problem-solving.
- Projects:
  - **Portfolio Website** - React + Tailwind CSS.
    Live: `https://portfolio-psi-gray-nha4jb078g.vercel.app/`
    GitHub: `https://github.com/Sameergupta2304/portfolio.git`
  - **Furniture E-commerce Platform** - React, Tailwind CSS, Node.js, MongoDB. No URLs exist (do not invent them).
- Skills: Frontend (HTML, CSS, JavaScript, React, Tailwind CSS), Backend (Python (Basic)), Tools (Git, GitHub, VS Code).
- Contact: `sameerguptaa00@gmail.com`,
  LinkedIn `https://www.linkedin.com/in/sameer-gupta-0a3567333/`,
  GitHub `https://github.com/Sameergupta2304`.

## 4. Images / professional photograph

**None found.** `*.jpg, *.jpeg, *.png, *.webp, *.svg, *.avif, *.gif` search across the repo
(excluding `node_modules`, `dist`) returned zero files. The hero currently has no photograph.

Decision: build an elegant, clearly-labelled portrait placeholder and document exactly where to
upload the real photograph (dashboard → Profile → Professional photograph, or
`backend/media/profile/`). No synthetic identity portrait is generated.

## 5. Git state

```
 M src/components/ui/ProjectCard.jsx
 M src/content/site.js
```
Two uncommitted modifications exist (project links + contact details). They are **preserved**
in the rebuild: the real project URLs and contact/social links are carried over into seed data.
Recent history: `1a5fd4c Added gitignore`, `d386a35 Initial portfolio commit`.

Note: Git reports "dubious ownership" on this machine; commands must use
`git -c safe.directory="D:/dell/Documents/portfolio" ...` or add the global safe.directory config.

## 6. Reusable functionality

- `Reveal` (Framer Motion + reduced-motion awareness) → rebuilt as a richer reveal system.
- `Container` / section spacing conventions → replaced by a new design system.
- `ProjectCard` link logic → replaced by an editorial project system with hidden missing links.
- Content structure in `site.js` → migrated into Django seed data.

## 7. Gaps versus the brief

- No backend, database, authentication, dashboard, CMS or API.
- No light luxury design language (current theme is dark with a blue accent).
- No hero photograph, no project imagery, no project detail page.
- No TypeScript, router, query layer, GSAP, Lenis or SEO infrastructure.
- No tests or deployment documentation.

## 8. Risks / constraints

- Python 3.14 requires Django 6.x (installed: Django 6.0.11, DRF 3.18.3).
- No PostgreSQL server is available locally → SQLite for local development, PostgreSQL in
  deployment through `DATABASE_URL`.
- No professional photograph or project images are available → placeholders plus upload flow.
- Organisation, experience, achievements and "beyond code" information was **not** provided →
  seeded as unpublished/empty drafts, never invented.
