import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router"
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { api, getStoredUser, type Listing } from "../lib/api"

type Check = {
  id: string
  label: string
  detail: string
  passed: boolean
  critical?: boolean
}

type Evaluation = {
  listing: Listing
  checks: Check[]
  score: number
  level: "high" | "medium" | "low"
  verdict: "approved" | "ready" | "flagged"
}

const SAFETY_KEYWORDS = [
  "cctv",
  "security",
  "fire extinguisher",
  "smoke",
  "alarm",
  "sprinkler",
  "elevator",
  "first aid",
  "emergency",
]

const VERDICT_STYLES: Record<Evaluation["verdict"], string> = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ready: "bg-blue-50 text-blue-700 border-blue-200",
  flagged: "bg-amber-50 text-amber-700 border-amber-200",
}

const VERDICT_LABELS: Record<Evaluation["verdict"], string> = {
  approved: "Approved",
  ready: "Ready for review",
  flagged: "Needs attention",
}

function evaluate(listing: Listing): Evaluation {
  const amenities = listing.amenities ?? listing.tags ?? []
  const rules = listing.rules ?? []
  const photos = listing.photos ?? []
  const searchable = [
    listing.title,
    listing.description,
    listing.location,
    ...amenities,
    ...rules,
  ]
    .join(" ")
    .toLowerCase()

  const checks: Check[] = [
    {
      id: "identity",
      label: "Listing identity",
      detail: "Title, location, and category are present.",
      passed: !!(
        listing.title?.trim() &&
        listing.location?.trim() &&
        listing.category?.trim()
      ),
      critical: true,
    },
    {
      id: "description",
      label: "Property description",
      detail: "At least 40 characters describing the space.",
      passed: (listing.description ?? "").trim().length >= 40,
    },
    {
      id: "photos",
      label: "Photo evidence",
      detail: "At least one photo of the property is attached.",
      passed: photos.length > 0,
      critical: true,
    },
    {
      id: "safety",
      label: "Safety features declared",
      detail:
        "A safety-related amenity or rule is listed (CCTV, security, fire equipment, alarms, etc.).",
      passed: SAFETY_KEYWORDS.some((keyword) => searchable.includes(keyword)),
      critical: true,
    },
    {
      id: "rules",
      label: "House rules",
      detail: "At least one house rule is declared for the property.",
      passed: rules.length > 0,
    },
    {
      id: "approval",
      label: "Compliance approval",
      detail: "An admin reviewer has approved this listing.",
      passed: listing.verified,
      critical: true,
    },
  ]

  const score = Math.round(
    (checks.filter((check) => check.passed).length / checks.length) * 100,
  )
  const criticalFailures = checks.filter(
    (check) => check.critical && !check.passed,
  ).length
  const level =
    criticalFailures >= 2 || score < 50
      ? "high"
      : criticalFailures >= 1 || score < 85
        ? "medium"
        : "low"
  const verdict = listing.verified
    ? "approved"
    : level === "low"
      ? "ready"
      : "flagged"

  return { listing, checks, score, level, verdict }
}

function scoreColor(score: number) {
  return score >= 85
    ? "text-emerald-600"
    : score >= 50
      ? "text-amber-600"
      : "text-red-600"
}

function documentInfo(value: string) {
  const url = /^https?:\/\//i.test(value) ? value : null
  const [name, ...rest] = value.split(" - ")
  return {
    name: url ? value.split("/").pop() || value : name,
    detail: url ? null : rest.join(" - ") || null,
    url,
  }
}

