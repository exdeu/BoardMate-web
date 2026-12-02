import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import {
  ComposedChart,
  Area,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import BottomNav from "../components/BottomNav"
import UserProfileLink from "../components/UserProfileLink"
import { api, getStoredUser, type Booking, type Listing } from "../lib/api"

const STAT_COLORS: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  late: "bg-amber-100 text-amber-700",
  pending: "bg-blue-100 text-blue-700",
  overdue: "bg-red-100 text-red-700",
  accepted: "bg-emerald-100 text-emerald-700",
  confirmed: "bg-emerald-100 text-emerald-700",
  declined: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-700",
}

const fmt = (n: number) => `₱${Math.round(n).toLocaleString()}`

function StatCard({
  label,
  value,
  sub,
}: {
  label: string
  value: string
  sub?: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-1.5">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
        {label}
      </p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
    </div>
  )
}

export default function Analytics() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const ownerId = user?.id
  const [bookings, setBookings] = useState<Booking[]>([])
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState<"overview" | "transactions">(
    "overview",
  )

  useEffect(() => {
    if (!ownerId) {
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    Promise.all([
      api.getBookings(ownerId, "landlord"),
      api.getOwnerListings(ownerId),
    ])
      .then(([b, l]) => {
        if (active) {
          setBookings(b)
          setListings(l)
          setError("")
        }
      })
      .catch((e) => {
        if (active)
          setError(
            e instanceof Error ? e.message : "Failed to load analytics data",
          )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [ownerId])

  const monthlyData = useMemo(() => {
    const map = new Map<string, {
      month: string
      revenue: number
      bookings: number
    }>()
    bookings.forEach((b) => {
      const d = new Date(b.createdAt)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
      const label = d.toLocaleString("en", { month: "short" })
      const prev = map.get(key) ?? { month: label, revenue: 0, bookings: 0 }
      const counted =
        b.status === "accepted" ||
        b.status === "confirmed" ||
        b.status === "pending"
      prev.revenue += counted ? Number(b.monthlyRent ?? 0) : 0
      prev.bookings += 1
      map.set(key, prev)
    })
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v)
  }, [bookings])

  const propertyRevenue = useMemo(() => {
    const map = new Map<string, number>()
    bookings.forEach((b) => {
      if (!(b.status === "accepted" || b.status === "confirmed")) return
      map.set(
        b.listingTitle,
        (map.get(b.listingTitle) ?? 0) + Number(b.monthlyRent ?? 0),
      )
    })
    return Array.from(map.entries())
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6)
  }, [bookings])

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {}
    bookings.forEach((b) => {
      counts[b.status] = (counts[b.status] ?? 0) + 1
    })
    const colors: Record<string, string> = {
      pending: "#3B82F6",
      accepted: "#22C55E",
      confirmed: "#22C55E",
      declined: "#EF4444",
      cancelled: "#94A3B8",
    }
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: colors[name] ?? "#64748B",
    }))
  }, [bookings])

  const totalRevenue = bookings
    .filter((b) => b.status === "accepted" || b.status === "confirmed")
    .reduce((s, b) => s + Number(b.monthlyRent ?? 0), 0)
  const pendingAmount = bookings
    .filter((b) => b.status === "pending")
    .reduce((s, b) => s + Number(b.totalDue ?? 0), 0)

  if (!ownerId) {
    return (
      <div className="min-h-dvh bg-gray-50 pb-24 flex items-center justify-center p-6">
        <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center max-w-md">
          <h1 className="text-xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-2">
            Please sign in to view analytics.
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
    <div className="min-h-dvh bg-gray-50 pb-24">
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            ← <span className="hidden sm:inline">Dashboard</span>
          </button>
          <span className="font-bold text-sm sm:text-base text-gray-900 text-center">
            Revenue Analytics
          </span>
          <div className="w-16" />
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-3 sm:px-5 py-5 sm:py-6 space-y-5 sm:space-y-6">
        {loading ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-500">
            Loading analytics…
          </div>
        ) : error ? (
          <div className="bg-white border border-red-100 rounded-2xl p-10 text-center text-red-600">
            {error}
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Revenue Report
              </h1>
              <p className="text-sm text-gray-400 mt-0.5">
                Based on bookings and listings from the database
              </p>
            </div>

            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <StatCard
                label="Confirmed revenue/mo"
                value={fmt(totalRevenue)}
                sub="Accepted/confirmed bookings"
              />
              <StatCard
                label="Pending amount"
                value={fmt(pendingAmount)}
                sub="Total due on pending bookings"
              />
              <StatCard
                label="Total bookings"
                value={`${bookings.length}`}
                sub="All booking records"
              />
              <StatCard
                label="Listings"
                value={`${listings.length}`}
                sub="Properties you own"
              />
            </div>

            <div className="flex gap-1 border-b border-gray-200">
              {(["overview", "transactions"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`px-4 py-2.5 text-sm font-semibold capitalize border-b-2 -mb-px transition-colors ${
                    activeTab === t
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {activeTab === "overview" && (
              <>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                  <div>
                    <h2 className="font-bold text-gray-900">
                      Bookings over time
                    </h2>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Derived from booking records
                    </p>
                  </div>
                  {monthlyData.length === 0 ? (
                    <div className="text-sm text-gray-500 py-8 text-center">
                      No booking data available to chart.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={220}>
                      <ComposedChart
                        data={monthlyData}
                        margin={{ top: 4, right: 4, left: -16, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#F1F5F9"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="month"
                          tick={{ fontSize: 11, fill: "#94A3B8" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: "#94A3B8" }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`}
                        />
                        <Tooltip
                          formatter={(v) => [fmt(Number(v)), "Revenue"]}
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid #E2E8F0",
                            fontSize: 12,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#3B82F6"
                          strokeWidth={2}
                          fill="#DBEAFE"
                          dot={false}
                          name="Revenue"
                        />
                        <Line
                          type="monotone"
                          dataKey="bookings"
                          stroke="#22C55E"
                          strokeWidth={2}
                          dot={false}
                          name="Bookings"
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                    <div>
                      <h2 className="font-bold text-gray-900">
                        Revenue by property
                      </h2>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Confirmed/accepted bookings
                      </p>
                    </div>
                    {propertyRevenue.length === 0 ? (
                      <div className="text-sm text-gray-500 py-8 text-center">
                        No confirmed bookings yet.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart
                          data={propertyRevenue}
                          layout="vertical"
                          margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#F1F5F9"
                            horizontal={false}
                          />
                          <XAxis
                            type="number"
                            tick={{ fontSize: 10, fill: "#94A3B8" }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(v) => `₱${v / 1000}k`}
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            tick={{ fontSize: 11, fill: "#64748B" }}
                            axisLine={false}
                            tickLine={false}
                            width={110}
                          />
                          <Tooltip
                            formatter={(v) => [fmt(Number(v)), "Revenue"]}
                            contentStyle={{
                              borderRadius: 12,
                              border: "1px solid #E2E8F0",
                              fontSize: 12,
                            }}
                          />
                          <Bar
                            dataKey="revenue"
                            radius={[0, 6, 6, 0]}
                            fill="#3B82F6"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                    <div>
                      <h2 className="font-bold text-gray-900">
                        Booking status
                      </h2>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Distribution from database
                      </p>
                    </div>
                    {statusData.length === 0 ? (
                      <div className="text-sm text-gray-500 py-8 text-center">
                        No bookings found.
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-start">
                        <div className="w-[160px] shrink-0">
                          <ResponsiveContainer width="100%" height={160}>
                            <PieChart>
                              <Pie
                                data={statusData}
                                innerRadius={48}
                                outerRadius={72}
                                paddingAngle={3}
                                dataKey="value"
                              >
                                {statusData.map((entry, i) => (
                                  <Cell key={i} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="w-full min-w-0 sm:w-auto sm:flex-1 space-y-2">
                          {statusData.map((s) => (
                            <div
                              key={s.name}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="flex items-center gap-2 text-gray-600">
                                <span
                                  className="w-3 h-3 rounded-full"
                                  style={{ background: s.color }}
                                />
                                {s.name}
                              </span>
                              <span className="font-semibold text-gray-900">
                                {s.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {activeTab === "transactions" && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50">
                        {[
                          "Reference",
                          "Renter",
                          "Property",
                          "Amount due",
                          "Move-in",
                          "Status",
                        ].map((h) => (
                          <th
                            key={h}
                            className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {bookings.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-10 text-center text-gray-500"
                          >
                            No booking transactions found.
                          </td>
                        </tr>
                      ) : (
                        bookings.map((b) => (
                          <tr
                            key={b.id}
                            className="hover:bg-gray-50 transition-colors cursor-pointer"
                            onClick={() => navigate(`/booking/${b.id}`)}
                          >
                            <td className="px-4 py-3.5 font-mono text-xs text-gray-500">
                              {b.reference}
                            </td>
                            <td className="px-4 py-3.5 font-medium text-gray-900 whitespace-nowrap">
                              {b.renterName ? (
                                <UserProfileLink
                                  userId={b.renterId}
                                  className="hover:text-blue-600 hover:underline"
                                >
                                  {b.renterName}
                                </UserProfileLink>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                              {b.listingTitle}
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-gray-900">
                              {fmt(Number(b.totalDue ?? 0))}
                            </td>
                            <td className="px-4 py-3.5 text-gray-500 whitespace-nowrap">
                              {new Date(b.moveInDate).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STAT_COLORS[b.status] ?? "bg-gray-100 text-gray-700"}`}
                              >
                                {b.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
