# AUTOCROSS — notes for Claude Code

This repo is the frontend MVP of AUTOCROSS, a Rwanda-first marketplace for cars and spare parts: React + TypeScript + Vite, mock data only, no backend.

- Full spec: `BRIEF.md`. Re-read the relevant section before every phase or screen; your context may have been compacted.
- Product blueprint (field-level detail): `docs/blueprint.md`. For MVP scope, `BRIEF.md` wins.
- Design references: `design-references/`. Open the matching image before building or changing a screen. `03-mobile-showroom-detail.png` is the quality bar.
- Progress: `docs/PROGRESS.md` · decisions: `docs/DECISIONS.md` · screenshots: `docs/screenshots/`.

## Non-negotiables

- Use only the design tokens in BRIEF.md §3, and follow the no-AI-slop rules in §4 without exception.
- Palette override from the user (docs/DECISIONS.md D-001): white and gold only. White is primary; primary buttons are white with gold-ink text and a gold border. No black fills (buttons, pills, chips, circles, cards). The tokens in `src/index.css` are the source of truth.
- The UI reads and writes data only through `src/services`; components never import from `src/mocks`.
- Every interface string goes through the i18n dictionaries (en and rw).
- Money is stored in integer minor units with a currency; times are shown in Africa/Kigali.
- VIN and plate number never reach public screens.
- A phase is done only when typecheck, lint, test and build pass and the screenshots match the references.
- During parallel work, a workstream edits only its own `src/features/<name>/` folder.
- Never delete or overwrite `BRIEF.md`, `CLAUDE.md`, `design-references/`, `docs/` or `photos/`.

## Commands

- `npm run dev`: Vite dev server on http://localhost:5173 (`/dev/ui` shows every token and shared component)
- `npm run build`: typecheck (`tsc -b`) and production build to `dist/`
- `npm run typecheck`: TypeScript project build, no emit
- `npm run lint`: ESLint, zero warnings allowed
- `npm run test`: Vitest unit tests (jsdom, latency 0)
- `npm run e2e`: Playwright smoke tests (builds, then serves on port 4173)
- `npm run screenshots -- [--route /cars] [--name cars]`: Playwright screenshots at 390×844 and 1440×900 into `docs/screenshots/`
- `npm run fetch-images`: download the curated, freely licensed Wikimedia Commons photos into `images-src/`
- `npm run optimize-images`: build 480/960/1440 WebP derivatives and blur placeholders into `public/images/`
- `npm run check`: typecheck, lint, test and build in one go
