import { useEffect, useState, type FormEvent } from "react"
import { useNavigate, useParams } from "react-router"
import BottomNav from "../components/BottomNav"
import UserProfileLink from "../components/UserProfileLink"
import { api, getStoredUser, type Booking, type Listing } from "../lib/api"
import { isOwner, normalizeRole } from "../lib/roles"

interface StatusMeta {
  label: string
  badge: string
}

const STATUS_META: Record<string, StatusMeta> = {
  pending: { label: "Pending", badge: "bg-amber-100 text-amber-700" },
  accepted: { label: "Accepted", badge: "bg-emerald-100 text-emerald-700" },
  confirmed: { label: "Confirmed", badge: "bg-emerald-100 text-emerald-700" },
  completed: { label: "Completed", badge: "bg-blue-100 text-blue-700" },
  declined: { label: "Declined", badge: "bg-red-100 text-red-700" },
  cancelled: { label: "Cancelled", badge: "bg-gray-200 text-gray-700" },
}

const APPROVED_STATUSES = new Set(["accepted", "confirmed", "completed"])

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString()
}

function formatMoney(value: number) {
  return `₱${Number(value).toLocaleString()}`
}

function leaseEndDate(booking: Booking) {
  return getLeaseEndDate(booking)?.toLocaleDateString() ?? "—"
}

