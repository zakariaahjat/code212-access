# CODE 212 ACCESS

A multilingual access-request portal for the **Code 212 Centre** and the **Digital Library** at Université Cadi Ayyad. The repository contains the production vanilla frontend and a 1:1 React/Vite parity build.

> **Demo only.** Google sign-in, email delivery, antivirus checks, signatures, decisions, and authorizations are simulated. No real account, message, signature, or official authorization is created. Requests, files, and preferences stay in the browser unless a PDF is explicitly sent to the PDF endpoint.

## What is included

- Public portal, service pages, demo sign-in, six-step request wizard, request tracking, notifications, profiles, and administration.
- Full request lifecycle with student, agent, director, Secrétaire général, Vice-président, and admin roles.
- EN / FR / AR interface with professional translations and RTL document layout.
- QR-verifiable authorization pages and downloadable PDF authorizations.
- Chromium/Puppeteer PDF rendering with an embedded Noto Naskh Arabic font and a jsPDF fallback.
- Product upgrades layered over the existing workflow: demo scenarios, progress ring/checklist/countdown, SLA panel, notification filters, verification actions/timeline, upload-quality checks, audit CSV export, dark mode, privacy/consent, data export, PII masking, guided tour, and accessibility improvements.
- Local browser persistence, including IndexedDB storage for uploaded files.
- Playwright smoke coverage, translation parity checks, a GitHub Actions QA workflow, and a Vercel serverless PDF function.

## Quick start

Requirements: Node.js 20 or newer, npm, and (for local Chromium PDF generation) Google Chrome or Microsoft Edge.

```sh
npm install
npm run dev
```

Open <http://127.0.0.1:4173>. The dev server is a small Node static server, so it works on Windows, macOS, and CI.

### React parity app

The React app lives in `apps/react` and mirrors the vanilla screens and feature layer. It uses a hash router as well.

```sh
cd apps/react
npm install
npm run dev
```

Build the React app from the repository root with:

```sh
npm run react:build
```

The root Vercel deployment intentionally excludes `apps/react`; the vanilla app remains the deployed production target.

## Demo accounts

Sign-in is simulated. Open `#/login` and choose an account, or call `A.login('<id>')` from the browser console.

| ID | Name | Role | Main scope |
| --- | --- | --- | --- |
| `s1` | Yassine Alaoui | Student | Create and track requests, download authorizations |
| `a1` | Imane Tazi | Agent Code 212 | Review requests, request complements, assign cases |
| `a2` | Khalid Berrada | Agent Code 212 | Second agent account |
| `d1` | Pr. Rachid Amrani | Director Code 212 | Code 212 visa and authorization actions |
| `g1` | Secrétaire général UCA | SG | SG validation and authorization actions |
| `v1` | Vice-président UCA | VP | VP validation and authorization actions |
| `x1` | Super-admin UCA | Admin | Oversight, settings, audit export, reset |

No password is required. The public verification token for the seeded authorization is `kkvnsrn3u54tdusaw8gnrbnj` (`AUT-2026-0001`).

## Request workflow

The normal path is:

```text
DRAFT -> SUB -> REV -> V212 -> SG -> VP -> ISS
                    |         |
                    +-> CMP --+         (student resubmits, then REV)
                    +-> REJ             (terminal rejection)
```

| Status | Meaning | Typical actor |
| --- | --- | --- |
| `DRAFT` | Saved wizard draft | Student |
| `SUB` | Submitted for triage | Agent |
| `REV` | Under instruction / review | Agent |
| `CMP` | Additional information requested | Student, then agent |
| `V212` | Code 212 visa | Director |
| `SG` | SG validation | Secrétaire général |
| `VP` | VP validation (when enabled in settings) | Vice-président |
| `ISS` | Authorization issued | Director / SG / VP |
| `REJ` | Request rejected | Authorized validator |

Authorization states are `active`, `expired`, `suspended`, `revoked`, and `replaced`. Directors, the SG, and the VP can extend, renew, suspend, reactivate, or revoke authorizations.

## Routes

The vanilla app uses hash routing. Public routes:

