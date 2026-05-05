import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updatePerson } from "../actions";
import { PersonForm } from "../person-form";

export default async function EditPersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/signin");
  }

  const person = await prisma.person.findFirst({
    where: { id, ownerId: session.user.id },
  });
  if (!person) {
    notFound();
  }

  async function action(formData: FormData) {
    "use server";
    await updatePerson(id, formData);
    redirect("/people");
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Edit person</h1>
        <Link
          href="/people"
          className="text-sm text-muted-foreground hover:underline"
        >
          ← Back
        </Link>
      </div>
      <PersonForm action={action} initial={person} submitLabel="Save" />
    </main>
  );
}
