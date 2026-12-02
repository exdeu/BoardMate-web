import { Navigate, Outlet, useLocation } from "react-router"
import { getStoredUser } from "../lib/api"
import { normalizeRole } from "../lib/roles"

const GUEST_ALLOWED_PATHS = new Set(["/", "/login", "/register"])

function normalizePath(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname
}

/** Redirects guests from member pages while allowing public listing details. */
export default function MemberRoute() {
  const user = getStoredUser()
  const { pathname } = useLocation()
  const role = normalizeRole(user?.role)
  const path = normalizePath(pathname)
  const isPublicListingDetail = /^\/listing\/\d+$/.test(path)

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

  // Keep member pages private while allowing guests to view listing details.
  if (!user || role === "guest") {
    if (!GUEST_ALLOWED_PATHS.has(path) && !isPublicListingDetail) {
      return <Navigate to="/login" replace />
    }
  }

  return <Outlet />
}
