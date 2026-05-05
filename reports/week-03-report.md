# Week 3 — Full-stack Person App

John Michael Talbo · jmjmlang
Repo: jmjmlang/ai-agent-dev-week3-person-app

## What I set out to do

The Week 3 brief is the first "real" full-stack week: pick a domain, build
CRUD with auth and a hosted Postgres database, deploy it. The example given
is a "Person App" — basically a private list of contacts. Each user signs in
with Google, sees only their own rows, can add/edit/delete.

The point isn't the app. The point is wiring up the stack so that Week 4
(MCP server + AI agent) has somewhere real to read and write.

## What got built

Routes:

- `/` — sign in or jump to the list
- `/signin` — fallback page Auth.js redirects to
- `/people` — the table
- `/people/new` — add form
- `/people/[id]` — edit form

Mutations are server actions in one file (`src/app/people/actions.ts`). They
all start by calling `auth()`, redirecting to `/signin` if there's no
session, then scoping every Prisma query by `ownerId`. That ownership check
in the `where` clause is the security boundary — without it, anyone signed
in could edit anyone else's data.

The schema has the standard four Auth.js tables (User, Account, Session,
VerificationToken) plus a `Person` model with `name`, `email`, `role`,
`notes`, an owner relation, and timestamps. Nothing fancy.

## Stack notes

- **Next.js 16.2 / React 19** — the install resolved to 16, even though
  the syllabus says 15. The App Router APIs we use are unchanged.
- **shadcn/ui** — second attempt this time. The CLI hung last week because
  it was waiting on interactive prompts. `npx shadcn@latest init --yes
  --defaults` skips them. Easy.
- **Prisma 7** — newer than I expected. Two surprises:
  1. The `url = env("DATABASE_URL")` line in `schema.prisma` is gone now;
     the connection string lives in `prisma.config.ts` instead.
  2. The generated client output goes to `src/generated/prisma/` (not
     `node_modules/@prisma/client`). The import is from
     `@/generated/prisma/client`, not the package name.
- **Neon Postgres** — Sydney didn't have a free region available, so it's
  in Singapore (`ap-southeast-1`). Fine for now.
- **Auth.js v5 (next-auth@beta)** — the `database` session strategy with
  the Prisma adapter just worked. Google OAuth needed the consent screen
  configured and a test user added before the first sign-in stopped failing.

## Things that went sideways

1. **`Button asChild` doesn't exist anymore.** The new shadcn Button is
   built on Base UI primitives and doesn't accept `asChild`. I had a few
   `<Button asChild><Link>...` patterns from muscle memory. Replaced them
   with `<Link className={buttonVariants(...)}>` which the same file
   exports. Same visual result, different ergonomics.

2. **First Prisma migration failed schema validation.** Because of the v7
   change above. Removed the `url` line from `schema.prisma`, ran `npx
   prisma migrate dev --name init`, and the migration applied cleanly to
   Neon.

3. **Build couldn't resolve `@/generated/prisma`.** Had to import from
   `@/generated/prisma/client` specifically — the directory has multiple
   entry points (`browser.ts`, `client.ts`, etc.) and there's no
   `index.ts`.

## Auth + ownership: the small thing that matters

All the mutations look like this:

```ts
const result = await prisma.person.updateMany({
  where: { id, ownerId: userId },
  data: { ... },
});
if (result.count === 0) throw new Error("Not found");
```

Using `updateMany`/`deleteMany` with both `id` and `ownerId` in the where
clause means the query *can't* touch another user's row, even if someone
guesses an id. The `count === 0` check turns a silent miss into a 500. It's
two lines of code per action and removes a whole class of bug.

## Deploy

Vercel auto-detected Next.js. The build script is
`prisma migrate deploy && next build` so every deploy applies any new
migrations to Neon before the new code goes live. `postinstall` runs
`prisma generate` so the client is rebuilt against the right schema.

Env vars set on Vercel: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`,
`AUTH_GOOGLE_SECRET`. After the first deploy I added the production URL
back to the Google OAuth client (origins + redirect URI for
`/api/auth/callback/google`).

## Open items

- Production URL — recorded after deploy.
- The OAuth consent screen is still in "Testing" mode, so only listed test
  users can sign in. That's intentional for a workshop project; not worth
  the verification dance.

## Next week (preview)

Week 4 is the MCP server pointing at this database. The plan is a small
Node MCP server exposing tools like `list_people`, `create_person`, etc.,
that read/write the same Postgres I set up here. The auth story changes —
MCP servers don't get a Google session, so I'll either need a service
account row or an API key check.