| Route | Purpose |
| --- | --- |
| `#/` | Landing page |
| `#/service/code212` | Physical access to the Code 212 Centre |
| `#/service/library` | Digital Library access |
| `#/service/both` | Combined access |
| `#/login` | Demo account picker |
| `#/verify` | Token entry / public verification |
| `#/verify/:token` | Verification result, actions, and timeline |

Signed-in routes:

| Route | Purpose |
| --- | --- |
| `#/app/dash` | Role-aware dashboard |
| `#/app/new` | Six-step request wizard (student) |
| `#/app/requests` | Request list |
| `#/app/request/:id` | Request detail and decision panel |
| `#/app/auths` | Authorization list |
| `#/app/auth/:id` | Authorization detail, QR, PDF, lifecycle |
| `#/app/notifs` | Notification centre |
| `#/app/profile` | Profile |
| `#/app/settings` | Settings and audit (admin) |
| `#/app/done/:id` | Submission confirmation |

Unknown app paths render the built-in 404 view, and role-restricted paths render the access-denied view.

## Demo scenarios

The dashboard scenario switcher loads representative states into the local demo database without changing the normal workflow. It uses request `ACC-2026-90001` and authorization `AUT-2026-9001`.

| Scenario | Result |
| --- | --- |
| Draft | Request stays in `DRAFT` |
| Submitted | Request is `SUB` |
| Under review | Request is `REV` |
| Needs info | Request is `CMP`, with a visible complement note |
| Rejected | Request is `REJ`, with a visible decision note |
| Issued | Request is `ISS`, with an active authorization |
| Expired | Authorization is `expired` |
| Suspended | Authorization is `suspended` |

The scenario switcher is a preview tool only. Use the normal decision panels to exercise the real role-based transitions.

## PDF authorizations

Production and `npm run dev` PDFs are rendered by Chromium through `puppeteer-core`:

- On Vercel, `@sparticuz/chromium` provides the serverless Chromium binary.
- Locally, the server looks for installed Chrome/Edge, or uses `CHROME_PATH` when set.
- The template is A4 HTML/CSS with embedded logos, a QR image, and Noto Naskh Arabic. Arabic payloads render with `dir="rtl"`, Arabic dates, and Chromium-native text shaping.
- If the Chromium endpoint is unavailable, the browser falls back to the local jsPDF renderer. Set `localStorage.setItem('c212pdf', 'jspdf')` to force the fallback. Remove the key or set it to `chromium` to restore the preferred path.

### `POST /api/pdf`

The endpoint is stateless. It accepts a JSON authorization payload, requires at least `id`, and returns an `application/pdf` attachment.

```json
{
  "id": "AUT-2026-0001",
  "rid": "ACC-2026-00001",
  "ver": 1,
  "token": "kkvnsrn3u54tdusaw8gnrbnj",
  "beneficiary": "Yassine Alaoui",
  "university": "Université Mohammed V",
  "service": "Code 212 + Bibliothèque",
  "from": "2026-10-31",
  "to": "2027-01-29",
  "issued": "2026-10-30",
  "lang": "fr",
  "verification": "https://code212-access.vercel.app/#/verify/kkvnsrn3u54tdusaw8gnrbnj",
  "qr": "data:image/png;base64,...",
  "strings": {}
}
```

`lang` accepts `en`, `fr`, or `ar`. `qr` is optional; without it the template leaves a blank QR area. The response includes:

- `Content-Type: application/pdf`
- `Content-Disposition: attachment; filename="AUT-2026-0001-fr.pdf"`
- `X-PDF-Engine: chromium-puppeteer`
- `X-PDF-Duration-Ms`
- `Cache-Control: no-store`

Errors are JSON. Missing `id` returns `400`, non-POST methods return `405`, and rendering failures return `500`. CORS is open for demo use.

`npm run dev` hosts this endpoint locally through the same Chromium renderer as production, so Arabic PDFs keep their Noto Naskh shaping. A plain static server such as `python -m http.server 4173` does not host `/api/pdf`; in that case the UI falls back to the browser jsPDF renderer. That fallback mirrors the RTL layout and rasterizes Arabic text, but use `npm run dev` for the exact Chromium typography.

## Local data and privacy

