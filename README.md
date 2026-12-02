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

## Authentication setup

The `/login`, `/register`, `/forgot-password`, and `/reset-password` pages use
Supabase Auth. Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from
  your Supabase project.
- `NEXT_PUBLIC_SITE_URL` to the deployed HTTPS origin (keep
  `http://localhost:3000` for local development).

In Supabase Authentication URL Configuration, set the Site URL and add
`http://localhost:3000/auth/callback` plus your deployed
`https://your-domain/auth/callback` as allowed redirect URLs. To enable Google
sign-in, configure Google under Supabase Authentication Providers and add
Supabase's displayed OAuth callback URL to the Google OAuth client.

Only use the Supabase publishable key in these variables; never put a service
role key in a `NEXT_PUBLIC_*` variable or in client code.

## Dashboard administrator settings

The dashboard administrator account is read from the root `credentials.json`
file. Keep that file out of Git and provide it through your host's secure
deployment process. Create it before building or running the app, using your
own credentials:

```json
{
  "email": "admin@example.com",
  "password": "replace-with-a-unique-password"
}
```

The dashboard Settings form updates the account in this file and stores
uploaded profile images under `public/images/profile`.
Password changes are stored as salted scrypt hashes; an existing plaintext
password is upgraded the first time the administrator saves profile settings.

These updates require a persistent, writable application filesystem. Set a
unique, high-entropy `ADMIN_SESSION_SECRET` in production, and use persistent
storage or an external auth provider if your host uses ephemeral filesystems.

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
