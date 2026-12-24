"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  addShare,
  createDocument,
  deleteDocument,
  removeShare,
  updateShareRole,
} from "@/lib/documents";
import { toErrorResponse } from "@/lib/http";
import { getCurrentUser } from "@/lib/session";
import { idSchema, shareRoleSchema } from "@/lib/validation";

async function actingUserId(): Promise<string> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");
  return user.id;
}

export async function createDocumentAction(formData: FormData) {
  const userId = await actingUserId();
  const title = String(formData.get("title") ?? "").trim() || undefined;
  const doc = await createDocument(userId, { title });
  redirect(`/d/${doc.id}`);
}

export async function deleteDocumentAction(formData: FormData) {
  const userId = await actingUserId();
  const docId = String(formData.get("documentId") ?? "");
  await deleteDocument(userId, docId);
  revalidatePath("/");
  redirect("/");
}

export async function shareDocumentAction(formData: FormData) {
  const userId = await actingUserId();
  const docId = String(formData.get("documentId") ?? "");
  const targetUserId = String(formData.get("targetUserId") ?? "");
  const role = shareRoleSchema.parse(String(formData.get("role") ?? "viewer"));

  try {
    await addShare(userId, docId, targetUserId, role);
  } catch (error) {
    const response = toErrorResponse(error);
    const body = await response.json().catch(() => ({}));
    redirect(`/d/${docId}?shareError=${encodeURIComponent(body.error ?? "Could not share.")}`);
  }
  revalidatePath(`/d/${docId}`);
  redirect(`/d/${docId}`);
}

export async function updateShareRoleAction(formData: FormData) {
  const userId = await actingUserId();
  const docId = String(formData.get("documentId") ?? "");
  const targetUserId = String(formData.get("targetUserId") ?? "");
  const role = shareRoleSchema.parse(String(formData.get("role") ?? "viewer"));
  await updateShareRole(userId, docId, targetUserId, role);
  revalidatePath(`/d/${docId}`);
  redirect(`/d/${docId}`);
}

export async function removeShareAction(formData: FormData) {
  const userId = await actingUserId();
  const docId = String(formData.get("documentId") ?? "");
  const targetUserId = String(formData.get("targetUserId") ?? "");
  if (!idSchema.safeParse(targetUserId).success) return;
  await removeShare(userId, docId, targetUserId);
  revalidatePath(`/d/${docId}`);
  redirect(`/d/${docId}`);
}
