# HeyRoom Frontend

Web app for **HeyRoom — Trọ ơi!**, a rental-room marketplace and boarding-house management platform
for Vietnam. One Next.js app serves the public site (home, room search, listing detail, blog, AI
assistant) and the role workspaces for **admin**, **owner**, **staff** and **tenant**.

> Ứng dụng web của HeyRoom: trang công khai tìm phòng và các không gian làm việc theo vai trò
> (admin, chủ trọ, nhân viên, người thuê). Tài liệu sản phẩm và trạng thái chức năng nằm ở repo
> [`heyroom-workspace`](https://github.com/HEYROOM-TROOI/heyroom-workspace).

## Stack

| Layer        | Technology                                                    |
| ------------ | ------------------------------------------------------------- |
| Framework    | Next.js 16.2 (App Router), React 19.2, TypeScript             |
| UI           | Tailwind CSS 4, shadcn/ui + Radix UI, lucide / Phosphor icons |
| Server state | TanStack Query 5 + Orval-generated client (`src/api`)         |
| Forms        | React Hook Form 7 + Zod 4                                     |
| Client state | Zustand 5                                                     |
| i18n         | next-intl (`vi`, `en`)                                        |
| Maps         | trackasia-gl                                                  |
| Charts       | Recharts                                                      |

## Getting started

Requires the backend (`heyroom-be`) running, by default on `http://localhost:3001`.

```bash
cp .env.example .env
pnpm install
pnpm dev
```

Open <http://localhost:3000>.

## Environment

All variables are listed in `.env.example`:

| Variable                        | Purpose                                                              |
| ------------------------------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`           | Backend base URL, without `/api/v1` (local: `http://localhost:3001`) |
| `NEXT_PUBLIC_FE`                | Frontend origin, sent as `Origin` when generating the API client     |
| `NEXT_PUBLIC_SITE_URL`          | Public site URL (SEO, sitemap)                                       |
| `NEXT_PUBLIC_APP_NAME`          | App name                                                             |
| `NEXT_PUBLIC_TRACKASIA_MAP_KEY` | Browser-visible TrackAsia tiles key                                  |
| `NEXT_PUBLIC_ADDRESS_KIT_URL`   | AddressKit base URL (public, no key)                                 |
| `NEXT_PUBLIC_ONESIGNAL_APP_ID`  | OneSignal web-push App ID (public identifier)                        |
| `NEXT_PUBLIC_WS_URL`            | Realtime WebSocket URL                                               |
| `HEYROOM_SUPPORT_EMAIL`         | Optional support mailbox shown on the contact page                   |

Secrets stay in the backend: the OneSignal API key and the TrackAsia Places key must never be added
here or given a `NEXT_PUBLIC_` prefix.

## Scripts

| Command             | Description                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`          | Development server                                                                                                |
| `pnpm build`        | Production build                                                                                                  |
| `pnpm start`        | Serve the production build                                                                                        |
| `pnpm type-check`   | TypeScript check                                                                                                  |
| `pnpm lint`         | ESLint (max 50 warnings)                                                                                          |
| `pnpm format:check` | Prettier check                                                                                                    |
| `pnpm i18n:check`   | `vi`/`en` message parity and key usage                                                                            |
| `pnpm gen:api`      | Regenerate the Orval client from the backend's `/openapi.json` (backend must be running in a non-production mode) |

The Husky pre-commit hook runs `scripts/pre-commit.js`. That script skips type-check and build when
only generated `src/api/` files are staged; otherwise it runs a production build, so stop
`pnpm dev` before committing.

## Project layout

```
src/
├── app/
│   ├── [locale]/            # vi | en
│   │   ├── page.tsx         # public home
│   │   ├── find-room/       # search + listing/[slug]
│   │   ├── blog/ about/ contact/ assistant/ privacy-policy/
│   │   ├── account/ owner-application/ tenant-invitation/
│   │   ├── (auth)/          # login, register
│   │   └── (dashboard)/     # role workspaces
│   ├── api/                 # health, address-kit proxy
│   ├── robots.ts, sitemap.ts
├── api/                     # Orval output (endpoints, models, mutator) — generated
├── components/ lib/ providers/ i18n/
└── proxy.ts
```

Role URLs such as `/owner/properties` or `/vi/tenant/dashboard` are rewritten to the shared
`(dashboard)` pages in `next.config.ts`. Screens that have no backend yet are listed in
`src/lib/navigation/unavailable-features.ts` and render an explanation page instead of calling an
API.

## Third-party services

### AddressKit

The rental-property form uses [AddressKit](https://addresskit.cas.so/) for Vietnam's current
two-level administrative directory (province/city and commune/ward).

- Base URL: `NEXT_PUBLIC_ADDRESS_KIT_URL` in `.env.example` and `src/lib/configs/base.ts`.
- External adapter and Zod response validation: `src/lib/api/address-kit.ts` and
  `src/lib/validations/address-kit.ts`.
- TanStack Query cache hooks: `src/lib/hooks/use-address-kit.ts`.
- Browser requests go through `src/app/api/address-kit/**/route.ts`; only these server-side
  handlers call AddressKit, avoiding a browser CORS dependency.
- The integration uses the public `latest` endpoints and does not require an API key.

### TrackAsia and OneSignal

Map tiles are rendered with `trackasia-gl` using `NEXT_PUBLIC_TRACKASIA_MAP_KEY`; address search goes
through the backend. The OneSignal service worker is served from `public/OneSignalSDKWorker.js`.

## Docker

`Dockerfile` has `development` and `production` targets (`node:20-alpine`, port 3000, health check
`GET /api/health`).

## License

This repository does not contain a `LICENSE` file yet.
