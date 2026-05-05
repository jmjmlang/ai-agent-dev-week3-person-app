# ai-agent-dev-week3-person-app

A small CRUD app for keeping notes on people you know. Week 3 deliverable for
the Ausbiz AI Agent Developer workshop.

Stack: Next.js 15 (App Router, server actions), React 19, TypeScript,
Tailwind CSS v4, shadcn/ui, Prisma 7, Neon Postgres, Auth.js v5 (Google).

## Run it locally

```powershell
npm install
# .env needs DATABASE_URL, AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET
npx prisma migrate dev
npm run dev
```

Open http://localhost:3000 and sign in with the Google test user you added
in the Google Cloud OAuth consent screen.

## What's in the box

- `/` — landing page with sign in / sign out.
- `/people` — list of people for the signed-in user.
- `/people/new` — add form.
- `/people/[id]` — edit form.
- Auth.js handles sessions; the Person model has an `ownerId` so users only
  see their own rows. All mutations are server actions in
  `src/app/people/actions.ts`.

## Schema

`prisma/schema.prisma` has the four Auth.js tables (User, Account, Session,
VerificationToken) plus a `Person` model with `name`, `email`, `role`,
`notes`, `ownerId`, timestamps.

## Deploy notes

`build` runs `prisma migrate deploy && next build` so Vercel applies any
pending migrations on every production deploy. `postinstall` regenerates the
Prisma client. Required env vars on Vercel:

- `DATABASE_URL` (Neon pooled connection string)
- `AUTH_SECRET` (any random 32-byte base64 string)
- `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`

After the first deploy, add the Vercel URL to the Google OAuth client's
authorized origins and redirect URIs.