export default function AdminCompliance() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [section, setSection] = useState<"overview" | "queue" | "guidelines">(
    "overview",
  )
  const [filter, setFilter] =
    useState<"all" | "flagged" | "ready" | "approved">("all")
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState("")

  useEffect(() => {
    let active = true
    api
      .getAdminListings()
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
  }, [])

  const evaluations = useMemo(() => listings.map(evaluate), [listings])

  const stats = useMemo(
    () => ({
      total: evaluations.length,
      approved: evaluations.filter((item) => item.verdict === "approved")
        .length,
      ready: evaluations.filter((item) => item.verdict === "ready").length,
      flagged: evaluations.filter((item) => item.verdict === "flagged").length,
    }),
    [evaluations],
  )

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return evaluations.filter((item) => {
      if (filter !== "all" && item.verdict !== filter) return false
      if (!term) return true
      return [
        item.listing.title,
        item.listing.ownerName,
        item.listing.location,
        item.listing.reference ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    })
  }, [evaluations, filter, query])

  const checkCoverage = useMemo(() => {
    const definitions = evaluations[0]?.checks ?? []
    return definitions.map((check) => ({
      name: check.label,
      passed: evaluations.filter(
        (item) => item.checks.find((c) => c.id === check.id)?.passed,
      ).length,
    }))
  }, [evaluations])

  const selected =
    evaluations.find((item) => item.listing.id === selectedId) ?? null

  function signOut() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    navigate("/login")
  }

  async function decide(verified: boolean) {
    if (!selected || saving) return
    setSaving(true)
    setNotice("")
    try {
      const updated = await api.setListingVerification(
        selected.listing.id,
        verified,
      )
      setListings((prev) =>
        prev.map((listing) =>
          listing.id === updated.id
            ? { ...listing, verified: updated.verified }
            : listing,
        ),
      )
      setNotice(
        verified
          ? "Listing approved and marked as verified."
          : "Approval revoked. Listing is flagged for follow-up.",
      )
    } catch (e) {
      setNotice(
        e instanceof Error ? e.message : "Failed to update verification",
      )
    } finally {
      setSaving(false)
    }
  }

  const sections = [
    {
      id: "overview" as const,
      label: "Overview",
      icon: "◫",
      count: null as number | null,
    },
    {
      id: "queue" as const,
      label: "Inspection queue",
      icon: "☑",
      count: stats.flagged + stats.ready,
    },
    {
      id: "guidelines" as const,
      label: "Guidelines",
      icon: "▤",
      count: null as number | null,
    },
  ]

  return (
    <div className="min-h-dvh bg-slate-50 text-gray-900">
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center text-lg">
              🛡️
            </div>
            <div>
              <p className="font-bold leading-tight">BoardMate Admin</p>
              <p className="text-xs text-gray-500">
                Safety &amp; compliance console
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
            <button
              onClick={signOut}
              className="text-sm font-semibold text-red-600 hover:text-red-700 border border-red-200 px-3 py-2 rounded-xl hover:bg-red-50 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-6 flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-56 shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto">
            {sections.map((item) => (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`shrink-0 flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  section === item.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-gray-600 hover:bg-white hover:text-blue-600"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                <span className="flex-1 text-left">{item.label}</span>
                {item.count !== null && item.count > 0 && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      section === item.id
                        ? "bg-white/20"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="hidden lg:block mt-5 rounded-2xl bg-white border border-gray-100 p-4 text-xs text-gray-500 leading-relaxed">
            Compliance decisions update the{" "}
            <span className="font-semibold text-gray-700">verified</span> badge
            shown on public listings.
          </div>
        </aside>

        <main className="flex-1 min-w-0 space-y-5">
          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-500">
              Loading listings…
            </div>
          ) : error ? (
            <div className="bg-white rounded-2xl border border-red-100 p-12 text-center text-red-600">
              {error}
            </div>
          ) : (
            <>
              {notice && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3">
                  {notice}
                </div>
              )}

              {section === "overview" && (
                <>
                  <div>
                    <h1 className="text-2xl font-bold">Compliance overview</h1>
                    <p className="text-sm text-gray-500 mt-1">
                      Automated checks are derived from every listing currently
                      in the database.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                    {[
                      {
                        label: "Total listings",
                        value: stats.total,
                        color: "text-gray-900",
                        hint: "Submitted by landlords",
                      },
                      {
                        label: "Approved",
                        value: stats.approved,
                        color: "text-emerald-600",
                        hint: "Verified by admin",
                      },
                      {
                        label: "Ready for review",
                        value: stats.ready,
                        color: "text-blue-600",
                        hint: "Checks mostly passed",
                      },
                      {
                        label: "Needs attention",
                        value: stats.flagged,
                        color: "text-amber-600",
                        hint: "Missing key safety data",
                      },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
                      >
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          {card.label}
                        </p>
                        <p className={`text-3xl font-bold mt-2 ${card.color}`}>
                          {card.value}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {card.hint}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid lg:grid-cols-2 gap-5">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                      <h2 className="font-semibold">Review status</h2>
                      <div className="h-56 mt-2">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                { name: "Approved", value: stats.approved },
                                { name: "Ready", value: stats.ready },
                                { name: "Flagged", value: stats.flagged },
                              ]}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={50}
                              outerRadius={80}
                              paddingAngle={3}
                            >
                              <Cell fill="#059669" />
                              <Cell fill="#2563eb" />
                              <Cell fill="#d97706" />
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                      <h2 className="font-semibold">
                        Checks passed across listings
                      </h2>
                      <div className="h-56 mt-2">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={checkCoverage}
                            layout="vertical"
                            margin={{ left: 0, right: 20 }}
                          >
                            <XAxis
                              type="number"
                              hide
                              domain={[0, stats.total]}
                            />
                            <YAxis
                              type="category"
                              dataKey="name"
                              width={125}
                              tick={{ fontSize: 11 }}
                            />
                            <Tooltip />
                            <Bar
                              dataKey="passed"
                              fill="#2563eb"
                              radius={[0, 6, 6, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        Each bar shows how many listings pass that check.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                      <h2 className="font-semibold">Priority inspections</h2>
                      <button
                        onClick={() => setSection("queue")}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                      >
                        View all
                      </button>
                    </div>
                    {evaluations.filter((item) => item.verdict !== "approved")
                      .length === 0 ? (
                      <p className="p-8 text-center text-sm text-gray-500">
                        All listings have been reviewed.
                      </p>
                    ) : (
                      <div className="divide-y divide-gray-50">
                        {evaluations
                          .filter((item) => item.verdict !== "approved")
                          .slice(0, 5)
                          .map((item) => (
                            <button
                              key={item.listing.id}
                              onClick={() => setSelectedId(item.listing.id)}
                              className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors"
                            >
                              <img
                                src={item.listing.photos?.[0]}
                                alt=""
                                className="w-12 h-12 rounded-xl object-cover bg-gray-100"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold truncate">
                                  {item.listing.title}
                                </p>
                                <p className="text-xs text-gray-500 truncate">
                                  {item.listing.ownerName} ·{" "}
                                  {item.listing.location}
                                </p>
                              </div>
                              <span
                                className={`text-xs font-bold px-2.5 py-1 rounded-full border ${VERDICT_STYLES[item.verdict]}`}
                              >
                                {VERDICT_LABELS[item.verdict]}
                              </span>
                              <span
                                className={`font-bold ${scoreColor(item.score)}`}
                              >
                                {item.score}%
                              </span>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {section === "queue" && (
                <>
                  <div>
                    <h1 className="text-2xl font-bold">Inspection queue</h1>
                    <p className="text-sm text-gray-500 mt-1">
                      Open a listing to review its safety and compliance
                      evidence.
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search title, owner, location, or reference"
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex gap-2 flex-wrap">
                      {(["all", "flagged", "ready", "approved"] as const).map(
                        (option) => (
                          <button
                            key={option}
                            onClick={() => setFilter(option)}
                            className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                              filter === option
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                          >
                            {option === "all" ? "All" : VERDICT_LABELS[option]}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  {filtered.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-500">
                      No listings match this filter.
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {filtered.map((item) => {
                        const missing = item.checks.filter(
                          (check) => !check.passed,
                        ).length
                        return (
                          <article
                            key={item.listing.id}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                          >
                            <img
                              src={item.listing.photos?.[0]}
                              alt=""
                              className="w-full h-36 object-cover bg-gray-100"
                            />
                            <div className="p-4 space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="font-semibold truncate">
                                    {item.listing.title}
                                  </p>
                                  <p className="text-xs text-gray-500 truncate">
                                    {item.listing.reference ??
                                      `LIST-${item.listing.id}`}
                                  </p>
                                </div>
                                <span
                                  className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border ${VERDICT_STYLES[item.verdict]}`}
                                >
                                  {VERDICT_LABELS[item.verdict]}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 truncate">
                                {item.listing.ownerName} ·{" "}
                                {item.listing.location}
                              </p>
                              <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>
                                  {item.checks.length - missing} of{" "}
                                  {item.checks.length} checks passed
                                </span>
                                <span
                                  className={`font-bold ${scoreColor(item.score)}`}
                                >
                                  {item.score}%
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    item.score >= 85
                                      ? "bg-emerald-500"
                                      : item.score >= 50
                                        ? "bg-amber-500"
                                        : "bg-red-500"
                                  }`}
                                  style={{ width: `${item.score}%` }}
                                />
                              </div>
                              <button
                                onClick={() => setSelectedId(item.listing.id)}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
                              >
                                Inspect listing
                              </button>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  )}
                </>
              )}

              {section === "guidelines" && (
                <>
                  <div>
                    <h1 className="text-2xl font-bold">
                      Inspection guidelines
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                      These are the checks used to derive each listing&apos;s
                      compliance score.
                    </p>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    {(evaluations[0]?.checks ?? []).map((check) => (
                      <div
                        key={check.id}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-semibold">{check.label}</h2>
                          {check.critical && (
                            <span className="text-xs font-bold px-2 py-1 rounded-full bg-red-50 text-red-600 border border-red-200">
                              Critical
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-2">
                          {check.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 text-sm text-blue-800 leading-relaxed">
                    <p className="font-semibold">How decisions work</p>
                    <p className="mt-1">
                      Approving a listing sets its public verification badge.
                      Revoking approval flags the listing as needing attention.
                      Automated checks are advisory — always inspect the listing
                      evidence before deciding.
                    </p>
                  </div>
                </>
              )}
            </>
          )}
        </main>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-gray-950/50 backdrop-blur-sm"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="w-full max-w-lg h-full bg-white shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-5 py-4 flex items-center justify-between">
              <h2 className="font-bold">Compliance inspection</h2>
              <button
                onClick={() => setSelectedId(null)}
                className="text-sm text-gray-500 hover:text-gray-900"
              >
                Close ✕
              </button>
            </div>
            <div className="p-5 space-y-5">
              <img
                src={selected.listing.photos?.[0]}
                alt=""
                className="w-full h-48 rounded-2xl object-cover bg-gray-100"
              />
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold">
                      {selected.listing.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {selected.listing.ownerName} ·{" "}
                      {selected.listing.reference ??
                        `LIST-${selected.listing.id}`}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border ${VERDICT_STYLES[selected.verdict]}`}
                  >
                    {VERDICT_LABELS[selected.verdict]}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {selected.listing.location}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Category: {selected.listing.category} · Status:{" "}
                  {selected.listing.status}
                </p>
              </div>

              <div className="rounded-2xl bg-gray-50 p-4 flex items-center justify-between">
                <span className="text-sm font-semibold">Compliance score</span>
                <span
                  className={`text-2xl font-bold ${scoreColor(selected.score)}`}
                >
                  {selected.score}%
                </span>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold">Checklist</h4>
                {selected.checks.map((check) => (
                  <div
                    key={check.id}
                    className={`rounded-xl border p-3 flex items-start gap-3 ${
                      check.passed
                        ? "border-emerald-100 bg-emerald-50/40"
                        : "border-amber-100 bg-amber-50/40"
                    }`}
                  >
                    <span
                      className={`text-lg leading-none ${
                        check.passed ? "text-emerald-600" : "text-amber-600"
                      }`}
                    >
                      {check.passed ? "✓" : "!"}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{check.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {check.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm">
                <h4 className="font-semibold">Listing description</h4>
                <p className="text-gray-600 whitespace-pre-line">
                  {selected.listing.description || "No description provided."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-semibold mb-1">Amenities / tags</h4>
                  {(
                    selected.listing.amenities ??
                    selected.listing.tags ??
                    []
                  ).join(", ") || "—"}
                </div>
                <div>
                  <h4 className="font-semibold mb-1">House rules</h4>
                  {(selected.listing.rules ?? []).join(" · ") || "—"}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="font-semibold">Uploaded documents</h4>
                  <span className="text-xs text-gray-400">
                    {(selected.listing.safetyProofs ?? []).length} attached
                  </span>
                </div>
                {(selected.listing.safetyProofs ?? []).length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-200 p-4 text-center text-xs text-gray-400">
                    No supporting documents were uploaded for this listing.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(selected.listing.safetyProofs ?? []).map(
                      (proof, index) => {
                        const info = documentInfo(proof)
                        const body = (
                          <>
                            <span className="w-9 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                              <svg
                                viewBox="0 0 24 24"
                                className="w-5 h-5 fill-none stroke-current"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <path d="M14 2v6h6" />
                                <path d="M8 13h8M8 17h6" />
                              </svg>
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium truncate">
                                {info.name}
                              </p>
                              {info.detail && (
                                <p className="text-xs text-gray-400">
                                  {info.detail}
                                </p>
                              )}
                            </div>
                            {info.url && (
                              <span className="text-xs font-semibold text-blue-600 shrink-0">
                                Open ↗
                              </span>
                            )}
                          </>
                        )
                        const rowClass =
                          "flex items-center gap-3 rounded-xl border border-gray-200 p-3"
                        return info.url ? (
                          <a
                            key={`${proof}-${index}`}
                            href={info.url}
                            target="_blank"
                            rel="noreferrer"
                            className={`${rowClass} hover:border-blue-300 hover:bg-blue-50/40 transition-colors`}
                          >
                            {body}
                          </a>
                        ) : (
                          <div key={`${proof}-${index}`} className={rowClass}>
                            {body}
                          </div>
                        )
                      },
                    )}
                  </div>
                )}
                {(selected.listing.safetyConfirmations ?? []).length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-xs text-gray-400">
                      Safety items confirmed:
                    </span>
                    {(selected.listing.safetyConfirmations ?? []).map((id) => (
                      <span
                        key={id}
                        className="text-[11px] font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-600 capitalize"
                      >
                        {id.replace(/-/g, " ")}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {notice && <p className="text-sm text-blue-700">{notice}</p>}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => decide(false)}
                  disabled={saving}
                  className="border border-amber-300 text-amber-700 font-semibold py-3 rounded-xl hover:bg-amber-50 disabled:opacity-50 transition-colors"
                >
                  Revoke / flag
                </button>
                <button
                  onClick={() => decide(true)}
                  disabled={saving}
                  className="bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? "Saving…" : "Approve listing"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
