# AGENTS.md

## Tech Stack & Architecture
- **Framework**: Next.js 16 (App Router) with React 19, TypeScript, Tailwind CSS, and Shadcn UI.
- **Database**: SQLite via Prisma ORM (`prisma/schema.prisma`).
- **State/UI**: Single-page shell architecture (`AbsensiApp.tsx`, `AppShell.tsx`, `navigation.ts`) supporting dual roles (`karyawan` and `admin`).

## Commands
- **Dev Server**: `npm run dev` (runs on port 3000, logs to `dev.log`)
- **Build**: `npm run build`
- **Lint**: `npm run lint`
- **Prisma Helpers**:
  - Push schema: `npm run db:push`
  - Generate client: `npm run db:generate`
  - Migrate: `npm run db:migrate`

## Agent Guidelines & Constraints
- **Strict Compliance**: Do not modify code, delete files, run migrations, or install packages unless explicitly instructed and approved by the user.
- **Path Aliases**: Use `@/*` pointing to `./src/*`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
