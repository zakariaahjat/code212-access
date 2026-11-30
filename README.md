# CODE 212 ACCESS — frontend demo

Open index.html (or `npx serve .`). css/tailwind.css is compiled Tailwind; css/app.css = brand + animations (including the layered animated hero); js/app.js = data, workflow, views, router; js/logos.js = embedded logos.

The landing and sign-in heroes use `assets/hero.jpg` (copied from the supplied image). Local CSS/JS links carry a small cache-buster (`?v=25`) and should be bumped together after edits so browsers pick up changes. The demo seeds many realistic student accounts and requests; admin can review them in Settings & audit > Users & roles and in Requests. Uploaded document previews/downloads are stored locally in the browser (IndexedDB). Authorization QR codes encode the real public verification URL.

## Deploy

This is a static site: deploy the repository root with Vercel (no build command, no output directory override). Routing uses URL hashes, so no rewrite rules are required.
