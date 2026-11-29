import { Navigate, Outlet, useLocation } from "react-router"
import { getStoredUser } from "../lib/api"
import { normalizeRole } from "../lib/roles"

const GUEST_ALLOWED_PATHS = new Set(["/", "/login", "/register"])

function normalizePath(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname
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

  // Owner and customer pages (including listing details) require a signed-in user.
  if (!user || role === "guest") {
    if (!GUEST_ALLOWED_PATHS.has(path)) {
      return <Navigate to="/login" replace />
    }
  }

  return <Outlet />
}
