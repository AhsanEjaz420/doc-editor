import { z } from "zod";

export const MAX_CONTENT_CHARS = 200_000;
export const MAX_TITLE_CHARS = 120;

export const idSchema = z.uuid();

export const titleSchema = z.string().trim().min(1).max(MAX_TITLE_CHARS);

export const createDocumentSchema = z.object({
  title: titleSchema.optional(),
});

export const updateDocumentSchema = z.object({
  title: titleSchema.optional(),
  content: z.string().max(MAX_CONTENT_CHARS).optional(),
  baseVersion: z.number().int().positive(),
});

export const shareRoleSchema = z.enum(["viewer", "editor"]);

export const addShareSchema = z.object({
  userId: idSchema,
  role: shareRoleSchema,
});
