import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import BottomNav from "../components/BottomNav"
import UserProfileLink from "../components/UserProfileLink"
import {
  api,
  getStoredUser,
  type Booking,
  type MessageThread,
  type NotificationItem,
} from "../lib/api"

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
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 sm:p-4 space-y-1.5">
      <span className="text-lg sm:text-xl">{icon}</span>
      <div>
        <p className="text-lg sm:text-xl font-bold text-gray-900 leading-tight truncate">
          {value}
        </p>
        <p className="text-[11px] sm:text-sm text-gray-500 mt-0.5 truncate">
          {label}
        </p>
      </div>
      <p className="hidden sm:block text-xs text-gray-400 border-t border-gray-50 pt-1.5">
        {sub}
      </p>
    </div>
  )
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString()
}

function statusClass(status: string) {
  const value = status.toLowerCase()
  if (value === "pending") return "bg-amber-50 text-amber-700 border-amber-200"
  if (value === "accepted" || value === "confirmed")
    return "bg-emerald-50 text-emerald-700 border-emerald-200"
  return "bg-gray-100 text-gray-600 border-gray-200"
}

export default function CustomerDashboard() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const userId = user?.id ?? 0
  const [bookings, setBookings] = useState<Booking[]>([])
  const [threads, setThreads] = useState<MessageThread[]>([])
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    Promise.all([
      api.getBookings(userId, "renter"),
      api.getThreads(userId),
      api.getNotifications(userId),
    ])
      .then(([b, t, n]) => {
        if (!active) return
        setBookings(b)
        setThreads(t)
        setNotifications(n)
        setError("")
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
  }, [userId, reloadKey])

  const activeBookings = useMemo(
    () =>
      bookings.filter((b) =>
        ["accepted", "confirmed"].includes(b.status.toLowerCase()),
      ),
    [bookings],
  )
  const pendingBookings = useMemo(
    () => bookings.filter((b) => b.status.toLowerCase() === "pending"),
    [bookings],
  )
  const unreadMessages = useMemo(
    () =>
      threads.reduce((total, thread) => total + (thread.unreadCount ?? 0), 0),
    [threads],
  )
  const unreadNotifications = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications],
  )

  return (
    <div className="flex h-dvh min-h-0 bg-gray-50 overflow-hidden">
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-5 gap-4 shrink-0">
          <div>
            <h1 className="text-base font-bold text-gray-900">Dashboard</h1>
            <p className="text-xs text-gray-400 hidden sm:block">
              Your rentals at a glance
            </p>
          </div>
          <button
            onClick={() => navigate("/listings")}
            className="hidden sm:flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
          >
            Browse listings
          </button>
        </header>

        <main className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 pb-24 space-y-3 sm:space-y-4">
          {loading ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center text-gray-500">
              Loading dashboard…
            </div>
          ) : error ? (
            <div className="bg-white border border-red-100 rounded-2xl p-8 text-center space-y-3">
              <p className="text-red-600">{error}</p>
              <button
                onClick={() => setReloadKey((key) => key + 1)}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
                <StatCard
                  icon="🏠"
                  label="Active bookings"
                  value={`${activeBookings.length}`}
                  sub="Accepted or confirmed rentals"
                />
                <StatCard
                  icon="📋"
                  label="Pending requests"
                  value={`${pendingBookings.length}`}
                  sub="Awaiting owner response"
                />
                <StatCard
                  icon="💬"
                  label="Unread messages"
                  value={`${unreadMessages}`}
                  sub="Across all conversations"
                />
                <StatCard
                  icon="🔔"
                  label="Unread notifications"
                  value={`${unreadNotifications}`}
                  sub="Check notifications page"
                />
              </div>

              <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 border-b border-gray-100">
                  <h2 className="font-bold text-gray-900">Your bookings</h2>
                  <button
                    onClick={() => navigate("/bookings")}
                    className="text-sm text-blue-600 font-semibold hover:underline"
                  >
                    View all
                  </button>
                </div>
                <div className="divide-y divide-gray-50">
                  {bookings.length === 0 ? (
                    <div className="px-4 py-6 sm:py-8 text-center text-gray-500">
                      No bookings yet. Find a place to get started.
                    </div>
                  ) : (
                    bookings.slice(0, 8).map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-start justify-between gap-3 px-3 py-2.5 sm:px-4 sm:py-3"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">
                            {booking.listingTitle}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            <UserProfileLink
                              userId={booking.ownerId}
                              className="font-medium text-blue-600 hover:underline"
                            >
                              {booking.ownerName}
                            </UserProfileLink>{" "}
                            · {booking.durationMonths} mo ·
                            Move-in {formatDate(booking.moveInDate)}
                          </p>
                          <p className="text-xs text-blue-600 font-medium mt-1">
                            {booking.reference}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize shrink-0 ${statusClass(
                            booking.status,
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 border-b border-gray-100">
                  <h2 className="font-bold text-gray-900">Recent messages</h2>
                  <button
                    onClick={() => navigate("/messages")}
                    className="text-sm text-blue-600 font-semibold hover:underline"
                  >
                    View all
                  </button>
                </div>
                <div className="divide-y divide-gray-50">
                  {threads.length === 0 ? (
                    <div className="px-4 py-6 sm:py-8 text-center text-gray-500">
                      No conversations yet.
                    </div>
                  ) : (
                    threads.slice(0, 5).map((thread) => (
                      <div
                        key={thread.id}
                        className="w-full flex items-center justify-between gap-3 px-3 py-2.5 sm:px-4 sm:py-3 hover:bg-blue-50/50"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">
                            <UserProfileLink
                              userId={
                                thread.renterId === userId
                                  ? thread.ownerId
                                  : thread.renterId
                              }
                              className="hover:text-blue-600 hover:underline"
                            >
                              {thread.renterId === userId
                                ? thread.ownerName
                                : thread.renterName}
                            </UserProfileLink>
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate("/messages")}
                            className="w-full text-left text-xs text-gray-500 truncate mt-0.5"
                          >
                            {thread.lastMessagePreview || thread.listingTitle}
                          </button>
                        </div>
                        <div className="shrink-0 flex items-center gap-2">
                          {thread.unreadCount > 0 && (
                            <span className="min-w-4 h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                              {thread.unreadCount > 99
                                ? "99+"
                                : thread.unreadCount}
                            </span>
                          )}
                          <span className="text-xs text-gray-400">
                            {formatDate(thread.lastMessageAt)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </>
          )}
        </main>
        <BottomNav />
      </div>
    </div>
  )
}
