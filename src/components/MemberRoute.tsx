import { Navigate, Outlet, useLocation } from "react-router"
import { getStoredUser } from "../lib/api"
import { normalizeRole } from "../lib/roles"

const GUEST_ALLOWED_PATHS = new Set(["/", "/login", "/register"])

function normalizePath(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname
}

/** Guests may only reach the landing page, auth screens, and listing details. */
function canGuestBrowse(path: string): boolean {
  return GUEST_ALLOWED_PATHS.has(path) || /^\/listing\/[^/]+$/.test(path)
}

/** Keeps admin in the admin console, owners out of listings, and guests signed in. */
export default function MemberRoute() {
  const user = getStoredUser()
  const { pathname } = useLocation()
  const role = normalizeRole(user?.role)
  const path = normalizePath(pathname)

  if (role === "admin") {
    return <Navigate to="/admin" replace />
  }

  // Only customers can browse the listings page.
  if (path === "/listings") {
    if (role === "owner") {
      return <Navigate to="/bookings" replace />
    }
    if (!user || role === "guest") {
      return <Navigate to="/login" replace />
    }
  }

  if (!user || role === "guest") {
    if (!canGuestBrowse(path)) {
      return <Navigate to="/login" replace />
    }
  }

  return <Outlet />
}
