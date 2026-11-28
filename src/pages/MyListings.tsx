import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import BottomNav from "../components/BottomNav"
import { api, getStoredUser, type Listing } from "../lib/api"
import { isOwner } from "../lib/roles"
import {
  getListingIssues,
  getVerification,
  hasVerificationIssue,
  verificationReason,
} from "../lib/verification"

type ListingStatus = "pending" | "renting" | "vacant" | "active"
type Filter = "all" | "pending" | "renting" | "vacant" | "issues"

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  renting: "bg-emerald-50 text-emerald-700 border-emerald-200",
  vacant: "bg-gray-100 text-gray-600 border-gray-200",
  active: "bg-blue-50 text-blue-700 border-blue-200",
}

export default function MyListings() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const ownerId = user && isOwner(user) ? user.id : null
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")

  useEffect(() => {
    if (ownerId === null) {
      setListings([])
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    api
      .getOwnerListings(ownerId)
      .then((data) => {
        if (active) {
          setListings(data)
          setError("")
        }
      })
      .catch((e) => {
        if (active)
          setError(e instanceof Error ? e.message : "Failed to load listings")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [ownerId])

  const counts = useMemo(
    () => ({
      all: listings.length,
      pending: listings.filter((l) => l.status === "pending").length,
      renting: listings.filter((l) => l.status === "renting").length,
      vacant: listings.filter(
        (l) => l.status === "vacant" || l.status === "active",
      ).length,
      issues: listings.filter((l) => getListingIssues(l).length > 0).length,
    }),
    [listings],
  )

  const visibleListings = listings.filter((listing) => {
    const statusForFilter = (
      listing.status === "active" ? "vacant" : listing.status
    ) as Filter | string
    const matchesFilter =
      filter === "all" ||
      (filter === "issues"
        ? getListingIssues(listing).length > 0
        : statusForFilter === filter)
    const searchText =
      `${listing.title} ${listing.location} ${listing.currentTenantName ?? ""}`.toLowerCase()
    return matchesFilter && searchText.includes(query.trim().toLowerCase())
  })

  function openListing(listing: Listing) {
    if (listing.status === "pending") {
      navigate("/booking-confirmation")
      return
    }
    navigate(`/listing/${listing.id}`)
  }

  return (
    <div className="min-h-dvh bg-slate-50 pb-24">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto h-16 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            <svg
              viewBox="0 0 20 20"
              className="w-4 h-4 fill-current"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414z"
                clipRule="evenodd"
              />
            </svg>
            <span className="hidden sm:inline">Dashboard</span>
          </button>
          <p className="font-bold text-gray-900">My listings</p>
          {ownerId !== null && (
            <button
              onClick={() => navigate("/add-listing")}
              className="inline-flex items-center gap-1.5 bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
            >
              <svg
                viewBox="0 0 20 20"
                className="w-4 h-4 fill-current"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 3a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H4a1 1 0 1 1 0-2h5V4a1 1 0 0 1 1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="hidden sm:inline">Add listing</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-blue-600">
              Owner workspace
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
              Manage your properties
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Track booking reviews, active tenants, and available units.
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-2">
            {counts.pending > 0 && (
              <button
                onClick={() => setFilter("pending")}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl hover:bg-amber-100 transition-colors"
              >
                <span className="w-2 h-2 bg-amber-500 rounded-full" />
                {counts.pending} booking confirmations need review
              </button>
            )}
            {counts.issues > 0 && (
              <button
                onClick={() => setFilter("issues")}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl hover:bg-red-100 transition-colors"
              >
                <span className="w-2 h-2 bg-red-500 rounded-full" />
                {counts.issues} listing{counts.issues > 1 ? "s" : ""} need
                attention
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
          {([
            {
              id: "all",
              label: "Total listings",
              count: counts.all,
              color: "text-gray-900",
              surface: "bg-white",
            },
            {
              id: "pending",
              label: "Pending",
              count: counts.pending,
              color: "text-amber-600",
              surface: "bg-amber-50/70",
            },
            {
              id: "renting",
              label: "Renting",
              count: counts.renting,
              color: "text-emerald-600",
              surface: "bg-emerald-50/70",
            },
            {
              id: "vacant",
              label: "Vacant",
              count: counts.vacant,
              color: "text-blue-600",
              surface: "bg-blue-50/70",
            },
            {
              id: "issues",
              label: "Issues",
              count: counts.issues,
              color: "text-red-600",
              surface: "bg-red-50/70",
            },
          ] as const).map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`text-left rounded-2xl border p-3 sm:p-4 transition-all ${item.surface} ${
                filter === item.id
                  ? "border-blue-500 ring-2 ring-blue-100"
                  : "border-gray-100 hover:border-blue-200"
              }`}
            >
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-gray-400 truncate">
                {item.label}
              </p>
              <p className={`text-2xl sm:text-3xl font-bold mt-1 sm:mt-2 ${item.color}`}>
                {item.count}
              </p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 flex flex-col sm:flex-row gap-3 sm:items-center">
          <div className="relative flex-1">
            <svg
              viewBox="0 0 24 24"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 fill-none stroke-gray-400"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search property, location, or tenant"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <p className="text-sm text-gray-500 px-1">
            <span className="font-semibold text-gray-900">
              {visibleListings.length}
            </span>{" "}
            shown
          </p>
        </div>

        {loading ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-8 sm:p-12 text-center text-gray-500">
            Loading listings…
          </div>
        ) : error ? (
          <div className="bg-white border border-red-100 rounded-2xl p-8 sm:p-12 text-center text-red-600">
            {error}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
            {visibleListings.map((listing) => {
              const image =
                listing.photos?.[0] ??
                "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=720&h=480&fit=crop&auto=format"
              const status = listing.status ?? "vacant"
              const verification = getVerification(listing)
              const issues = getListingIssues(listing)
              const blocked = hasVerificationIssue(listing)
              const issueDetail = blocked
                ? verificationReason(listing)
                : (issues[0]?.detail ?? verificationReason(listing))
              return (
                <article
                  key={listing.id}
                  className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md ${
                    blocked
                      ? "border-red-200"
                      : status === "pending"
                        ? "border-amber-200"
                        : "border-gray-100"
                  }`}
                >
                  <button
                    onClick={() => openListing(listing)}
                    className="w-full text-left"
                  >
                    <div className="relative h-32 sm:h-44 bg-gray-100">
                      <img
                        src={image}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-2 left-2 sm:top-3 sm:left-3 text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border capitalize ${STATUS_STYLES[status] ?? STATUS_STYLES.vacant}`}
                      >
                        {status}
                      </span>
                      <span
                        className={`absolute top-2 right-2 sm:top-3 sm:right-3 text-[10px] font-bold px-2 py-0.5 sm:py-1 rounded-full border ${verification.meta.badge}`}
                      >
                        {verification.meta.label}
                      </span>
                      <span className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 text-xs sm:text-sm font-bold text-gray-900 bg-white/95 backdrop-blur px-2 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-sm">
                        ₱{Number(listing.price ?? 0).toLocaleString()}
                        <span className="text-[10px] sm:text-xs font-medium text-gray-400">
                          /mo
                        </span>
                      </span>
                    </div>
                    {issues.length > 0 && (
                      <div
                        className={`mx-2 mt-2 sm:mx-3 sm:mt-3 rounded-xl border px-2.5 py-1.5 sm:px-3 sm:py-2 text-left ${
                          blocked
                            ? "border-red-200 bg-red-50"
                            : "border-amber-200 bg-amber-50"
                        }`}
                      >
                        <p
                          className={`text-xs font-bold ${
                            blocked ? "text-red-700" : "text-amber-700"
                          }`}
                        >
                          {blocked ? verification.meta.label : "Needs attention"} ·{" "}
                          {issues.length} issue{issues.length > 1 ? "s" : ""}
                        </p>
                        <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">
                          {issueDetail}
                        </p>
                        {issues.length > 1 && (
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            +{issues.length - 1} more in listing details
                          </p>
                        )}
                      </div>
                    )}
                    <div className="p-3 sm:p-4">
                      <p className="text-[10px] sm:text-xs font-mono text-gray-400">
                        {listing.reference ?? `LIST-${listing.id}`}
                      </p>
                      <h2 className="text-sm sm:text-base font-bold text-gray-900 mt-0.5 sm:mt-1 line-clamp-1">
                        {listing.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1 line-clamp-1">
                        {listing.location}
                      </p>
                      <div
                        className={`mt-3 sm:mt-4 rounded-xl p-2.5 sm:p-3 ${
                          status === "pending"
                            ? "bg-amber-50"
                            : status === "renting"
                              ? "bg-emerald-50"
                              : "bg-gray-50"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-gray-500">
                            {status === "renting" ? "Tenant" : "Availability"}
                          </p>
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {listing.currentTenantName ??
                              listing.availability ??
                              "No current tenant"}
                          </p>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {verification.reason ??
                            listing.statusDetail ??
                            listing.availability ??
                            "—"}
                        </p>
                      </div>
                    </div>
                  </button>
                  <div className="px-3 pb-3 sm:px-4 sm:pb-4 flex gap-2">
                    <button
                      onClick={() => openListing(listing)}
                      className={`flex-1 text-xs sm:text-sm font-semibold py-2 sm:py-2.5 rounded-xl transition-colors ${
                        status === "pending"
                          ? "bg-blue-600 text-white hover:bg-blue-700"
                          : "border border-gray-200 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {status === "pending"
                        ? "Review booking"
                        : status === "renting"
                          ? "View lease"
                          : "View listing"}
                    </button>
                    <button
                      onClick={() => navigate("/messages")}
                      className="w-9 h-9 sm:w-10 sm:h-10 border border-gray-200 text-gray-500 rounded-xl flex items-center justify-center hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-colors"
                      aria-label="Open messages"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-4 h-4 fill-none stroke-current"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {!loading && !error && visibleListings.length === 0 && (
          <div className="bg-white border border-gray-100 rounded-2xl p-8 sm:p-12 text-center">
            <p className="font-semibold text-gray-900">No listings found</p>
            <p className="text-sm text-gray-500 mt-1">
              Try another status or search term, or add a listing in the
              database.
            </p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
