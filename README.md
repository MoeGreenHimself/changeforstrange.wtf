# Change for Strange

A monorepo-style React + Vite + Express application for a streaming platform.

## Architecture
- Frontend: `client/` React 18 app built with Vite.
- Backend: `server/` Express + tRPC + scheduled jobs + OAuth routes.
- Shared code: `shared/`.
- Production client output: `dist/public`.
- Production server bundle: `dist/index.js`.
- Server entrypoint: `server/_core/index.ts`.

## Local development
1. Install dependencies:
   ```bash
   corepack enable
   pnpm install
   ```
2. Start the dev server:
   ```bash
   pnpm dev
   ```
3. Open `http://localhost:3000`.

## Build for production
```bash
pnpm build
```

This runs:
- `vite build` to generate `dist/public`
- `esbuild server/_core/index.ts` to bundle `dist/index.js`

## Production run
Set required environment variables, then:
```bash
NODE_ENV=production pnpm start
```

If you use a custom port:
```bash
PORT=4000 NODE_ENV=production pnpm start
```

## Environment variables
- `PORT` — server listen port, defaults to `3000`
- `NODE_ENV` — `development` or `production`
- `DATABASE_URL` — MySQL connection string
- `JWT_SECRET` — JWT signing secret
- `VITE_APP_ID` — OAuth application ID
- `OAUTH_SERVER_URL` — OAuth backend URL
- `VITE_OAUTH_PORTAL_URL` — OAuth portal URL
- `BUILT_IN_FORGE_API_URL` — Manus/Forge API URL
- `BUILT_IN_FORGE_API_KEY` — Manus/Forge API key
- `VITE_FRONTEND_FORGE_API_URL` — Frontend API URL
- `VITE_FRONTEND_FORGE_API_KEY` — Frontend API key

## Using `.env.example`
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Edit `.env` with your local secrets and service URLs.
3. The repository already ignores `.env` in `.gitignore`.

For Docker Compose local development, create a `.env` file alongside `docker-compose.yml` and keep it out of version control. Compose will automatically load these values.

## Client-side configuration
- Vite root is `client/`.
- Client assets are served from `client/public`.
- Aliases in `vite.config.ts`:
  - `@` -> `client/src`
  - `@shared` -> `shared`
  - `@assets` -> `attached_assets`
- If you add new frontend entry points or static assets, update `vite.config.ts` and ensure the production `dist/public` output includes them.
- Browser-only code should guard access to `window`, `document`, and `localStorage`.

## Deployment guidance
### Minimal production flow
1. `pnpm install`
2. `pnpm build`
3. Set production env variables
4. `pnpm start`

### Docker deployment
A sample `Dockerfile` is provided for container deployment.
The container expects a built app in `dist/` and runs `node dist/index.js`.

### Docker Compose
A sample `docker-compose.yml` is included for local development with MySQL.
The Compose setup is only an example and should not be treated as production-ready without secret management.

### Environment secrets
- Do not check secrets into source control.
- Use environment variables, a `.env` file ignored by Git, or your hosting secret manager.
- For local Docker development, use an external `.env` file and keep it out of version control.

### Hosting notes
- The app uses server-side routing for API and static assets.
- On production, Express serves built files from `dist/public`.
- The app falls back to an available port if `PORT` is already taken.

## Useful documents
- `DEPLOYMENT_SUMMARY.md` — deployment checklist and readiness guidance.
- `INTEGRATION_TESTING_CHECKLIST.md` — integration verification and test checklist.
- `PHASE_FINAL_CHECKLIST.md` — release readiness review.
- `AGENTS.md` — AI agent guidance for server/hosting conventions.
