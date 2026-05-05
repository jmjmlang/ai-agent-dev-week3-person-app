import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { createPerson } from "../actions";
import { PersonForm } from "../person-form";

export default async function NewPersonPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/signin");
  }

  async function action(formData: FormData) {
    "use server";
    await createPerson(formData);
    redirect("/people");
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Add person</h1>
        <Link
          href="/people"
          className="text-sm text-muted-foreground hover:underline"
        >
          ← Back
        </Link>
      </div>
      <PersonForm action={action} submitLabel="Add" />
    </main>
  );
}
