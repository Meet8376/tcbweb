# The CodeBreakers Club Showcase

The 3D club showcase website for **The CodeBreakers (TCB)** at Ramdeobaba University, Nagpur.

## What's inside

- **Initial loader**: clean editorial curtain reveal with the official `{/}` club emblem and loading hairline.
- **Custom cursor**: subtle spring-interpolated ring and pointer dot with click ripples.
- **Hero** with an interactive 3D mascot (spiky teal hair, cool dark eyes & brows, white `{/}` chest hoodie with `2K23–2K26` legacy years on the back, hands tucked into the kangaroo pocket, baggy contrast-stitched jeans, chunky white-and-teal sneakers), cursor tracking, click-to-spin/wave, and a hoodie back toggle.
- **TCB Circuit route**: as you scroll, a top-down 2D TCB-01 racecar drives along the page margin track across every section (plus a right-edge rail on smaller screens).
- **4 Club Domains**: `Tech`, `Graphics`, `Socials & Content`, and `Events & PR`, each with interactive sub-tracks and domain leads.
- **Events Grand Prix**: the full-bleed 3D F1 racecar drives a lap with every club event as a checkpoint. Hover a checkpoint on the HUD for a preview or click to jump.
- **Club History**: chronological leadership archive covering Presidents, Vice Presidents, Teachers-in-Charge, and milestones.
- **Leaderboard** & **Team Profiles** with all 54 members, photos, GitHub/LinkedIn links, domain badges, and individual achievement logs, plus a `Ctrl K` command palette and two themes.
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
