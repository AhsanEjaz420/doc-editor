/**
 * Document access rules. Pure and dependency-free so every server read and
 * write can share one tested gate.
 *
 * Roles: owner (implicit, via documents.owner_id) or a share row with
 * 'viewer' | 'editor'. No share row and not owner → no access.
 */
export type ShareRole = "viewer" | "editor";
export type Access = "owner" | ShareRole;
export type Action = "read" | "write" | "share" | "delete";

const ALLOWED: Record<Access, readonly Action[]> = {
  owner: ["read", "write", "share", "delete"],
  editor: ["read", "write"],
  viewer: ["read"],
};

/** Owner always wins; otherwise access comes from the share role, or none. */
export function resolveAccess(
  ownerId: string,
  shareRole: ShareRole | null | undefined,
  userId: string,
): Access | null {
  if (ownerId === userId) return "owner";
  return shareRole ?? null;
}

export function can(access: Access, action: Action): boolean {
  return ALLOWED[access].includes(action);
}
