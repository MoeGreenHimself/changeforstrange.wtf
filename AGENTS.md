# AI Agent Instructions for `change-for-strange`

## Purpose
This file helps AI coding agents understand server, container, and hosting concerns for this repository.

## Project architecture
- Frontend: `client/` React + Vite application.
- Backend: `server/` Express + tRPC + scheduled jobs + OAuth handling.
- Shared code: `shared/`.
- Production client output: `dist/public`.
- Production server bundle: `dist/index.js`.
- Server entrypoint: `server/_core/index.ts`.
- In development, `server/_core/index.ts` starts Vite middleware. In production, it serves static files from `dist/public`.

## Build and run commands
- `pnpm dev` — start development server with `tsx watch server/_core/index.ts`.
- `pnpm build` — run `vite build` then bundle `server/_core/index.ts` with `esbuild` to `dist`.
- `pnpm start` — run production server via `node dist/index.js`.
- `pnpm test` — run Vitest.
- `pnpm check` — run TypeScript type check.
- `pnpm db:push` — generate and apply Drizzle migrations.

## Hosting and deployment notes
- The repository currently has no Dockerfile or container manifest.
- Recommended deployment path: Manus hosting, as noted in `DEPLOYMENT_SUMMARY.md`.
- Custom hosting should:
  - set `NODE_ENV=production`
  - build the frontend to `dist/public`
  - bundle the backend to `dist/index.js`
  - run `node dist/index.js`
  - expose `PORT` (default 3000)
- `server/_core/index.ts` finds an available port starting at `process.env.PORT || 3000`.
- `vite.config.ts` uses `root: client`, `publicDir: client/public`, and these import aliases:
  - `@` -> `client/src`
  - `@shared` -> `shared`
  - `@assets` -> `attached_assets`
- `vite.config.ts` also sets `envDir` to the repository root.

## Environment variables
- `PORT`
- `NODE_ENV`
- `DATABASE_URL`
- `JWT_SECRET`
- `VITE_APP_ID`
- `OAUTH_SERVER_URL`
- `VITE_OAUTH_PORTAL_URL`
- `BUILT_IN_FORGE_API_URL`
- `BUILT_IN_FORGE_API_KEY`
- `VITE_FRONTEND_FORGE_API_URL`
- `VITE_FRONTEND_FORGE_API_KEY`

## Container guidance
- There is no existing container setup; do not invent a container workflow unless the user explicitly asks for it.
- If asked to add containers, use a minimal Node-based build image and install dependencies with `pnpm install`.
- Preserve the current production serving model: built client assets plus server bundle.
- Consider Windows compatibility: the repo scripts use POSIX-style env assignment (`NODE_ENV=...`). On Windows, prefer Bash/WSL or add `cross-env` if modifying scripts.

## Deployment documentation sources
- `DEPLOYMENT_SUMMARY.md` — primary deployment checklist and environment guidance.
- `INTEGRATION_TESTING_CHECKLIST.md` and `PHASE_FINAL_CHECKLIST.md` — additional readiness and verification context.

## Notes for AI agents
- Focus changes on server, hosting, or container configuration only.
- Do not alter unrelated frontend or backend logic unless the task explicitly requires it.
- Link to `DEPLOYMENT_SUMMARY.md` instead of duplicating broad deployment process details.
- Preserve existing repo conventions and build behavior.
