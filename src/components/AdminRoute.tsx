import type { ReactNode } from "react"
import { Link } from "react-router"
import { getStoredUser } from "../lib/api"

export default function AdminRoute({ children }: { children: ReactNode }) {
  const user = getStoredUser()
  const isAdmin = user?.role?.toLowerCase() === "admin"

  if (!isAdmin) {
    return (
      <div className="min-h-dvh bg-slate-50 flex items-center justify-center px-5">
        <div className="w-full max-w-sm bg-white rounded-3xl border border-gray-100 shadow-sm p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto text-3xl">
            🛡️
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Admin access required
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              {user
                ? "Your account does not have admin privileges. Admin accounts are provisioned directly in the database."
                : "Sign in with a provisioned admin account to open the compliance console."}
            </p>
          </div>
          <div className="space-y-2">
            <Link
              to={user ? "/" : "/login"}
              className="block w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors"
            >
              {user ? "Back to BoardMate" : "Sign in"}
            </Link>
            <Link
              to="/listings"
              className="block w-full text-sm text-gray-500 hover:text-blue-600 transition-colors"
            >
              Browse listings
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
