import { useEffect, useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router"
import BottomNav from "../components/BottomNav"
import LocationPicker from "../components/LocationPicker"
import ReviewCard from "../components/ReviewCard"
import UserProfileLink from "../components/UserProfileLink"
import {
  api,
  getStoredUser,
  type Listing,
  type ListingReview,
} from "../lib/api"
import {
  formatCoordinates,
  getCoordinates,
  googleMapsUrl,
} from "../lib/map"
import { isOwner, normalizeRole } from "../lib/roles"
import {
  getListingIssues,
  getVerification,
  hasVerificationIssue,
  isPubliclyVerified,
  verificationReason,
} from "../lib/verification"

function StarIcon({ filled = true }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={`w-3.5 h-3.5 ${filled ? "fill-blue-500" : "fill-gray-200"}`}
      aria-hidden="true"
    >
      <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0z" />
    </svg>
  )
}

export default function ListingDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reviews, setReviews] = useState<ListingReview[]>([])
  const [loadingReviews, setLoadingReviews] = useState(true)
  const [activePhoto, setActivePhoto] = useState(0)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [favorited, setFavorited] = useState(false)
  const [moveIn, setMoveIn] = useState("")
  const [months, setMonths] = useState(3)
  const [message, setMessage] = useState("")
  const [confirmation, setConfirmation] =
    useState<"booking" | "message" | null>(null)
  const [bookingError, setBookingError] = useState("")
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [editError, setEditError] = useState("")
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    location: "",
    category: "",
    price: "",
    latitude: null as number | null,
    longitude: null as number | null,
  })

  useEffect(() => {
    if (!id) return
    let active = true
    setLoading(true)
    api
      .getListing(id)
      .then((data) => {
        if (active) {
          setListing(data)
          setError("")
        }
      })
      .catch((e) => {
        if (active)
          setError(e instanceof Error ? e.message : "Failed to load listing")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    if (!id) return
    let active = true
    setLoadingReviews(true)
    api
      .getListingReviews(id)
      .then((data) => {
        if (active) setReviews(data)
      })
      .catch(() => {
        if (active) setReviews([])
      })
      .finally(() => {
        if (active) setLoadingReviews(false)
      })
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    if (!galleryOpen && !confirmation) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setGalleryOpen(false)
        setConfirmation(null)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [galleryOpen, confirmation])

  const photos = useMemo(
    () =>
      listing?.photos?.length
        ? listing.photos
        : [
            "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=1200&h=700&fit=crop&auto=format",
          ],
    [listing],
  )
  const tags = listing?.tags ?? []
  const pricePerMonth = Number(listing?.price ?? 0)
  const deposit = pricePerMonth * 2
  const advanceRent = pricePerMonth
  const total = deposit + advanceRent

  async function handleRequestBooking() {
    if (!listing) return
    const user = getStoredUser()
    if (!user) {
      navigate("/login")
      return
    }
    if (isOwner(user)) {
      setBookingError(
        "Owner accounts cannot request bookings. Use a renter account.",
      )
      return
    }
    const moveInDate = new Date(moveIn)
    if (!moveIn || Number.isNaN(moveInDate.getTime())) {
      setBookingError("Please select a valid move-in date.")
      return
    }
    setBookingError("")
    setBusy(true)
    try {
      await api.createBooking(user.id, {
        listingId: listing.id,
        moveInDate: moveInDate.toISOString(),
        durationMonths: months,
      })
      setConfirmation("booking")
    } catch (e) {
      setBookingError(
        e instanceof Error ? e.message : "Failed to create booking request.",
      )
    } finally {
      setBusy(false)
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!message.trim() || !listing) return
    const user = getStoredUser()
    if (!user) {
      navigate("/login")
      return
    }
    setBusy(true)
    try {
      const thread = await api.createThread(user.id, {
        listingId: listing.id,
        recipientId: listing.ownerId,
        initialMessage: message.trim(),
      })
      setMessage("")
      setConfirmation("message")
      // optional: navigate to messages later
      void thread
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to send message")
    } finally {
      setBusy(false)
    }
  }

  function startEditing() {
    if (!listing) return
    const coords = getCoordinates(listing.latitude, listing.longitude)
    setEditForm({
      title: listing.title ?? "",
      description: listing.description ?? "",
      location: listing.location ?? "",
      category: listing.category ?? "",
      price: String(listing.price ?? 0),
      latitude: coords?.lat ?? null,
      longitude: coords?.lng ?? null,
    })
    setEditError("")
    setSaved(false)
    setEditing(true)
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!listing) return
    const price = Number(editForm.price)
    if (!editForm.title.trim() || !Number.isFinite(price) || price < 0) {
      setEditError("Please enter a title and a valid price.")
      return
    }
    const coords = getCoordinates(editForm.latitude, editForm.longitude)
    if (!coords) {
      setEditError("Pin the exact property location on the map before saving.")
      return
    }
    setSaving(true)
    setEditError("")
    try {
      await api.updateListing(listing.id, {
        title: editForm.title.trim(),
        description: editForm.description,
        location: editForm.location.trim(),
        latitude: coords.lat,
        longitude: coords.lng,
        category: editForm.category,
        price,
        tags: listing.tags,
        photos: listing.photos,
        amenities: listing.amenities,
        rules: listing.rules,
      })
      setListing((prev) =>
        prev
          ? {
              ...prev,
              title: editForm.title.trim(),
              description: editForm.description,
              location: editForm.location.trim(),
              latitude: coords.lat,
              longitude: coords.lng,
              category: editForm.category,
              price,
            }
          : prev,
      )
      setSaved(true)
      setEditing(false)
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Failed to save listing",
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading)
    return (
      <div className="min-h-dvh flex items-center justify-center text-gray-500">
        Loading listing…
      </div>
    )
  if (error || !listing)
    return (
      <div className="min-h-dvh flex items-center justify-center text-red-600 px-6 text-center">
        {error || "Listing not found"}
      </div>
    )

  const currentUser = getStoredUser()
  const ownsListing = currentUser?.id === listing.ownerId
  const ownerRole = isOwner(currentUser)
  const isCustomer = normalizeRole(currentUser?.role) === "customer"
  const verification = getVerification(listing)
  const pinnedLocation = getCoordinates(listing.latitude, listing.longitude)

  if (!isPubliclyVerified(listing) && !ownsListing) {
    return (
      <div className="min-h-dvh bg-slate-50 flex items-center justify-center px-6">
        <div className="w-full max-w-sm bg-white rounded-3xl border border-gray-100 shadow-sm p-8 text-center space-y-4">
          <div className="text-3xl">🔒</div>
          <h1 className="text-xl font-bold text-gray-900">
            Listing not available
          </h1>
          <p className="text-sm text-gray-500">
            {hasVerificationIssue(listing)
              ? `This listing is ${verification.meta.label.toLowerCase()} by admin compliance and is not shown in public search.`
              : "This listing is still under review and is not shown to the public yet."}
          </p>
          {isCustomer && (
            <button
              onClick={() => navigate("/listings")}
              className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors"
            >
              Back to listings
            </button>
          )}
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-white pb-24">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between gap-4">
          {isCustomer && (
            <button
              onClick={() => navigate("/listings")}
              className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
            >
              ← Back to listings
            </button>
          )}
          <div className="flex items-center gap-2">
            {ownsListing ? (
              <button
                onClick={startEditing}
                className="text-sm font-semibold text-blue-600 hover:text-blue-700 border border-blue-200 px-3 py-1.5 rounded-full hover:bg-blue-50 transition-colors"
              >
                Edit listing
              </button>
            ) : !ownerRole ? (
              <button
                onClick={() => setFavorited(!favorited)}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 border border-gray-200 px-3 py-1.5 rounded-full hover:border-blue-300 transition-colors"
              >
                {favorited ? "Saved" : "Save"}
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-3 sm:px-5 py-4 sm:py-6">
        <div
          className="grid grid-cols-2 md:grid-cols-4 grid-rows-2 gap-2 rounded-2xl overflow-hidden h-64 md:h-[480px] mb-6 md:mb-8 cursor-pointer"
          onClick={() => setGalleryOpen(true)}
        >
          <div className="col-span-2 row-span-2 relative">
            <img
              src={photos[0]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          </div>
          {photos.slice(1, 5).map((src, i) => (
            <div key={i} className="hidden md:block relative overflow-hidden">
              <img
                src={src}
                alt={`Photo ${i + 2}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-10">
          <div className="order-2 flex-1 min-w-0 space-y-8 lg:order-1">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full capitalize">
                  {listing.category}
                </span>
                {isPubliclyVerified(listing) ? (
                  <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full">
                    Verified listing
                  </span>
                ) : (
                  <span
                    className={`text-xs font-bold border px-2.5 py-1 rounded-full ${verification.meta.badge}`}
                  >
                    {verification.meta.label}
                  </span>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                {listing.title}
              </h1>
              <div className="flex items-center gap-3 mt-2 text-sm text-gray-500 flex-wrap">
                <span>{listing.location}</span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <StarIcon
                      key={s}
                      filled={s <= Math.round(listing.rating || 0)}
                    />
                  ))}{" "}
                  <span className="font-semibold text-gray-800 ml-1">
                    {listing.rating ?? 0}
                  </span>{" "}
                  <span className="text-gray-400">
                    ({listing.reviewsCount ?? 0} reviews)
                  </span>
                </span>
              </div>
            </div>

            {ownsListing && getListingIssues(listing).length > 0 && (
              <div
                className={`rounded-2xl border p-5 space-y-3 ${
                  hasVerificationIssue(listing)
                    ? "border-red-200 bg-red-50"
                    : "border-amber-200 bg-amber-50"
                }`}
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg">⚠️</span>
                  <h2
                    className={`font-bold ${
                      hasVerificationIssue(listing)
                        ? "text-red-800"
                        : "text-amber-800"
                    }`}
                  >
                    Your listing needs attention
                  </h2>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full border ${verification.meta.badge}`}
                  >
                    Verified column: {verification.meta.label}
                  </span>
                </div>
                {hasVerificationIssue(listing) && (
                  <p className="text-sm text-red-700 font-medium">
                    {verificationReason(listing)}
                  </p>
                )}
                <ul className="space-y-2">
                  {getListingIssues(listing)
                    .slice(0, 4)
                    .map((issue) => (
                      <li key={issue.id} className="text-sm flex items-start gap-2">
                        <span
                          className={
                            issue.severity === "critical"
                              ? "text-red-600"
                              : "text-amber-600"
                          }
                        >
                          •
                        </span>
                        <span>
                          <span className="font-semibold text-gray-900">
                            {issue.label}
                          </span>
                          <span className="text-gray-600">
                            {" "}
                            — {issue.detail}
                          </span>
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            <UserProfileLink
              userId={listing.ownerId}
              className="flex items-center gap-4 py-5 border-y border-gray-100 group"
            >
              <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-white text-lg font-bold shrink-0">
                {(listing.ownerName || "O")
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900 group-hover:text-blue-600">
                  Hosted by {listing.ownerName || "Owner"}
                </p>
                <p className="text-sm text-gray-500">Property owner</p>
              </div>
            </UserProfileLink>

            <div className="space-y-3">
              <h2 className="font-bold text-gray-900 text-lg">
                About this space
              </h2>
              <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-line">
                {listing.description || "No description provided."}
              </p>
            </div>

            {pinnedLocation && !editing && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-bold text-gray-900 text-lg">Exact location</h2>
                  <a href={googleMapsUrl(pinnedLocation)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-blue-600 hover:text-blue-700">Open in Google Maps ↗</a>
                </div>
                <LocationPicker readOnly latitude={pinnedLocation.lat} longitude={pinnedLocation.lng} />
              </div>
            )}

            {!pinnedLocation && !editing && ownsListing && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                This listing has no map pin yet. Edit it to drop the property's exact location.
              </div>
            )}

            {tags.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-bold text-gray-900 text-lg">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full font-medium border border-blue-100"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4 border-t border-gray-100 pt-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold text-gray-900 text-lg">Reviews</h2>
                <span className="text-xs text-gray-500 shrink-0">
                  {reviews.length} review{reviews.length === 1 ? "" : "s"}
                </span>
              </div>
              {loadingReviews ? (
                <p className="text-sm text-gray-500">Loading reviews…</p>
              ) : reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
                  No reviews for this listing yet.
                </div>
              ) : (
                reviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    userId={review.reviewerId}
                    name={review.reviewerName}
                    rating={review.rating}
                    comment={review.comment}
                    createdAt={review.createdAt}
                    label="Renter"
                  />
                ))
              )}
            </div>
          </div>

          <div className="order-1 lg:w-[360px] shrink-0 lg:order-2">
            <div className="sticky top-20 space-y-4">
              {ownsListing ? (
                <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-6 space-y-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-3xl font-bold text-gray-900">
                      ₱{pricePerMonth.toLocaleString()}
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      <span className="text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full capitalize">
                        {listing.status ?? "active"}
                      </span>
                      <span
                        className={`text-[10px] font-bold border px-2 py-1 rounded-full ${verification.meta.badge}`}
                      >
                        {verification.meta.label}
                      </span>
                    </div>
                  </div>
                  {editing ? (
                    <form onSubmit={handleSaveEdit} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                          Title
                        </label>
                        <input
                          value={editForm.title}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              title: e.target.value,
                            }))
                          }
                          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                          Description
                        </label>
                        <textarea
                          value={editForm.description}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              description: e.target.value,
                            }))
                          }
                          rows={4}
                          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                          Location
                        </label>
                        <input
                          value={editForm.location}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              location: e.target.value,
                            }))
                          }
                          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Exact map pin *</label>
                        <LocationPicker
                          latitude={editForm.latitude}
                          longitude={editForm.longitude}
                          onChange={(coords) => setEditForm((f) => ({ ...f, latitude: coords?.lat ?? null, longitude: coords?.lng ?? null }))}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                          Category
                        </label>
                        <input
                          value={editForm.category}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              category: e.target.value,
                            }))
                          }
                          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                          Price per month (₱)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editForm.price}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              price: e.target.value,
                            }))
                          }
                          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      {editError && (
                        <p className="text-xs text-red-600">{editError}</p>
                      )}
                      {saved && (
                        <p className="text-xs text-emerald-600">
                          Changes saved.
                        </p>
                      )}
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditing(false)}
                          className="flex-1 border border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:bg-gray-50 text-sm"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={saving}
                          className="flex-1 bg-blue-600 text-white font-semibold py-2.5 rounded-xl hover:bg-blue-700 disabled:bg-blue-300 text-sm"
                        >
                          {saving ? "Saving…" : "Save changes"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <p className="text-sm text-gray-500">
                        This is your listing. Update the details anytime.
                      </p>
                      <button
                        onClick={startEditing}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md text-sm"
                      >
                        Edit listing
                      </button>
                      {saved && (
                        <p className="text-center text-sm text-emerald-600">
                          Changes saved.
                        </p>
                      )}
                    </>
                  )}
                </div>
              ) : ownerRole ? (
                <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-6 space-y-4">
                  <div className="text-3xl">🏠</div>
                  <h2 className="font-bold text-gray-900">Owner account</h2>
                  <p className="text-sm text-gray-500">
                    This listing belongs to another owner. Booking requests are
                    available to renter accounts only.
                  </p>
                  <button
                    onClick={() => navigate("/bookings")}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md text-sm"
                  >
                    View your bookings
                  </button>
                </div>
              ) : (
                <>
                  <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-6 space-y-5">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-3xl font-bold text-gray-900">
                          ₱{pricePerMonth.toLocaleString()}
                        </span>
                        <span className="text-gray-400 text-sm">
                          {" "}
                          / {listing.period ?? "mo"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <StarIcon />{" "}
                        <span className="font-semibold">
                          {listing.rating ?? 0}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                          Move-in date
                        </label>
                        <input
                          type="date"
                          value={moveIn}
                          onChange={(e) => {
                            setMoveIn(e.target.value)
                            setBookingError("")
                          }}
                          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                          Lease duration — {months} month{months > 1 ? "s" : ""}
                        </label>
                        <input
                          type="range"
                          min={1}
                          max={12}
                          value={months}
                          onChange={(e) => {
                            setMonths(Number(e.target.value))
                            setBookingError("")
                          }}
                          className="w-full accent-blue-600"
                        />
                      </div>
                    </div>
                    <div className="space-y-2 border-t border-gray-100 pt-4 text-sm">
                      <div className="flex justify-between text-gray-600">
                        <span>
                          ₱{pricePerMonth.toLocaleString()} × {months} month
                          {months > 1 ? "s" : ""}
                        </span>
                        <span>
                          ₱{(pricePerMonth * months).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Security deposit (2 months)</span>
                        <span>₱{deposit.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Advance rent (1 month)</span>
                        <span>₱{advanceRent.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between font-bold text-gray-900 border-t border-gray-100 pt-2 mt-2">
                        <span>Due on move-in</span>
                        <span>₱{total.toLocaleString()}</span>
                      </div>
                    </div>
                    {bookingError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-xs text-red-700"
                      >
                        {bookingError}
                      </div>
                    )}
                    <button
                      onClick={handleRequestBooking}
                      disabled={busy}
                      className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 active:scale-[0.98] transition-all text-white font-bold py-3.5 rounded-xl shadow-md text-sm"
                    >
                      {busy ? "Processing…" : "Request to book"}
                    </button>
                    <p className="text-center text-xs text-gray-400">
                      You won't be charged yet. Landlord will confirm
                      availability.
                    </p>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 space-y-3">
                    <h3 className="font-semibold text-gray-900 text-sm">
                      Message owner
                    </h3>
                    <form onSubmit={handleSendMessage} className="space-y-3">
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Hi! I'm interested in this unit. Is it still available?"
                        rows={3}
                        className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full border-2 border-blue-600 text-blue-600 font-semibold py-2.5 rounded-xl hover:bg-blue-50 disabled:opacity-50 transition-colors text-sm"
                      >
                        Send message
                      </button>
                    </form>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {galleryOpen && (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col">
          <div className="flex items-center justify-between px-5 py-4">
            <button
              onClick={() => setGalleryOpen(false)}
              className="text-white text-sm font-medium"
            >
              Close
            </button>
            <span className="text-white text-sm">
              {activePhoto + 1} / {photos.length}
            </span>
          </div>
          <div className="flex-1 flex items-center justify-center px-4 relative">
            <img
              src={photos[activePhoto]}
              alt={`Photo ${activePhoto + 1}`}
              className="max-h-full max-w-full object-contain rounded-xl"
            />
            <button
              onClick={() =>
                setActivePhoto((p) => (p - 1 + photos.length) % photos.length)
              }
              className="absolute left-4 w-10 h-10 bg-white/20 rounded-full text-white"
            >
              ‹
            </button>
            <button
              onClick={() => setActivePhoto((p) => (p + 1) % photos.length)}
              className="absolute right-4 w-10 h-10 bg-white/20 rounded-full text-white"
            >
              ›
            </button>
          </div>
        </div>
      )}

      {confirmation && (
        <div
          className="fixed inset-0 z-[110] bg-gray-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmation(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 text-center max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setConfirmation(null)}
              aria-label="Close"
              className="absolute top-3 right-4 text-gray-400 hover:text-gray-700 text-xl leading-none"
            >
              ×
            </button>
            <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl">
              ✓
            </div>
            <h2
              id="confirmation-title"
              className="text-xl font-bold text-gray-900 mt-3"
            >
              {confirmation === "booking"
                ? "Booking request sent"
                : "Message sent"}
            </h2>
            <p className="text-sm text-gray-500 leading-relaxed mt-2">
              {confirmation === "booking"
                ? "Your request was submitted. The owner will review it."
                : "Your message was delivered."}
            </p>
            {confirmation === "booking" && pinnedLocation && (
              <div className="mt-5 text-left">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                  Property location
                </p>
                <LocationPicker
                  readOnly
                  compact
                  openPopup
                  latitude={pinnedLocation.lat}
                  longitude={pinnedLocation.lng}
                  popupContent={
                    <div className="font-sans">
                      <p className="font-bold text-gray-900 text-sm">
                        {listing.title}
                      </p>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {listing.location}
                      </p>
                      <p className="text-[10px] text-gray-400 mt-1 font-mono">
                        {formatCoordinates(pinnedLocation)}
                      </p>
                    </div>
                  }
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={() => setConfirmation(null)}
                className="border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm"
              >
                Done
              </button>
              <button
                onClick={() => {
                  setConfirmation(null)
                  navigate(
                    confirmation === "booking" ? "/bookings" : "/messages",
                  )
                }}
                className="bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors text-sm"
              >
                {confirmation === "booking" ? "View bookings" : "View messages"}
              </button>
            </div>
          </div>
        </div>
      )}

      {!galleryOpen && !confirmation && <BottomNav />}
    </div>
  )
}
