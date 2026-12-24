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
import { idSchema, shareRoleSchema, titleSchema } from "@/lib/validation";

async function actingUserId(): Promise<string> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");
  return user.id;
}

export async function createDocumentAction(formData: FormData) {
  const userId = await actingUserId();
  const raw = String(formData.get("title") ?? "").trim();
  const parsed = titleSchema.safeParse(raw);
  const doc = await createDocument(userId, { title: parsed.success ? parsed.data : "Untitled document" });
  redirect(`/d/${doc.id}`);
}

export async function deleteDocumentAction(formData: FormData) {
  const userId = await actingUserId();
  const docId = String(formData.get("documentId") ?? "");
  await deleteDocument(userId, docId);
  revalidatePath("/");
  redirect("/");
}

async function shareErrorRedirect(docId: string, error: unknown): Promise<never> {
  const response = toErrorResponse(error);
  const body = (await response.json().catch(() => ({}))) as { error?: string };
  redirect(`/d/${docId}?shareError=${encodeURIComponent(body.error ?? "Something went wrong.")}`);
}

export async function shareDocumentAction(formData: FormData) {
  const userId = await actingUserId();
  const docId = String(formData.get("documentId") ?? "");
  const targetUserId = String(formData.get("targetUserId") ?? "");
  const role = shareRoleSchema.parse(String(formData.get("role") ?? "viewer"));

  try {
    await addShare(userId, docId, targetUserId, role);
  } catch (error) {
    return shareErrorRedirect(docId, error);
  }
  revalidatePath(`/d/${docId}`);
  redirect(`/d/${docId}`);
}

export async function updateShareRoleAction(formData: FormData) {
  const userId = await actingUserId();
  const docId = String(formData.get("documentId") ?? "");
  const targetUserId = String(formData.get("targetUserId") ?? "");
  const role = shareRoleSchema.parse(String(formData.get("role") ?? "viewer"));
  try {
    await updateShareRole(userId, docId, targetUserId, role);
  } catch (error) {
    return shareErrorRedirect(docId, error);
  }
  revalidatePath(`/d/${docId}`);
  redirect(`/d/${docId}`);
}

export async function removeShareAction(formData: FormData) {
  const userId = await actingUserId();
  const docId = String(formData.get("documentId") ?? "");
  const targetUserId = String(formData.get("targetUserId") ?? "");
  if (!idSchema.safeParse(targetUserId).success) return;
  try {
    await removeShare(userId, docId, targetUserId);
  } catch (error) {
    return shareErrorRedirect(docId, error);
  }
  revalidatePath(`/d/${docId}`);
  redirect(`/d/${docId}`);
}
