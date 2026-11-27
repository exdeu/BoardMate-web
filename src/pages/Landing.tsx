import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import { api, type Listing } from "../lib/api"
import { isPubliclyVerified } from "../lib/verification"

function StarIcon() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="w-3.5 h-3.5 fill-blue-500"
      aria-hidden="true"
    >
      <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0z" />
    </svg>
  )
}

export default function Landing() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchVal, setSearchVal] = useState("")
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    api
      .getListings()
      .then((data) => {
        if (active) setListings(data)
      })
      .catch(() => {
        if (active) setListings([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const featured = useMemo(() => listings.slice(0, 4), [listings])
  const cityAreas = useMemo(() => {
    const counts = new Map<string, number>()
    listings.forEach((l) => {
      const area = (l.location || "Unknown").split(",")[0]?.trim() || "Unknown"
      counts.set(area, (counts.get(area) ?? 0) + 1)
    })
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => ({ name, count }))
  }, [listings])

  const stats = useMemo(() => {
    const verified = listings.filter(isPubliclyVerified).length
    const avgRating = listings.length
      ? listings.reduce((s, l) => s + (l.rating || 0), 0) / listings.length
      : 0
    return {
      total: listings.length,
      verifiedPct: listings.length
        ? Math.round((verified / listings.length) * 100)
        : 0,
      avgRating: avgRating ? avgRating.toFixed(1) : "0.0",
    }
  }, [listings])

  function goToListings(query?: string) {
    if (query && query.trim())
      navigate(`/listings?search=${encodeURIComponent(query.trim())}`)
    else navigate("/listings")
  }

  return (
    <div className="min-h-dvh bg-white font-sans overflow-x-hidden">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
              <svg
                viewBox="0 0 32 32"
                className="w-5 h-5 fill-white"
                aria-hidden="true"
              >
                <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
              </svg>
            </div>
            <span className="font-bold text-xl text-blue-600 tracking-tight">
              BoardMate
            </span>
          </button>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <button
              onClick={() => navigate("/listings")}
              className="hover:text-blue-600 transition-colors"
            >
              Browse
            </button>
            <a href="#cities" className="hover:text-blue-600 transition-colors">
              Locations
            </a>
          </nav>
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => navigate("/login")}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
            >
              Sign in
            </button>
            <button
              onClick={() => navigate("/login")}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
            >
              Get started
            </button>
          </div>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 fill-none stroke-current text-gray-700"
              strokeWidth="2"
            >
              {menuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-5 py-4 space-y-3 text-sm font-medium text-gray-700">
            <button
              onClick={() => {
                navigate("/listings")
                setMenuOpen(false)
              }}
              className="block w-full text-left py-2 hover:text-blue-600"
            >
              Browse listings
            </button>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => navigate("/login")}
                className="flex-1 py-2.5 border border-gray-300 rounded-xl text-center font-semibold hover:border-blue-400 transition-colors"
              >
                Sign in
              </button>
              <button
                onClick={() => navigate("/login")}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-center font-semibold hover:bg-blue-700 transition-colors"
              >
                Get started
              </button>
            </div>
          </div>
        )}
      </header>

      <section className="relative bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 overflow-hidden">
        <div className="relative max-w-6xl mx-auto px-5 pt-20 pb-28 md:pt-28 md:pb-36 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 text-white text-xs font-semibold px-4 py-2 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            {loading
              ? "Loading listings…"
              : `${stats.total} listings from database`}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-5 max-w-3xl mx-auto">
            Find your next home,
            <br />
            <span className="text-blue-200">not just a room.</span>
          </h1>
          <p className="text-blue-100 text-lg md:text-xl max-w-xl mx-auto mb-10 leading-relaxed">
            Browse boarding houses, studio units, and apartments from the
            BoardMate database.
          </p>
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl p-2 flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 text-gray-400 fill-none stroke-current shrink-0"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && goToListings(searchVal)}
                placeholder="Search by area or keyword"
                className="flex-1 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent"
              />
            </div>
            <button
              onClick={() => goToListings(searchVal)}
              className="sm:shrink-0 bg-blue-600 hover:bg-blue-700 transition-colors text-white font-semibold px-6 py-3 rounded-xl text-sm"
            >
              Search listings
            </button>
          </div>
        </div>
      </section>

      <section className="bg-blue-600 py-14">
        <div className="max-w-4xl mx-auto px-5 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div>
            <p className="text-4xl md:text-5xl font-bold text-white">
              {stats.total}
            </p>
            <p className="text-blue-200 text-sm mt-1.5">Active listings</p>
          </div>
          <div>
            <p className="text-4xl md:text-5xl font-bold text-white">
              {stats.verifiedPct}%
            </p>
            <p className="text-blue-200 text-sm mt-1.5">Verified properties</p>
          </div>
          <div>
            <p className="text-4xl md:text-5xl font-bold text-white">
              {stats.avgRating}★
            </p>
            <p className="text-blue-200 text-sm mt-1.5">Average rating</p>
          </div>
        </div>
      </section>

      <section id="cities" className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-12">
            <p className="text-blue-600 text-sm font-semibold uppercase tracking-widest mb-3">
              Browse by location
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
              Locations from listings
            </h2>
          </div>
          {cityAreas.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-500">
              {loading
                ? "Loading locations…"
                : "No location data available yet."}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {cityAreas.map((area) => (
                <button
                  key={area.name}
                  onClick={() =>
                    navigate(
                      `/listings?search=${encodeURIComponent(area.name)}`,
                    )
                  }
                  className="group relative rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-shadow p-6 text-left"
                >
                  <p className="text-gray-900 font-bold text-lg leading-tight">
                    {area.name}
                  </p>
                  <p className="text-blue-600 text-sm mt-1 font-semibold">
                    {area.count} listing{area.count === 1 ? "" : "s"}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-5">
          <div className="flex items-end justify-between mb-10 gap-4 flex-wrap">
            <div>
              <p className="text-blue-600 text-sm font-semibold uppercase tracking-widest mb-2">
                From the database
              </p>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Featured listings
              </h2>
            </div>
            <button
              onClick={() => navigate("/listings")}
              className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
            >
              View all listings →
            </button>
          </div>
          {loading ? (
            <div className="text-center text-gray-500 py-10">
              Loading listings…
            </div>
          ) : featured.length === 0 ? (
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-10 text-center text-gray-500">
              No listings available in the database yet.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((l) => (
                <button
                  key={l.id}
                  onClick={() => navigate(`/listing/${l.id}`)}
                  className="group text-left bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all overflow-hidden"
                >
                  <div className="relative aspect-[4/3] bg-blue-50 overflow-hidden">
                    <img
                      src={
                        l.photos?.[0] ||
                        "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=500&h=340&fit=crop&auto=format"
                      }
                      alt={l.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {isPubliclyVerified(l) && (
                      <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                        Verified
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-gray-900 text-sm line-clamp-2 leading-snug">
                        {l.title}
                      </p>
                      <span className="flex items-center gap-0.5 text-sm text-gray-700 shrink-0">
                        <StarIcon /> {l.rating ?? 0}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{l.location}</p>
                    <p className="text-sm font-bold text-gray-900 pt-1">
                      ₱{Number(l.price).toLocaleString()}
                      <span className="text-gray-400 font-normal text-xs">
                        /{l.period ?? "mo"}
                      </span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-blue-700 to-blue-500 relative overflow-hidden">
        <div className="relative max-w-3xl mx-auto px-5 text-center space-y-6">
          <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">
            Ready to find your
            <br />
            perfect space?
          </h2>
          <p className="text-blue-100 text-lg">
            Browse real listings from the database and connect with owners.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => navigate("/login")}
              className="w-full sm:w-auto bg-white text-blue-700 font-bold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors shadow-md"
            >
              Create account
            </button>
            <button
              onClick={() => navigate("/listings")}
              className="w-full sm:w-auto border-2 border-white/40 text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors"
            >
              Browse listings
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© 2026 BoardMate, Inc.</p>
          <p>Data-driven listing platform</p>
        </div>
      </footer>
    </div>
  )
}
