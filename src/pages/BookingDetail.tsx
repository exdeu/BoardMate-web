import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router"
import BottomNav from "../components/BottomNav"
import { api, type Booking, type Listing } from "../lib/api"

export default function BookingDetail() {
  const navigate = useNavigate()
  const { id = "" } = useParams()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!id) return
    let active = true
    setLoading(true)
    api
      .getBooking(id)
      .then(async (b) => {
        if (!active) return
        setBooking(b)
        try {
          const l = await api.getListing(b.listingId)
          if (active) setListing(l)
        } catch {
          /* ignore */
        }
      })
      .catch((e) => {
        if (active)
          setError(e instanceof Error ? e.message : "Failed to load booking")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  if (loading)
    return (
      <div className="min-h-dvh flex items-center justify-center text-gray-500">
        Loading booking…
      </div>
    )
  if (error || !booking)
    return (
      <div className="min-h-dvh flex items-center justify-center text-red-600 px-6 text-center">
        {error || "Booking not found"}
      </div>
    )

  const completed =
    booking.status === "completed" ||
    booking.status === "accepted" ||
    booking.status === "confirmed"
  const from = new Date(booking.moveInDate)
  const to = new Date(from)
  to.setMonth(to.getMonth() + booking.durationMonths)

  return (
    <div className="min-h-dvh bg-slate-50 pb-24">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-5xl mx-auto h-16 px-3 sm:px-5 flex items-center justify-between gap-3">
          <button
            onClick={() => navigate(-1 as any)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            ← <span className="hidden sm:inline">Back</span>
          </button>
          <div className="text-center">
            <p className="font-bold text-gray-900">Booking details</p>
            <p className="text-xs text-gray-400">{booking.reference}</p>
          </div>
          <button
            onClick={() => navigate("/messages")}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Messages
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-5 py-5 sm:py-7 space-y-5">
        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="grid md:grid-cols-[280px_1fr]">
            <img
              src={
                listing?.photos?.[0] ||
                "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=900&h=600&fit=crop&auto=format"
              }
              alt={booking.listingTitle}
              className="w-full h-56 md:h-full object-cover"
            />
            <div className="p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full capitalize ${
                    completed
                      ? "bg-emerald-100 text-emerald-700"
                      : booking.status === "pending"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {booking.status}
                </span>
                <span className="text-xs text-gray-400">
                  {booking.reference}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mt-4">
                {booking.listingTitle}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {listing?.location || "—"}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100">
                <div>
                  <p className="text-xs text-gray-400">Move-in</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">
                    {from.toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">End date</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">
                    {to.toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Duration</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">
                    {booking.durationMonths} month
                    {booking.durationMonths > 1 ? "s" : ""}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Monthly rent</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">
                    ₱{Number(booking.monthlyRent).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Total due</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">
                    ₱{Number(booking.totalDue).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Created</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">
                    {new Date(booking.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate(`/listing/${booking.listingId}`)}
                className="mt-6 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View property details →
              </button>
            </div>
          </div>
        </section>

        <div className="grid lg:grid-cols-[1fr_340px] gap-5 items-start">
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
            <h2 className="font-bold text-gray-900">Booking information</h2>
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4 mt-5">
              {[
                { label: "Booking reference", value: booking.reference },
                { label: "Status", value: booking.status },
                {
                  label: "Security deposit",
                  value: `₱${Number(booking.deposit).toLocaleString()}`,
                },
                {
                  label: "Advance rent",
                  value: `₱${Number(booking.advanceRent).toLocaleString()}`,
                },
                { label: "Renter", value: booking.renterName || "—" },
                { label: "Owner", value: booking.ownerName || "—" },
              ].map((item) => (
                <div key={item.label} className="border-b border-gray-100 pb-3">
                  <p className="text-xs text-gray-400">{item.label}</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1 capitalize">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <aside className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              People
            </p>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs text-gray-400">Owner</p>
                <p className="font-semibold text-gray-900 mt-0.5">
                  {booking.ownerName || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Renter</p>
                <p className="font-semibold text-gray-900 mt-0.5">
                  {booking.renterName || "—"}
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate("/messages")}
              className="w-full mt-5 border border-blue-200 text-blue-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-blue-50"
            >
              Open messages
            </button>
          </aside>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
