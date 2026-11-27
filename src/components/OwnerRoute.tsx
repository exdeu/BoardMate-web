import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { getStoredUser } from "../lib/api";
import { getHomePath, normalizeRole } from "../lib/roles";

/** Keeps the owner workspace (My Listings, dashboard, etc.) available to owners only. */
export default function OwnerRoute({ children }: { children: ReactNode }) {
  const user = getStoredUser();
  const role = normalizeRole(user?.role);

  if (role === "owner") return <>{children}</>;

  // Signed-in users are sent to their own workspace instead of being shown owner-only content.
  return <Navigate to={user ? getHomePath(role) : "/login"} replace />;
}
