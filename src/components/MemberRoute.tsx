import { Navigate, Outlet, useLocation } from "react-router"
import { getStoredUser } from "../lib/api"
import { normalizeRole } from "../lib/roles"

const GUEST_ALLOWED_PATHS = new Set(["/", "/listings", "/login", "/register"])

/** Guests may only browse public listings and reach the auth screens. */
function canGuestBrowse(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname
  return GUEST_ALLOWED_PATHS.has(path) || /^\/listing\/[^/]+$/.test(path)
}

/** Keeps admin accounts inside the admin console and guests in public browsing. */
export default function MemberRoute() {
  const user = getStoredUser()
  const { pathname } = useLocation()
  const role = normalizeRole(user?.role)

  if (role === "admin") {
    return <Navigate to="/admin" replace />
  }

  if (!user || role === "guest") {
    if (!canGuestBrowse(pathname)) {
      return <Navigate to="/listings" replace />
    }
  }

  return <Outlet />
}
