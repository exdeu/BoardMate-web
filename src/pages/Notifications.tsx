import { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import BottomNav from "../components/BottomNav"
import { api, getStoredUser, type NotificationItem } from "../lib/api"
import { refreshNavCounts } from "../lib/navCounts"

export default function Notifications() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const userId = user?.id ?? 0
  const [items, setItems] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  async function load() {
    if (!userId) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const data = await api.getNotifications(userId)
      setItems(data)
      setError("")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load notifications")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [userId])

  async function markAllRead() {
    if (!userId) return
    try {
      await api.markAllNotificationsRead(userId)
      await load()
      void refreshNavCounts()
    } catch {}
  }

  async function openItem(n: NotificationItem) {
    try {
      if (!n.isRead) {
        await api.markNotificationRead(n.id)
        void refreshNavCounts()
      }
    } catch {}
    if (n.link) navigate(n.link)
  }

  return (
    <div className="min-h-dvh bg-slate-50 pb-24">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-3xl mx-auto h-16 px-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1 as any)}
            className="text-sm font-medium text-gray-600 hover:text-blue-600"
          >
            ← Back
          </button>
          <h1 className="font-bold text-gray-900">Notifications</h1>
          <button
            onClick={markAllRead}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Mark all read
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-3">
        {!userId ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-500">
            Please sign in to view notifications.
          </div>
        ) : loading ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-500">
            Loading notifications…
          </div>
        ) : error ? (
          <div className="bg-white border border-red-100 rounded-2xl p-10 text-center text-red-600">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-500">
            No notifications from the database yet.
          </div>
        ) : (
          items.map((n) => (
            <button
              key={n.id}
              onClick={() => openItem(n)}
              className={`w-full text-left bg-white border rounded-2xl p-4 shadow-sm transition-colors ${
                n.isRead ? "border-gray-100" : "border-blue-200 bg-blue-50/30"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">{n.title}</p>
                  <p className="text-sm text-gray-600 mt-1">{n.body}</p>
                </div>
                {!n.isRead && (
                  <span className="mt-1 w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0" />
                )}
              </div>
              <p className="text-xs text-gray-400 mt-3">
                {new Date(n.createdAt).toLocaleString()}
              </p>
            </button>
          ))
        )}
      </main>
      <BottomNav />
    </div>
  )
}