function getLeaseEndDate(booking: Booking) {
  const start = new Date(booking.moveInDate)
  if (Number.isNaN(start.getTime())) return null

  const day = start.getDate()
  const end = new Date(start)
  end.setDate(1)
  end.setMonth(start.getMonth() + booking.durationMonths)
  const lastDay = new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate()
  end.setDate(Math.min(day, lastDay))
  return end
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status.toLowerCase()] ?? {
    label: status || "Unknown",
    badge: "bg-gray-100 text-gray-600",
  }
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${meta.badge}`}
    >
      {meta.label}
    </span>
  )
}

interface DetailItemProps {
  label: string
  value: string
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-1 text-sm font-semibold text-gray-900">{value}</p>
    </div>
  )
}

interface ReviewFormProps {
  title: string
  rating: number
  comment: string
  saving: boolean
  onRatingChange: (rating: number) => void
  onCommentChange: (comment: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

function ReviewForm({
  title,
  rating,
  comment,
  saving,
  onRatingChange,
  onCommentChange,
  onSubmit,
}: ReviewFormProps) {
  return (
    <form onSubmit={onSubmit} className="rounded-xl border border-gray-100 p-4">
      <h3 className="font-semibold text-gray-900">{title}</h3>
      <div className="mt-2 flex gap-1" aria-label={`${title} rating`}>
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            type="button"
            aria-label={`${score} star${score === 1 ? "" : "s"}`}
            aria-pressed={rating === score}
            onClick={() => onRatingChange(score)}
            className={`text-2xl leading-none ${
              score <= rating ? "text-amber-400" : "text-gray-300"
            }`}
          >
            ★
          </button>
        ))}
      </div>
      <label className="mt-3 block text-xs font-medium text-gray-600">
        Comment (optional)
        <textarea
          value={comment}
          onChange={(event) => onCommentChange(event.target.value)}
          rows={3}
          className="mt-1 w-full resize-y rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900"
          placeholder="Share a little about your experience"
        />
      </label>
      <button
        type="submit"
        disabled={saving || rating === 0}
        className="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Submitting…" : "Submit review"}
      </button>
    </form>
  )
}

export default function BookingDetail() {
  const navigate = useNavigate()
  const { id = "" } = useParams()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [updating, setUpdating] = useState(false)
  const [actionError, setActionError] = useState("")
  const [now, setNow] = useState(() => Date.now())
  const [reviewStatusLoading, setReviewStatusLoading] = useState(false)
  const [reviewStatusError, setReviewStatusError] = useState("")
  const [reviewReload, setReviewReload] = useState(0)
  const [hasListingReview, setHasListingReview] = useState(false)
  const [hasOwnerReview, setHasOwnerReview] = useState(false)
  const [propertyRating, setPropertyRating] = useState(0)
  const [propertyComment, setPropertyComment] = useState("")
  const [ownerRating, setOwnerRating] = useState(0)
  const [ownerComment, setOwnerComment] = useState("")
  const [reviewSaving, setReviewSaving] = useState<"property" | "owner" | null>(
    null,
  )
  const [reviewError, setReviewError] = useState("")

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!id) return
    let active = true
    setLoading(true)
    setActionError("")
    api
      .getBooking(id)
      .then(async (b) => {
        if (!active) return
        setBooking(b)
        try {
          const l = await api.getListing(b.listingId)
          if (active) setListing(l)
        } catch {
          /* the property details are optional on this page */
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

  const currentUser = getStoredUser()
  const isBookingRenter =
    !!booking &&
    currentUser?.id === booking.renterId &&
    normalizeRole(currentUser?.role) === "customer"

  useEffect(() => {
    if (
      !booking ||
      !isBookingRenter ||
      !APPROVED_STATUSES.has(booking.status.toLowerCase())
    ) {
      setReviewStatusLoading(false)
      return
    }

    let active = true
    setReviewStatusLoading(true)
    setReviewStatusError("")
    setHasListingReview(false)
    setHasOwnerReview(false)
    Promise.all([
      api.getListingReviews(booking.listingId, {
        reviewerId: booking.renterId,
        bookingId: booking.id,
      }),
      api.getUserReviews({
        reviewedUserId: booking.ownerId,
        reviewerId: booking.renterId,
        bookingId: booking.id,
      }),
    ])
      .then(([listingReviews, userReviews]) => {
        if (!active) return
        setHasListingReview(listingReviews.length > 0)
        setHasOwnerReview(userReviews.length > 0)
      })
      .catch((e) => {
        if (active)
          setReviewStatusError(
            e instanceof Error ? e.message : "Unable to check review status.",
          )
      })
      .finally(() => {
        if (active) setReviewStatusLoading(false)
      })

    return () => {
      active = false
    }
  }, [booking, isBookingRenter, reviewReload])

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

  const bookingId = booking.id
  const status = booking.status.toLowerCase()
  const pending = status === "pending"
  const canDecide = pending && isOwner(getStoredUser())
  const reviewEndDate = getLeaseEndDate(booking)
  const canReview =
    isBookingRenter &&
    APPROVED_STATUSES.has(status) &&
    reviewEndDate !== null &&
    reviewEndDate.getTime() <= now
  const durationLabel = `${booking.durationMonths} month${
    booking.durationMonths === 1 ? "" : "s"
  }`
  const outcomeLabel = APPROVED_STATUSES.has(status)
    ? "Approved"
    : status === "cancelled"
      ? "Cancelled"
      : status === "declined"
        ? "Declined"
        : "Not yet decided"
  const steps = [
    {
      title: "Request submitted",
      detail: `Requested on ${formatDate(booking.createdAt)}`,
      done: true,
    },
    {
      title: "Landlord review",
      detail: pending ? "Awaiting a decision" : "Review complete",
      done: !pending,
    },
    { title: "Outcome", detail: outcomeLabel, done: !pending },
  ]

  async function decide(nextStatus: "accepted" | "declined") {
    setUpdating(true)
    setActionError("")
    try {
      const updated = await api.updateBookingStatus(bookingId, nextStatus)
      setBooking(updated)
    } catch (e) {
      setActionError(
        e instanceof Error ? e.message : "Unable to update the booking.",
      )
    } finally {
      setUpdating(false)
    }
  }

  async function submitReview(
    target: "property" | "owner",
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    if (!canReview) return

    const rating = target === "property" ? propertyRating : ownerRating
    if (rating < 1 || rating > 5) {
      setReviewError("Select a star rating before submitting.")
      return
    }

    setReviewError("")
    setReviewSaving(target)
    try {
      if (target === "property") {
        await api.createListingReview({
          listingId: booking.listingId,
          bookingId,
          rating,
          comment: propertyComment.trim() || null,
        })
        setHasListingReview(true)
      } else {
        await api.createUserReview({
          reviewedUserId: booking.ownerId,
          bookingId,
          rating,
          comment: ownerComment.trim() || null,
        })
        setHasOwnerReview(true)
      }
    } catch (e) {
      setReviewError(
        e instanceof Error ? e.message : "Unable to submit your review.",
      )
      setReviewReload((value) => value + 1)
    } finally {
      setReviewSaving(null)
    }
  }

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
            onClick={() => navigate(`/messages?booking=${booking.id}`)}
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
                <StatusBadge status={booking.status} />
                <span className="text-xs font-mono text-gray-400">
                  {booking.reference}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mt-4">
                {booking.listingTitle}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {listing?.location || "Location unavailable"}
              </p>
              <div className="mt-6 pt-5 border-t border-gray-100 flex flex-wrap items-end justify-between gap-5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 flex-1">
                  <DetailItem
                    label="Move-in"
                    value={formatDate(booking.moveInDate)}
                  />
                  <DetailItem label="End date" value={leaseEndDate(booking)} />
                  <DetailItem label="Duration" value={durationLabel} />
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Total due</p>
                  <p className="text-xl font-bold text-gray-900 mt-0.5">
                    {formatMoney(booking.totalDue)}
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

        {canDecide && (
          <section className="bg-amber-50 border border-amber-200 rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-amber-900">
                  Review this booking request
                </h2>
                <p className="text-sm text-amber-800 mt-1">
                  Approve to confirm the lease, or reject to decline the
                  request.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => void decide("accepted")}
                  className="text-sm font-semibold px-4 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                >
                  {updating ? "Updating…" : "Approve"}
                </button>
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => void decide("declined")}
                  className="text-sm font-semibold px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
                >
                  {updating ? "Updating…" : "Reject"}
                </button>
              </div>
            </div>
            {actionError && (
              <p className="text-sm font-medium text-red-600 mt-3">
                {actionError}
              </p>
            )}
          </section>
        )}

        {isBookingRenter && APPROVED_STATUSES.has(status) && (
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
            <h2 className="font-bold text-gray-900">Rate your rental</h2>
            {!canReview ? (
              <p className="mt-2 text-sm text-gray-500">
                You can rate the property and owner after your rental ends on{" "}
                {leaseEndDate(booking)}.
              </p>
            ) : reviewStatusLoading ? (
              <p className="mt-2 text-sm text-gray-500">
                Checking your review status…
              </p>
            ) : reviewStatusError ? (
              <div className="mt-2">
                <p className="text-sm text-red-600">{reviewStatusError}</p>
                <button
                  type="button"
                  onClick={() => setReviewReload((value) => value + 1)}
                  className="mt-2 text-sm font-semibold text-blue-600 hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : (
              <>
                <p className="mt-1 text-sm text-gray-500">
                  Your rental has ended. Share your experience with the
                  property and its owner.
                </p>
                {reviewError && (
                  <p role="alert" className="mt-3 text-sm text-red-600">
                    {reviewError}
                  </p>
                )}
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {hasListingReview ? (
                    <p className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
                      You have rated this property for this booking.
                    </p>
                  ) : (
                    <ReviewForm
                      title="Rate the property"
                      rating={propertyRating}
                      comment={propertyComment}
                      saving={reviewSaving !== null}
                      onRatingChange={setPropertyRating}
                      onCommentChange={setPropertyComment}
                      onSubmit={(event) => void submitReview("property", event)}
                    />
                  )}
                  {hasOwnerReview ? (
                    <p className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
                      You have rated the owner for this booking.
                    </p>
                  ) : (
                    <ReviewForm
                      title={`Rate ${booking.ownerName || "the owner"}`}
                      rating={ownerRating}
                      comment={ownerComment}
                      saving={reviewSaving !== null}
                      onRatingChange={setOwnerRating}
                      onCommentChange={setOwnerComment}
                      onSubmit={(event) => void submitReview("owner", event)}
                    />
                  )}
                </div>
              </>
            )}
          </section>
        )}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] items-start">
          <div className="space-y-5">
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
              <h2 className="font-bold text-gray-900">Lease details</h2>
              <div className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-5">
                <DetailItem
                  label="Booking reference"
                  value={booking.reference}
                />
                <DetailItem
                  label="Status"
                  value={STATUS_META[status]?.label ?? booking.status}
                />
                <DetailItem
                  label="Move-in date"
                  value={formatDate(booking.moveInDate)}
                />
                <DetailItem label="End date" value={leaseEndDate(booking)} />
                <DetailItem label="Duration" value={durationLabel} />
                <DetailItem
                  label="Requested on"
                  value={formatDate(booking.createdAt)}
                />
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
              <h2 className="font-bold text-gray-900">Payment breakdown</h2>
              <p className="text-sm text-gray-500 mt-1">
                Amounts due when the lease is confirmed.
              </p>
              <div className="mt-5 divide-y divide-gray-100">
                {[
                  {
                    label: "Monthly rent",
                    value: formatMoney(booking.monthlyRent),
                  },
                  {
                    label: "Security deposit (2 months)",
                    value: formatMoney(booking.deposit),
                  },
                  {
                    label: "Advance rent (1 month)",
                    value: formatMoney(booking.advanceRent),
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <span className="text-sm text-gray-500">{row.label}</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-gray-900">Total due</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Deposit + advance rent
                  </p>
                </div>
                <p className="text-lg font-bold text-gray-900">
                  {formatMoney(booking.totalDue)}
                </p>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
              <h2 className="font-bold text-gray-900">Request timeline</h2>
              <ol className="mt-5">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={`h-3 w-3 shrink-0 rounded-full ${
                          step.done ? "bg-blue-600" : "bg-gray-300"
                        }`}
                      />
                      {index < steps.length - 1 && (
                        <span className="w-px flex-1 bg-gray-200" />
                      )}
                    </div>
                    <div className="pb-5">
                      <p
                        className={`text-sm font-semibold ${
                          step.done ? "text-gray-900" : "text-gray-500"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="space-y-5">
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-bold text-gray-900">People</h2>
              <div className="mt-4 space-y-4">
                {[
                  { label: "Owner", name: booking.ownerName, id: booking.ownerId },
                  { label: "Renter", name: booking.renterName, id: booking.renterId },
                ].map((person) => (
                  <div key={person.label} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                      {initials(person.name || "?")}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">{person.label}</p>
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {person.name ? (
                          <UserProfileLink
                            userId={person.id}
                            className="hover:text-blue-600 hover:underline"
                          >
                            {person.name}
                          </UserProfileLink>
                        ) : (
                          "—"
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate(`/messages?booking=${booking.id}`)}
                className="w-full mt-5 border border-blue-200 text-blue-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-blue-50"
              >
                Open messages
              </button>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-bold text-gray-900">Property</h2>
              <div className="mt-4 space-y-3 text-sm">
                {[
                  { label: "Location", value: listing?.location || "—" },
                  { label: "Category", value: listing?.category || "—" },
                  { label: "Listing status", value: listing?.status || "—" },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-start justify-between gap-3"
                  >
                    <span className="text-gray-400 shrink-0">{row.label}</span>
                    <span className="font-semibold text-gray-900 text-right break-words">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
              {!!listing?.tags?.length && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {listing.tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
