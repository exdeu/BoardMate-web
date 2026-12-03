import { useEffect, useSyncExternalStore } from "react"
import { useNavigate, useLocation } from "react-router"
import {
  getNavCountsSnapshot,
  refreshNavCounts,
  subscribeNavCounts,
} from "../lib/navCounts"
import { getStoredUser } from "../lib/api"
import { getCurrentRole } from "../lib/roles"

function getProfileInitials() {
  const user = getStoredUser()
  if (!user) return null
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`
  return initials.toUpperCase() || user.email?.[0]?.toUpperCase() || null
}

const NAV_ITEMS = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </svg>
    ),
  },
  {
    label: "Listings",
    path: "/listings",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    label: "Bookings",
    path: "/bookings",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
        <path d="m9 16 2 2 4-4" />
      </svg>
    ),
  },
  {
    label: "My Listings",
    path: "/my-listings",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9 21v-7h6v7" />
      </svg>
    ),
  },
  {
    label: "Messages",
    path: "/messages",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    label: "Assistant",
    path: "/assistant",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 18H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5l-4 3v-3" />
        <path d="M8 10h.01M12 10h.01M16 10h.01" />
      </svg>
    ),
  },
  {
    label: "Notifications",
    path: "/notifications",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
  },
  {
    label: "Profile",
    path: "/profile",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
      </svg>
    ),
  },
  {
    label: "Settings",
    path: "/settings",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h9M17 18h3" />
        <circle cx="15" cy="6" r="2" />
        <circle cx="9" cy="12" r="2" />
        <circle cx="15" cy="18" r="2" />
      </svg>
    ),
  },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const counts = useSyncExternalStore(subscribeNavCounts, getNavCountsSnapshot)
  const profileInitials = getProfileInitials()
  const role = getCurrentRole()

  useEffect(() => {
    void refreshNavCounts()
  }, [pathname])

  // Guests can only browse listings, so the bottom navigation is hidden entirely.
  if (role === "guest") return null

  const ownerPaths = new Set(["/bookings", "/my-listings", "/messages", "/assistant", "/notifications", "/dashboard", "/profile", "/settings"])
  const customerPaths = new Set(["/listings", "/bookings", "/messages", "/assistant", "/notifications", "/dashboard", "/profile", "/settings"])
  const adminPaths = new Set(["/listings", "/notifications", "/profile", "/settings"])
  const navItems = NAV_ITEMS.filter((item) => {
    if (role === "owner") return ownerPaths.has(item.path)
    if (role === "customer") return customerPaths.has(item.path)
    return adminPaths.has(item.path)
  })

  return (
    <nav
      data-app-sidebar
      className="fixed bottom-0 left-0 right-0 z-[2000] bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)] md:bottom-auto md:top-0 md:right-auto md:h-dvh md:w-24 md:border-r md:border-t-0 md:pb-0"
    >
      <div className="flex items-stretch h-16 min-w-0 md:h-full md:flex-col md:justify-start md:gap-2 md:px-3 md:py-4 md:overflow-y-auto">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          aria-label="BoardMate dashboard"
          title="Dashboard"
          className="hidden md:flex w-full items-center justify-center py-2 text-blue-600 hover:text-blue-700"
        >
          <span className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
            <svg
              viewBox="0 0 32 32"
              className="w-5 h-5 fill-white"
              aria-hidden="true"
            >
              <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
            </svg>
          </span>
        </button>
        {navItems.map((item) => {
          const active = pathname === item.path
          const badge =
            item.path === "/messages"
              ? counts.messages
              : item.path === "/notifications"
                ? counts.notifications
                : 0
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`min-w-0 flex-1 flex flex-col items-center justify-center gap-1 px-0.5 transition-colors group relative
                md:flex-none md:w-full md:h-16 md:gap-1.5 md:rounded-xl md:px-1 md:py-2
                ${
                  active
                    ? "text-blue-600 md:bg-blue-50"
                    : "text-gray-400 hover:text-blue-600 md:hover:bg-gray-50"
                }`}
            >
              {item.path === "/profile" && profileInitials ? (
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ring-1 transition-all ${
                    active
                      ? "bg-blue-50 text-blue-600 ring-blue-500"
                      : "text-gray-500 ring-gray-200 group-hover:ring-blue-400"
                  }`}
                >
                  {profileInitials}
                </div>
              ) : (
                <span
                  className={
                    active ? "stroke-blue-600" : "group-hover:stroke-blue-600"
                  }
                >
                  {item.icon}
                </span>
              )}
              {badge > 0 && (
                <span className="absolute top-2 right-[calc(50%-18px)] md:right-[calc(50%-16px)] min-w-4 h-4 px-1 bg-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {badge > 99 ? "99+" : badge}
                </span>
              )}
              <span
                className={`w-full truncate text-center text-[9px] sm:text-[10px] font-medium md:text-[11px] ${
                  active ? "text-blue-600" : ""
                }`}
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
