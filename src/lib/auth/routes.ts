import { ADMIN_ROLES } from "@/lib/constants";
import type { UserRole } from "@/types/database";

/** Canonical dashboard URL for a user role */
export function getDashboardPathForRole(
  role: UserRole | null | undefined
): string {
  if (role && ADMIN_ROLES.includes(role)) {
    return "/admin/dashboard";
  }
  return "/employee/dashboard";
}