| Key | Storage | Purpose |
| --- | --- | --- |
| `c212x3` | localStorage | Demo database (requests, authorizations, notifications, audit, settings) |
| `c212u` | localStorage | Current demo account ID |
| `c212d` | localStorage | Saved request-wizard draft |
| `c212f` | localStorage | Draft file metadata |
| `c212lang` | localStorage | Selected language (`en`, `fr`, `ar`) |
| `c212theme` | localStorage | `dark` theme preference |
| `c212mask` | localStorage | PII masking preference |
| `c212consent` | localStorage | Demo-storage consent choice |
| `c212tour` | localStorage | Tour dismissal timestamp |
| `c212pdf` | localStorage | Optional PDF engine override (`chromium` or `jspdf`) |
| `c212files` / `files` | IndexedDB | Uploaded file blobs |

- Reset the demo from **Settings & audit** as the admin account; this clears the database, drafts, and IndexedDB files.
- Privacy mode masks personal data in the interface. It is a display aid, not a security boundary.
- Public verification uses the browser's local demo dataset. The seeded token works across devices, but authorizations generated only in one browser are not stored on a server and cannot be verified from another browser.
- Uploaded files are never sent to the PDF endpoint. The PDF request contains only the authorization fields needed to render the document.

## Project layout

```text
index.html                 vanilla entry point and cache-busters
css/app.css                brand, layout, RTL, dark theme, print styles
css/tailwind.css           compiled Tailwind
js/app.js                  seed data, routes, workflow, views, jsPDF fallback
js/features.js             non-invasive product-upgrade layer
js/i18n.js                 EN/FR/AR dictionaries and RTL document handling
js/logos.js                embedded brand assets
server/pdf.mjs             Chromium template, launcher, PDF builder
api/pdf.mjs                Vercel serverless PDF endpoint
assets/fonts/              Noto Naskh Arabic regular and bold
apps/react/                React/Vite parity app
scripts/serve.mjs          local static/QA server
scripts/test-pdf.mjs       local EN/FR/AR Chromium PDF test
scripts/check-i18n.mjs     EN/FR/AR key-parity checker
tests/smoke.spec.js        Playwright smoke suite
.github/workflows/qa.yml   GitHub Actions QA workflow
vercel.json                function duration and cache headers
```

`js/app.js` is the source of truth for the vanilla product. `js/features.js` adds the upgrade layer without changing existing routes, storage keys, or workflow. The React app mirrors both.

## QA

```sh
npm run check          # syntax checks for vanilla JS
npm run i18n:check     # EN/FR/AR dictionary and React parity
npm run react:build    # React/Vite production build
npx playwright test    # 9 Playwright smoke tests
npm run pdf:test       # Chromium PDF generation for EN, FR, and AR
```

Windows PowerShell note: if script execution policy blocks `npx`, run the Playwright CLI directly:

```sh
node node_modules\@playwright\test\cli.js test --reporter=list
```

`npm run qa` runs the syntax check, translation check, and Playwright suite. The PDF test requires a local Chrome/Edge installation; set `CHROME_PATH` if the browser is in a non-standard location. The test writes generated PDFs to the operating system's temporary directory.

The GitHub Actions workflow runs dependency installs, syntax and translation checks, the React build, and the Playwright suite.

## Deployment

The repository root is the Vercel project. It serves the static site and `api/pdf.mjs` as a Node serverless function. `server/pdf.mjs` uses `@sparticuz/chromium` when `VERCEL` is set.

```sh
vercel --prod
```

On Windows PowerShell, use `vercel.cmd` if `vercel.ps1` is blocked by execution policy. The production site is <https://code212-access.vercel.app>.

Deployment notes:

- Keep `@sparticuz/chromium` and `puppeteer-core` in root `dependencies`; they are required by the PDF function.
- `vercel.json` allows up to 60 seconds for the PDF function and sets long-lived caching for `assets/`, plus short-lived caching for `js/` and `css/`.
- `.vercelignore` excludes the React app, tests, generated PDFs/PNGs, and legacy ReportLab prototype scripts from the deployment. They remain available locally.
- When editing local CSS/JS, bump the corresponding `?v=` query strings in `index.html` together so browsers and Vercel pick up the new files. `js/app.js` and `js/i18n.js` currently use `?v=36`; unchanged assets remain on their existing versions.
