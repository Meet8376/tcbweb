# The CodeBreakers Club Showcase

The 3D club showcase website for **The CodeBreakers (TCB)** at Ramdeobaba University, Nagpur.

## What's inside

- **Intro loader** drawn in code: walks through the club's wings (Tech, Graphics, Content, Events, Socials) and ends with TCB's mascot waving, framed with the official `{/}` club logo.
- **Hero** with an interactive 3D mascot (spiky teal hair, white `{/}` hoodie, baggy dark jeans, chunky teal sneakers) that tracks your pointer and spins/waves when clicked.
- **TCB Circuit route**: as you scroll, a top-down TCB-01 open-wheel racecar drives down the margin telemetry line across every club sector (Starting Grid, Club Telemetry, Tech Sectors, Events Grand Prix, Archive Pitwall, Champions Podium, The Crew, Checkered Flag). On smaller screens the racecar rides a vertical telemetry rail on the right edge, paired with a bottom sector switcher.
- **Tech & Creative Sectors**: the eight club wings displayed on interactive isometric telemetry pads; click any sector to inspect its stack.
- **Events Grand Prix**: the 3D TCB-01 racecar drives a full lap with every club event as a checkpoint. Hover a checkpoint on the HUD for a preview or click to jump.
- **History**, **Leaderboard** and **Team** sections, a `Ctrl K` command palette, and two themes (Circuit cyan and Pit Navy + Gold).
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
