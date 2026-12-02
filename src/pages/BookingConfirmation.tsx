import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router"
import BottomNav from "../components/BottomNav"
import UserProfileLink from "../components/UserProfileLink"
import { api, getStoredUser, type Booking } from "../lib/api"

export default function BookingConfirmation() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const bookingIdParam = searchParams.get("bookingId")
  const user = getStoredUser()
  const ownerId = user?.id
  const [bookings, setBookings] = useState<Booking[]>([])
  const [selectedId, setSelectedId] = useState<string>(bookingIdParam ?? "")
  const [selected, setSelected] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<"pending" | "confirmed" | "issue">(
    "pending",
  )

  useEffect(() => {
    if (!ownerId) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    api
      .getBookings(ownerId, "landlord")
      .then((data) => {
        if (!active) return
        const pendingFirst = [...data].sort((a, b) =>
          a.status === "pending" ? -1 : 1,
        )
        setBookings(pendingFirst)
        const initial =
          bookingIdParam ||
          String(
            pendingFirst.find((b) => b.status === "pending")?.id ??
              pendingFirst[0]?.id ??
              "",
          )
        setSelectedId(initial)
        setError("")
      })
      .catch((e) => {
        if (active)
          setError(e instanceof Error ? e.message : "Failed to load bookings")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [ownerId, bookingIdParam])

  useEffect(() => {
    if (!selectedId) {
      setSelected(null)
      return
    }
    let active = true
    api
      .getBooking(selectedId)
      .then((b) => {
        if (active) {
          setSelected(b)
          setStatus(
            b.status === "accepted" || b.status === "confirmed"
              ? "confirmed"
              : b.status === "declined" || b.status === "cancelled"
                ? "issue"
                : "pending",
          )
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [selectedId])

  async function confirmTransaction() {
    if (!selected) return
    setBusy(true)
    try {
      const updated = await api.updateBookingStatus(selected.id, "confirmed")
      setSelected(updated)
      setStatus("confirmed")
      setBookings((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b)),
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to confirm booking")
    } finally {
      setBusy(false)
    }
  }

  async function flagIssue() {
    if (!selected) return
    setBusy(true)
    try {
      const updated = await api.updateBookingStatus(selected.id, "declined")
      setSelected(updated)
      setStatus("issue")
      setBookings((prev) =>
        prev.map((b) => (b.id === updated.id ? updated : b)),
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update booking")
    } finally {
      setBusy(false)
    }
  }

  if (!ownerId) {
    return (
      <div className="min-h-dvh bg-slate-50 pb-24 flex items-center justify-center p-6">
        <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center max-w-md">
          <h1 className="text-xl font-bold text-gray-900">
            Transaction confirmation
          </h1>
          <p className="text-gray-500 mt-2">
            Please sign in as an owner to review bookings.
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
    <div className="min-h-dvh bg-slate-50 pb-24">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto h-16 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4">
          <button
            onClick={() => navigate(-1 as any)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            ← <span className="hidden sm:inline">Back</span>
          </button>
          <div className="text-center">
            <p className="font-bold text-gray-900">Transaction confirmation</p>
            <p className="text-xs text-gray-400">Owner review</p>
          </div>
          <button
            onClick={() => navigate("/messages")}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Messages
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5 sm:py-6 space-y-5 sm:space-y-6">
        {loading ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-500">
            Loading bookings…
          </div>
        ) : error ? (
          <div className="bg-white border border-red-100 rounded-2xl p-10 text-center text-red-600">
            {error}
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-500">
            No bookings found in the database for this owner.
          </div>
        ) : (
          <>
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 sm:p-5">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Select booking
              </label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.reference} · {b.listingTitle} · {b.renterName} ·{" "}
                    {b.status}
                  </option>
                ))}
              </select>
            </div>

            {selected && (
              <>
                {status === "pending" && (
                  <div className="rounded-2xl bg-blue-600 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 shadow-lg shadow-blue-600/10">
                    <div className="flex-1">
                      <h1 className="text-xl font-bold">
                        Booking pending review
                      </h1>
                      <p className="text-blue-100 text-sm mt-1">
                        Review booking {selected.reference} for ₱
                        {Number(selected.totalDue).toLocaleString()} and confirm
                        or decline.
                      </p>
                    </div>
                    <p className="text-sm text-blue-100 shrink-0">
                      Created {new Date(selected.createdAt).toLocaleString()}
                    </p>
                  </div>
                )}
                {status === "confirmed" && (
                  <div className="rounded-2xl bg-emerald-600 text-white p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1">
                      <h1 className="text-xl font-bold">Booking confirmed</h1>
                      <p className="text-emerald-100 text-sm mt-1">
                        This booking has been confirmed and saved.
                      </p>
                    </div>
                    <button
                      onClick={() => navigate("/dashboard")}
                      className="bg-white text-emerald-700 text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-emerald-50 transition-colors"
                    >
                      View dashboard
                    </button>
                  </div>
                )}
                {status === "issue" && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6">
                    <h1 className="text-lg font-bold text-amber-950">
                      Booking declined/flagged
                    </h1>
                    <p className="text-sm text-amber-800 mt-1">
                      This booking status has been updated in the database.
                    </p>
                  </div>
                )}

                <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
                  <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                      Transaction
                    </p>
                    <h2 className="font-bold text-gray-900 mt-1">
                      Payment details
                    </h2>
                    <div className="mt-4 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 text-white p-5 sm:p-6">
                      <p className="text-sm text-blue-100">Total due</p>
                      <p className="text-3xl sm:text-4xl font-bold mt-1">
                        ₱{Number(selected.totalDue).toLocaleString()}
                      </p>
                      <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-white/15 text-sm">
                        <div>
                          <p className="text-xs text-blue-200">Reference</p>
                          <p className="font-semibold mt-1">
                            {selected.reference}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-blue-200">Status</p>
                          <p className="font-semibold mt-1 capitalize">
                            {selected.status}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-5 divide-y divide-gray-100 text-sm">
                      <div className="flex justify-between py-3">
                        <span className="text-gray-500">Security deposit</span>
                        <span className="font-semibold text-gray-900">
                          ₱{Number(selected.deposit).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between py-3">
                        <span className="text-gray-500">Advance rent</span>
                        <span className="font-semibold text-gray-900">
                          ₱{Number(selected.advanceRent).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between pt-4 text-base">
                        <span className="font-bold text-gray-900">
                          Total due
                        </span>
                        <span className="font-bold text-blue-600">
                          ₱{Number(selected.totalDue).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </section>

                  <aside className="space-y-5 lg:sticky lg:top-20">
                    <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
                      <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">
                        Booking {selected.reference}
                      </p>
                      <h2 className="font-bold text-gray-900 mt-1">
                        {selected.listingTitle}
                      </h2>
                      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-100 text-sm">
                        <div>
                          <p className="text-xs text-gray-400">Move-in</p>
                          <p className="font-semibold text-gray-800 mt-0.5">
                            {new Date(selected.moveInDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400">Lease</p>
                          <p className="font-semibold text-gray-800 mt-0.5">
                            {selected.durationMonths} months
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400">Monthly rent</p>
                          <p className="font-semibold text-gray-800 mt-0.5">
                            ₱{Number(selected.monthlyRent).toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400">Renter</p>
                          <p className="font-semibold text-gray-800 mt-0.5">
                            {selected.renterName ? (
                              <UserProfileLink
                                userId={selected.renterId}
                                className="hover:text-blue-600 hover:underline"
                              >
                                {selected.renterName}
                              </UserProfileLink>
                            ) : (
                              "—"
                            )}
                          </p>
                        </div>
                      </div>
                    </section>

                    {selected.status === "pending" && (
                      <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
                        <h2 className="font-bold text-gray-900">
                          Update booking
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                          Confirm or decline this booking request.
                        </p>
                        <button
                          onClick={confirmTransaction}
                          disabled={busy}
                          className="w-full mt-4 bg-blue-600 text-white font-bold text-sm py-3 rounded-xl hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
                        >
                          {busy ? "Saving…" : "Confirm booking"}
                        </button>
                        <button
                          onClick={flagIssue}
                          disabled={busy}
                          className="w-full mt-2 border border-red-200 text-red-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-red-50 disabled:opacity-50 transition-colors"
                        >
                          Decline booking
                        </button>
                      </section>
                    )}
                  </aside>
                </div>
              </>
            )}
          </>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
