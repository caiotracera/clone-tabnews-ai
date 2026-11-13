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
```

## Conventions

- Prefer the App Router (`app/`) over `pages/`.
- `tsconfig.json` uses `strict: false` and `allowJs: true`; ask before changing these flags.
- Follow the existing code style.
- All files and content in this repository must be in English.
