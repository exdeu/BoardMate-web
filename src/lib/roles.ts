import { getStoredUser, type User } from "./api";

export type AppRole = "customer" | "owner" | "admin" | "guest";

const CUSTOMER_ROLES = new Set(["renter", "customer", "tenant"]);
const OWNER_ROLES = new Set(["landlord", "owner"]);

/** Maps the role strings stored in the database/token to app-level roles. */
export function normalizeRole(role?: string | null): AppRole {
  const value = role?.trim().toLowerCase() ?? "";
  if (value === "admin") return "admin";
  if (OWNER_ROLES.has(value)) return "owner";
  if (CUSTOMER_ROLES.has(value)) return "customer";
  return "guest";
}

export function getCurrentRole(): AppRole {
  return normalizeRole(getStoredUser()?.role);
}

export function isOwner(user?: Pick<User, "role"> | null): boolean {
  return normalizeRole(user?.role) === "owner";
}

/** The default landing page for each role after login or a denied route. */
export function getHomePath(role: AppRole): string {
  if (role === "owner") return "/dashboard";
  if (role === "customer") return "/bookings";
  if (role === "admin") return "/admin";
  return "/listings";
}
