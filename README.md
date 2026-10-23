This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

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

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
