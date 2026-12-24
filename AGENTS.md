# AGENTS.md

Guide for AI agents working in this repository.

## Overview

`clone-tabnews-ai` is a clone of [TabNews](https://www.tabnews.com.br) — Filipe
Deschamps' technology news community — built with AI agents as a study and
practice project.

Repository: `github.com/caiotracera/clone-tabnews-ai`

## Stack

- Next.js with App Router
- React
- TypeScript
- Node.js

## Commands

```bash
npm run dev     # development server
npm run build   # production build
npm start       # serves the build (requires a prior build)
npm test        # unit tests
npm run test:e2e  # builds, starts the server and runs e2e tests against it
docker compose -f infra/compose.yaml up -d  # local Postgres (credentials in .env.development)
```

## Conventions

- Prefer the App Router (`app/`) over `pages/`.
- `tsconfig.json` uses `strict: false` and `allowJs: true`; ask before changing these flags.
- Follow the existing code style.
- All files and content in this repository must be in English.
- Import local modules with the `@/` alias from the repo root (`@/lib/database`),
  never with `../` paths. Same-folder `./` imports (a colocated test, a CSS module) are fine.
- Every route (page or API) needs an e2e test in `e2e/` that hits the real
  production server and the real database. No mocks. The server is started once
  by `e2e/global-setup.ts`; read its URL with `inject("baseUrl")`.

## Git workflow

Follow GitHub Flow. Every change reaches `main` through a pull request.

1. Update `main` first (`git switch main && git pull --ff-only --prune`), then
   create the branch from it.
2. Push the branch and open a pull request against `main`.
3. Once the checks pass and the user approves the merge, run
   `gh pr merge --merge --delete-branch`. It deletes the local and remote branches.
4. Confirm both are gone with `git fetch --prune && git branch -a`.
