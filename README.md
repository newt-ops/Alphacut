# AlphaCut Platform

Monorepo for **AlphaCut**, a boutique video editing agency founded by Aymen and Amir.

## Architecture & Workspaces

- `apps/web` — Next.js (App Router) + TypeScript web application:
  - `src/app/**/page.tsx` contains thin route entrypoints (required by Next.js App Router)
  - `src/features/*` contains all named feature views (`HomeView`, `PortfolioView`, `AboutView`, `PricingView`, `LegalDocumentView`, `LoginView`, `RegisterView`, `LinkTelegramView`, `ClientPortalView`, `AdminErpView`)
  - `src/components/*` contains global layout (`SiteHeader`, `SiteFooter`) and providers (`ThemeProvider`, `AppProviders`)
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

# Verify types, linting, tests, and production builds
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

## License

Proprietary — All Rights Reserved. See `LICENSE`.
