import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import BottomNav from "../components/BottomNav"
import {
  api,
  getStoredUser,
  type Booking,
  type DashboardSummary,
  type Listing,
} from "../lib/api"
import { isOwner } from "../lib/roles"
import { getVerification, hasVerificationIssue } from "../lib/verification"

function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string
  value: string
  sub: string
  icon: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-2xl">{icon}</span>
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      </div>
      <p className="text-xs text-gray-400 border-t border-gray-50 pt-2">
        {sub}
      </p>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const ownerId = user && isOwner(user) ? user.id : null
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [listings, setListings] = useState<Listing[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!ownerId) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    Promise.all([
      api.getDashboardSummary(ownerId),
      api.getOwnerListings(ownerId),
      api.getBookings(ownerId, "landlord"),
    ])
      .then(([s, l, b]) => {
        if (active) {
          setSummary(s)
          setListings(l)
          setBookings(b)
          setError("")
        }
      })
      .catch((e) => {
        if (active)
          setError(
            e instanceof Error ? e.message : "Failed to load dashboard data",
          )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [ownerId])

  const pendingBookings = useMemo(
    () => bookings.filter((b) => b.status === "pending"),
    [bookings],
  )

  if (!ownerId) {
    return (
      <div className="min-h-dvh bg-gray-50 pb-20 flex items-center justify-center p-6">
        <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center max-w-md">
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-2">
            Please sign in to view your dashboard data.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="mt-4 bg-blue-600 text-white font-semibold px-5 py-2.5 rounded-xl"
          >
            Sign in
          </button>
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="flex h-dvh min-h-0 bg-gray-50 overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-5 gap-4 shrink-0">
          <div>
            <h1 className="text-base font-bold text-gray-900">Dashboard</h1>
            <p className="text-xs text-gray-400 hidden sm:block">
              Live data from database
            </p>
          </div>
          {ownerId !== null && (
            <button
              onClick={() => navigate("/add-listing")}
              className="hidden sm:flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
            >
              + Add listing
            </button>
          )}
        </header>

        <main className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 pb-24 space-y-4 sm:space-y-6">
          {loading ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-500">
              Loading dashboard…
            </div>
          ) : error ? (
            <div className="bg-white border border-red-100 rounded-2xl p-10 text-center text-red-600">
              {error}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <StatCard
                  icon="💰"
                  label="Monthly revenue"
                  value={`₱${Number(summary?.monthlyRevenue ?? 0).toLocaleString()}`}
                  sub="From accepted/confirmed bookings"
                />
                <StatCard
                  icon="🏠"
                  label="Total listings"
                  value={`${summary?.totalListings ?? 0}`}
                  sub={`${summary?.activeListings ?? 0} active/vacant, ${summary?.rentingListings ?? 0} renting`}
                />
                <StatCard
                  icon="📋"
                  label="Pending bookings"
                  value={`${summary?.pendingBookings ?? 0}`}
                  sub="Awaiting owner action"
                />
                <StatCard
                  icon="🔔"
                  label="Unread notifications"
                  value={`${summary?.unreadNotifications ?? 0}`}
                  sub="Check notifications page"
                />
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                  <h2 className="font-bold text-gray-900">Your listings</h2>
                  <button
                    onClick={() => navigate("/my-listings")}
                    className="text-sm text-blue-600 font-semibold hover:underline"
                  >
                    View all
                  </button>
                </div>
                <div className="divide-y divide-gray-50">
                  {listings.length === 0 ? (
                    <div className="px-5 py-10 text-center text-gray-500">
                      No listings found in database.
                    </div>
                  ) : (
                    listings.slice(0, 8).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-4 px-5 py-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-gray-900 truncate">
                              {p.title}
                            </p>
                            <span
                              className={`text-[10px] font-bold border px-2 py-0.5 rounded-full ${getVerification(p).meta.badge}`}
                            >
                              {getVerification(p).meta.label}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {p.location} · {p.status}
                            {hasVerificationIssue(p) && (
                              <span className="text-red-600 font-semibold">
                                {" "}
                                · Needs attention
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-semibold text-gray-900">
                            ₱{Number(p.price).toLocaleString()}
                          </p>
                          <p className="text-xs text-gray-400">
                            /{p.period ?? "mo"}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                  <h2 className="font-bold text-gray-900">Recent bookings</h2>
                  <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                    {pendingBookings.length} pending
                  </span>
                </div>
                <div className="divide-y divide-gray-50">
                  {bookings.length === 0 ? (
                    <div className="px-5 py-10 text-center text-gray-500">
                      No bookings found in database.
                    </div>
                  ) : (
                    bookings.slice(0, 10).map((b) => (
                      <div
                        key={b.id}
                        className="flex items-start justify-between gap-4 px-5 py-4"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">
                            {b.listingTitle}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {b.renterName} · {b.durationMonths} mo · Move-in{" "}
                            {new Date(b.moveInDate).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-blue-600 font-medium mt-1">
                            {b.reference}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${
                            b.status === "pending"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : b.status === "accepted" ||
                                  b.status === "confirmed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-gray-100 text-gray-600 border-gray-200"
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5 pb-24 md:pb-4">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <h2 className="font-bold text-gray-900 mb-4">
                    Quick actions
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {
                        icon: "🏠",
                        label: "Add new listing",
                        path: "/add-listing",
                      },
                      {
                        icon: "🏘️",
                        label: "Browse listings",
                        path: "/listings",
                      },
                      {
                        icon: "🗺️",
                        label: "View on map",
                        path: "/listings?view=map",
                      },
                      {
                        icon: "📊",
                        label: "My listings",
                        path: "/my-listings",
                      },
                      { icon: "💬", label: "Messages", path: "/messages" },
                      {
                        icon: "🔔",
                        label: "Notifications",
                        path: "/notifications",
                      },
                      { icon: "⚙️", label: "Profile", path: "/profile" },
                    ].map((action) => (
                      <button
                        key={action.label}
                        onClick={() => navigate(action.path)}
                        className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold bg-gray-50 text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors text-left"
                      >
                        <span className="text-lg shrink-0">{action.icon}</span>
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
        <BottomNav />
      </div>
    </div>
  )
}
