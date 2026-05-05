"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/signin");
  }
  return session.user.id;
}

function str(form: FormData, key: string): string {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
}

function optStr(form: FormData, key: string): string | null {
  const v = str(form, key);
  return v.length > 0 ? v : null;
}

export async function createPerson(formData: FormData) {
  const userId = await requireUserId();
  const name = str(formData, "name");
  if (!name) {
    throw new Error("Name is required");
  }
  await prisma.person.create({
    data: {
      name,
      email: optStr(formData, "email"),
      role: optStr(formData, "role"),
      notes: optStr(formData, "notes"),
      ownerId: userId,
    },
  });
  revalidatePath("/people");
}

export async function updatePerson(id: string, formData: FormData) {
  const userId = await requireUserId();
  const name = str(formData, "name");
  if (!name) {
    throw new Error("Name is required");
  }
  // Ownership check via where clause.
  const result = await prisma.person.updateMany({
    where: { id, ownerId: userId },
    data: {
      name,
      email: optStr(formData, "email"),
      role: optStr(formData, "role"),
      notes: optStr(formData, "notes"),
    },
  });
  if (result.count === 0) {
    throw new Error("Not found");
  }
  revalidatePath("/people");
  revalidatePath(`/people/${id}`);
}

export async function deletePerson(id: string) {
  const userId = await requireUserId();
  await prisma.person.deleteMany({
    where: { id, ownerId: userId },
  });
  revalidatePath("/people");
}
