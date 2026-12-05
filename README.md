# AlphaCut Platform

Monorepo for **AlphaCut**, a boutique video editing agency founded by Aymen and Amir.

## Architecture & Workspaces

- `apps/web` — Next.js (App Router) + TypeScript web application:
  - Public Marketing Site (`/`, `/portfolio`, `/about`, `/pricing`, and legal pages `/privacy`, `/terms`, `/disclaimer`, `/cookies`)
  - Client Portal (`/portal`)
  - Internal Agency ERP & Analytics Dashboard (`/admin`)
- `apps/miniapp` — React + Vite + TypeScript Telegram Mini App (`@telegram-apps/sdk-react`) for fast, native-themed client actions inside Telegram.
- `apps/api` — Node.js + Express + TypeScript backend API (deployed on Render), MongoDB Atlas data layer, Resend OTP emails, Cloudinary uploads, and Telegram Bot webhook.
- `packages/types` — Shared TypeScript interfaces, domain enums, and Zod validation schemas.
- `packages/ui` — Shared Centum-inspired UI primitives, CSS design tokens, and HugeIcons wrappers.
- `packages/config` — Shared TypeScript and ESLint configuration presets.

## Prerequisites

- Node.js `>= 22.0.0`
- `pnpm` `>= 10.0.0`
- MongoDB Atlas cluster URI
- Google OAuth 2.0, Cloudinary, Resend, and Telegram Bot credentials

## Environment Setup

1. Copy `.env.example` to `.env` (or maintain `credentials.env` locally; both are gitignored).
2. Populate all required secrets and domain URLs.

## Commands

```bash
# Install dependencies
pnpm install

# Run all services in development
pnpm dev

# Run individual workspaces
pnpm dev:web
pnpm dev:miniapp
pnpm dev:api

# Verify types, linting, and production builds
pnpm typecheck
pnpm lint
pnpm build
```

## License

Proprietary — All Rights Reserved. See `LICENSE`.
