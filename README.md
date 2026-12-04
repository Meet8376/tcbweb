# The CodeBreakers Club Showcase

The 3D club showcase website for **The CodeBreakers (TCB)** at Ramdeobaba University, Nagpur.

## What's inside

- **Cyber-telemetry BIOS loader**: animated `{/}` club emblem, circuit traces, and kernel telemetry log.
- **Custom cursor animations**: precision reticle dot, spring orbital ring, hover bracket labels, click sonar ripples, and velocity particle trail.
- **Hero** with an interactive 3D mascot (matching the club illustration: spiky teal hair, white `{/}` chest hoodie with `2K23–2K26` legacy print on the back, baggy contrast-stitched jeans, chunky teal sneakers), cursor tracking, 360° spin/wave, and an interactive GDG-inspired CLI console.
- **TCB Circuit route**: as you scroll, a top-down 2D TCB-01 racecar drives down the page margin telemetry track across every section (plus a right-edge rail on smaller screens).
- **4 Official Club Domains**: `Tech`, `Graphics`, `Socials & Content`, and `Events & PR`, each with interactive sub-tracks and domain leads.
- **Timeline 01 — Events Racetrack**: interactive 2D SVG racetrack model with a moving 2D TCB-01 racecar model driving through every club event checkpoint (plus a toggleable 3D Grand Prix chase-cam view).
- **Timeline 02 — Club History**: chronological leadership archive covering Presidents, Vice Presidents, Teachers-in-Charge, and milestones.
- **Winners Leaderboard** & **Member Profile Cards** with all 54 members, photos, GitHub/LinkedIn links, domain badges, and individual achievement logs, plus a `Ctrl K` command palette and two themes.
- **Admin panel** at `/admin` for editing members, events, achievements and photos.

## Tech

Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, Motion, React Three Fiber + drei (Three.js) and Lenis smooth scroll. Content and photos are stored in Vercel Blob.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without any environment variables the site shows the built-in seed content, and the admin panel can't save changes.

## Backend

There's no separate server: the backend runs as part of the Next.js app on Vercel.

| Piece | Where | What it does |
| --- | --- | --- |
| Content store | `src/lib/content/` | Reads and writes the site content (JSON) in Vercel Blob. Falls back to the seed data in `src/lib/content/seed.ts` when storage isn't connected. |
| Admin panel | `src/app/admin/` | Passcode login, then forms to edit the content. Saves through server actions. |
| Photo upload | `src/app/api/admin/upload/` | Signs direct browser uploads to Vercel Blob for signed-in admins. |
| Auth | `src/lib/auth.ts` | The passcode is exchanged for a signed, httpOnly session cookie. |

### Environment variables

Copy `.env.example` to `.env.local` for local work. Never commit real values.

| Variable | Needed for | Notes |
| --- | --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Saving content and photos | Added automatically when a Vercel Blob store is connected to the project. |
| `ADMIN_PASSWORD` | Logging in to `/admin` in production | Set it in the Vercel project settings. Until it's set, the production admin panel stays locked. Local dev without it uses the dev-only passcode from `.env.example`. |
