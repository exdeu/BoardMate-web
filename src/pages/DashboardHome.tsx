import { Navigate } from "react-router"
import { getStoredUser } from "../lib/api"
import { getHomePath, normalizeRole } from "../lib/roles"
import CustomerDashboard from "./CustomerDashboard"
import Dashboard from "./Dashboard"

/** Shows the workspace that matches the signed-in role. */
export default function DashboardHome() {
  const user = getStoredUser()
  const role = normalizeRole(user?.role)

  if (role === "customer") return <CustomerDashboard />
  if (role === "owner") return <Dashboard />
  return <Navigate to={user ? getHomePath(role) : "/login"} replace />
}
