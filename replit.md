# Sweet Crumbs

A luxury cake shop ecommerce website with cinematic animations, a warm cream/rose-gold palette, and full ecommerce features including product browsing, cart, wishlist, checkout, and reviews.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/sweet-crumbs run dev` — run the frontend (port 23111)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run typecheck:libs` — rebuild lib declarations first (run before leaf typechecks when db schema changes)
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Wouter + Framer Motion + TanStack Query
- API: Express 5 (port 8080, path `/api`)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`, `@workspace/api-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — Drizzle ORM table definitions (products, categories, cart, orders, wishlist, reviews)
- `lib/api-spec/openapi.yaml` — OpenAPI source-of-truth for the API contract
- `lib/api-zod/src/generated/api.ts` — Zod schemas generated from OpenAPI (used by Express routes for validation)
- `lib/api-client-react/src/generated/api.ts` — TanStack Query hooks generated from OpenAPI (used by frontend)
- `artifacts/api-server/src/routes/` — Express route handlers (products, categories, cart, orders, wishlist, reviews, stats)
- `artifacts/sweet-crumbs/src/` — React frontend
  - `context/AppContext.tsx` — session ID, cart count, wishlist state
  - `components/` — Navbar, ProductCard, StarRating, CustomCursor
  - `pages/` — Home, Shop, ProductDetail, Cart, Checkout, Wishlist

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → Zod schemas + TanStack Query hooks
- Session-based cart and wishlist (UUID stored in localStorage as `sc_session_id`)
- Wishlist IDs cached client-side in `localStorage` as `sc_wishlist` for instant UI feedback
- No auth required — anonymous sessions via UUID
- API server dev script builds before starting: `export NODE_ENV=development && pnpm run build && pnpm run start`
- After changing DB schema, run `pnpm run typecheck:libs` before leaf workspace checks

## Product

Sweet Crumbs lets customers browse 10 premium cake products across 4 categories, add items to cart with flavor/weight selection, manage a wishlist, place delivery orders, and leave reviews.

## Gotchas

- **Always run `pnpm run typecheck:libs` after DB schema changes** — stale lib declarations cause false "no exported member" errors
- The API server's dev script builds and starts; changes to route files require restarting the workflow
- Never call service ports directly — always route through `localhost:80` for ad-hoc requests
- Custom cursor hidden on mobile (max-width 768px)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
