import { signIn } from "@/auth";
import { Button } from "@/components/ui/button";

export default function SignInPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-24 text-center space-y-6">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="text-muted-foreground">
        You need a Google account to use this app.
      </p>
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/people" });
        }}
      >
        <Button type="submit" size="lg">
          Continue with Google
        </Button>
      </form>
    </main>
  );
}
