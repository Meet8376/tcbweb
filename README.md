# The CodeBreakers Club website

The 3D website of The CodeBreakers (TCB) club, with Byte, our mascot, as the guide.

**Live:** https://tcb-website-blond.vercel.app

## What's inside

- **Intro loader** drawn in code: a tour of the club's teams that ends with Byte waving.
- **Hero** with a 3D Byte that follows your pointer (click him).
- **The voyage**: the whole page is one ocean. On wide screens Byte's ship sails a single route down the page margins as you scroll, docking at one island per section (Launch Port, Community, Tech Archipelago, Events, History Archive, Treasure Island, The Crew, Final Harbor). On narrower screens the same ship rides a slim rail on the right edge. A pill at the bottom shows the current island and jumps between them.
- **Tech Archipelago**: the eight domains as small islands; click one to step ashore and see its stack.
- **Events Grand Prix**: Byte swaps the ship for an F1 car and drives a 3D lap, with every club event as a checkpoint. Hover a checkpoint on the HUD for a preview, click to jump to it.
- **History**, **Leaderboard** and **Team** sections, a `Ctrl K` command palette, and two themes (Teal and Ink + gold).
- **Admin panel** at `/admin` for editing members, events, achievements and photos.

## Tech

Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, Motion, React Three Fiber + drei (three.js) and Lenis smooth scroll. Content and photos are stored in Vercel Blob.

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

## Deploy

The Vercel project is connected to this repository, so every push to `main` deploys to production and every other branch gets a preview URL. You can also deploy by hand with `vercel deploy --prod`.
