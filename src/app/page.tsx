import Link from "next/link";
import { auth, signIn, signOut } from "@/auth";
import { Button, buttonVariants } from "@/components/ui/button";

export default async function Home() {
  const session = await auth();

  return (
    <main className="mx-auto max-w-2xl px-6 py-24 space-y-8">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-wider text-muted-foreground">
          Week 3 · Person App
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">
          A small CRUD app for people you know.
        </h1>
        <p className="text-lg text-muted-foreground">
          Sign in with Google, then add people, edit them, delete them. Each
          account only sees its own list.
        </p>
      </div>

      {session?.user ? (
        <div className="flex items-center gap-3">
          <Link href="/people" className={buttonVariants()}>
            Open my people
          </Link>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <Button variant="ghost" type="submit">
              Sign out ({session.user.email})
            </Button>
          </form>
        </div>
      ) : (
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/people" });
          }}
        >
          <Button type="submit">Sign in with Google</Button>
        </form>
      )}

      <p className="text-sm text-muted-foreground">
        Built with Next.js 15, Prisma, Neon Postgres, Auth.js, and shadcn/ui.
      </p>
    </main>
  );
}
