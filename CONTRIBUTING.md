# Contributing to Jwelpixel

## Setup

1. Clone `https://github.com/dharmil1831/jwelstudio.git`
2. Copy `.env.example` to `.env.local` (ask an owner for secrets)
3. `npm install`
4. `npx prisma generate`
5. `npm run dev`

## Branching

- Branch from `main`
- Keep PRs focused and reviewable
- Do not commit `.env`, keystores, or local secrets

## Conventions

- App Router + TypeScript under `app/`, `components/`, `lib/`
- Prefer existing patterns in `studio-app.tsx` / `studio-mobile-home.tsx` for editor UI
- Image uploads go through `prepareImageForUpload` (`lib/image-resize.ts`)
- Generation API: `POST /api/generate`

## Before you open a PR

- [ ] App builds (`npm run build` or project equivalent)
- [ ] Smoke Generate on desktop and mobile width
- [ ] No secrets in the diff
