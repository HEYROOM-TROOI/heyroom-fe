<p align="center">
  <img src="https://github.com/HEYROOM-TROOI/heyroom-fe/raw/416600688864310a4ceb536abf9f2661881a40bf/.github/readme/cover.webp" alt="HeyRoom web app: the home page on a computer and a room listing on a phone" width="100%">
</p>

# HeyRoom Frontend

The web app for **HeyRoom - Trọ ơi!**, a place to find rental rooms in Vietnam and to manage them.
One Next.js app serves the public site and four workspaces: **admin**, **owner**, **staff** and
**tenant**.

> Ứng dụng web của HeyRoom: trang công khai để tìm phòng, và không gian làm việc riêng cho quản trị
> viên, chủ trọ, nhân viên và người thuê.

> [!NOTE]
>
> This branch only introduces the project. The code is on
> [`develop`](https://github.com/HEYROOM-TROOI/heyroom-fe/tree/develop).

[Screens](#screens) · [Architecture](#architecture) · [Getting started](#getting-started) ·
[Environment](#environment) · [Scripts](#scripts) · [Project layout](#project-layout) ·
[Backend repository](https://github.com/HEYROOM-TROOI/heyroom-be)

## Screens

The pictures come from a local copy with sample data.

### Finding a room

<table>
  <tr>
    <td width="50%"><img src="https://github.com/HEYROOM-TROOI/heyroom-fe/raw/416600688864310a4ceb536abf9f2661881a40bf/.github/readme/screen-menu.webp" alt="Room menu with listing counts per area and a piggy bank for choosing a budget"></td>
    <td width="50%"><img src="https://github.com/HEYROOM-TROOI/heyroom-fe/raw/416600688864310a4ceb536abf9f2661881a40bf/.github/readme/screen-search.webp" alt="Room search with filters for area, type, price and size"></td>
  </tr>
  <tr>
    <td valign="top"><b>Menu</b><br>Listing counts per area, and a piggy bank you drag to set a budget.</td>
    <td valign="top"><b>Search</b><br>Filter by area, type, price and size, or switch to the map.</td>
  </tr>
  <tr>
    <td><img src="https://github.com/HEYROOM-TROOI/heyroom-fe/raw/416600688864310a4ceb536abf9f2661881a40bf/.github/readme/screen-listing.webp" alt="Listing page with photos, price and rating"></td>
    <td><img src="https://github.com/HEYROOM-TROOI/heyroom-fe/raw/416600688864310a4ceb536abf9f2661881a40bf/.github/readme/screen-reviews.webp" alt="Star ratings and comments on a listing, next to the landlord's contact box"></td>
  </tr>
  <tr>
    <td valign="top"><b>Listing</b><br>Photos, price, highlights, facilities and other rooms at the same place.</td>
    <td valign="top"><b>Reviews and contact</b><br>Star ratings, comments, and a chat or request to the landlord.</td>
  </tr>
</table>

### Running a rental

<table>
  <tr>
    <td width="50%"><img src="https://github.com/HEYROOM-TROOI/heyroom-fe/raw/416600688864310a4ceb536abf9f2661881a40bf/.github/readme/screen-owner.webp" alt="Landlord dashboard with money collected, occupancy and rooms"></td>
    <td width="50%"><img src="https://github.com/HEYROOM-TROOI/heyroom-fe/raw/416600688864310a4ceb536abf9f2661881a40bf/.github/readme/screen-tenant.webp" alt="Tenant dashboard with the amount due, contract and repairs"></td>
  </tr>
  <tr>
    <td valign="top"><b>Landlord</b><br>Money collected, money due, occupancy, contracts and bills.</td>
    <td valign="top"><b>Tenant</b><br>What to pay, the contract, meter readings and repair requests.</td>
  </tr>
</table>

### On a phone

<p align="center">
  <img src="https://github.com/HEYROOM-TROOI/heyroom-fe/raw/416600688864310a4ceb536abf9f2661881a40bf/.github/readme/mobile.webp" alt="Home, search and listing pages on a phone" width="100%">
</p>

## Architecture

<p align="center">
  <img src="https://github.com/HEYROOM-TROOI/heyroom-fe/raw/416600688864310a4ceb536abf9f2661881a40bf/.github/readme/architecture.webp" alt="Requests go through proxy.ts to the App Router. Pages use TanStack Query over REST and a WebSocket to reach heyroom-be." width="100%">
</p>

### Which page a URL opens

Role URLs such as `/owner/properties` are rewritten to shared pages in `next.config.ts`, so one page
serves every role that may open it.

```mermaid
flowchart LR
  A["/owner/properties"] --> B{"Language in the URL?"}
  B -- "no" --> C["Redirect to /vi or /en"]
  B -- "yes" --> D{"Starts with a role?"}
  C --> D
  D -- "no" --> E["Public or account page"]
  D -- "yes" --> F["Shared (dashboard) page"]
  F --> G["Content for that role"]
```

### Staying signed in

The session lives in HttpOnly cookies, so page scripts never see a token. When the short-lived access
cookie runs out, one refresh serves all waiting requests.

```mermaid
sequenceDiagram
  autonumber
  participant P as Page
  participant C as API client
  participant B as heyroom-be
  P->>C: Load bills
  C->>B: GET /api/v1/bills
  B-->>C: 401, access cookie expired
  C->>B: POST /api/v1/auth/refresh
  B-->>C: New cookies
  C->>B: GET /api/v1/bills, again
  B-->>C: 200
  C-->>P: Bills
```

## Stack

| Layer        | Technology                                        |
| ------------ | ------------------------------------------------- |
| Framework    | Next.js 16.2 (App Router), React 19.2, TypeScript |
| UI           | Tailwind CSS 4, shadcn/ui, Radix UI               |
| Server state | TanStack Query 5, client generated by Orval       |
| Realtime     | WebSocket                                         |
| Forms        | React Hook Form 7, Zod 4                          |
| Client state | Zustand 5                                         |
| Languages    | next-intl (`vi`, `en`)                            |
| Maps         | trackasia-gl                                      |
| Charts       | Recharts                                          |

## Getting started

You need Node.js 20, pnpm, and [`heyroom-be`](https://github.com/HEYROOM-TROOI/heyroom-be) running on
`http://localhost:3001`.

```bash
git clone -b develop https://github.com/HEYROOM-TROOI/heyroom-fe.git
cd heyroom-fe
cp .env.example .env
pnpm install
pnpm dev
```

Open <http://localhost:3000>.

## Environment

All variables are listed in `.env.example`.

| Variable                        | Purpose                                                              |
| ------------------------------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`           | Backend base URL, without `/api/v1` (local: `http://localhost:3001`) |
| `NEXT_PUBLIC_WS_URL`            | Realtime WebSocket URL                                               |
| `NEXT_PUBLIC_FE`                | Frontend origin, sent as `Origin` when generating the API client     |
| `NEXT_PUBLIC_SITE_URL`          | Public site URL, used for SEO and the sitemap                        |
| `NEXT_PUBLIC_APP_NAME`          | App name                                                             |
| `NEXT_PUBLIC_TRACKASIA_MAP_KEY` | TrackAsia map key, visible in the browser                            |
| `NEXT_PUBLIC_ADDRESS_KIT_URL`   | AddressKit base URL (public, no key)                                 |
| `NEXT_PUBLIC_ONESIGNAL_APP_ID`  | OneSignal web push App ID (public identifier)                        |
| `HEYROOM_SUPPORT_EMAIL`         | Optional support mailbox shown on the contact page                   |

> [!IMPORTANT]
> Secrets stay in the backend. Never add the OneSignal API key or the TrackAsia Places key here, or
> give a secret a `NEXT_PUBLIC_` prefix.

## Scripts

| Command             | Description                                                                             |
| ------------------- | --------------------------------------------------------------------------------------- |
| `pnpm dev`          | Development server                                                                      |
| `pnpm build`        | Production build                                                                        |
| `pnpm start`        | Serve the production build                                                              |
| `pnpm type-check`   | TypeScript check                                                                        |
| `pnpm lint`         | ESLint, at most 50 warnings                                                             |
| `pnpm format:check` | Prettier check                                                                          |
| `pnpm i18n:check`   | Same keys in `vi` and `en`, and every key used in code exists                           |
| `pnpm gen:api`      | Regenerate the API client from the backend's `/openapi.json` (not served in production) |

The Husky pre-commit hook runs `scripts/pre-commit.js`: ESLint, type-check, Prettier and a production
build. It skips the build when only generated files in `src/api/` are staged.

## Project layout

```text
src/
├── app/
│   ├── [locale]/            vi or en
│   │   ├── page.tsx         public home
│   │   ├── find-room/       search and listing/[slug]
│   │   ├── pricing/ blog/ about/ contact/ assistant/ privacy-policy/
│   │   ├── account/ owner-application/ tenant-invitation/ print/
│   │   ├── (auth)/          sign in, register, forgotten password
│   │   └── (dashboard)/     pages shared by the four workspaces
│   └── api/                 health check and AddressKit proxy
├── api/                     generated by Orval, do not edit by hand
├── components/              grouped by feature: home, public-site, reviews, messaging, ...
├── i18n/messages/           one file per area and language
├── lib/                     API helpers, hooks, maps, realtime, validation
├── providers/
└── proxy.ts                 language and workspace detection
```

Screens without a backend yet are listed in `src/lib/navigation/unavailable-features.ts` and show an
explanation instead of calling an API.

## Outside services

| Service    | Used for                                   | Where                                                                            |
| ---------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| TrackAsia  | Map tiles; address search uses the backend | `src/lib/maps`, `src/components/maps`                                            |
| OneSignal  | Web push, loaded only for signed-in users  | `src/lib/onesignal.ts`, `public/OneSignalSDKWorker.js`                           |
| AddressKit | Vietnam's provinces and communes           | `src/lib/api/address-kit.ts`; the browser goes through `src/app/api/address-kit` |

## Docker

`Dockerfile` has `development` and `production` targets (`node:20-alpine`, port 3000, health check
`GET /api/health`).

## About the project

HeyRoom is a graduation project at Dong Nai Technology University (DNTU), made by the Tro Oi Team. It
is split into separate repositories, and some of them need access.

| Repository                                                                      | What it holds                        |
| ------------------------------------------------------------------------------- | ------------------------------------ |
| [`heyroom-fe`](https://github.com/HEYROOM-TROOI/heyroom-fe)                     | Web app                              |
| [`heyroom-be`](https://github.com/HEYROOM-TROOI/heyroom-be)                     | REST API and background jobs         |
| [`heyroom-mobile`](https://github.com/HEYROOM-TROOI/heyroom-mobile)             | Mobile app, in development           |
| [`heyroom-iot-firmware`](https://github.com/HEYROOM-TROOI/heyroom-iot-firmware) | Electricity meter firmware for ESP32 |
| [`heyroom-workspace`](https://github.com/HEYROOM-TROOI/heyroom-workspace)       | Product and architecture documents   |

## Credits

Photo and icon sources are listed in [`CREDITS.txt`](https://github.com/HEYROOM-TROOI/heyroom-fe/blob/develop/public/landing/CREDITS.txt).

## License

Released under the [MIT License](LICENSE). © 2026 HEYROOM-TROOI.
