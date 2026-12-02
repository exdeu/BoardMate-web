import { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import BottomNav from "../components/BottomNav"
import ReviewCard from "../components/ReviewCard"
import defaultAvatar from "../assets/default-avatar.svg"
import defaultBackground from "../assets/default-background.svg"
import {
  api,
  getStoredUser,
  type Booking,
  type Listing,
  type User,
  type UserProfile,
  type UserReview,
} from "../lib/api"
import { normalizeRole } from "../lib/roles"

type ProfileProperty = {
  listing: Listing
  booking?: Booking
}

type PropertyFilter = "all" | "renting" | "completed" | "vacant"

function profileToUser(profile: UserProfile): User {
  return {
    id: profile.id,
    email: profile.email,
    firstName: profile.firstName,
    lastName: profile.lastName,
    role: profile.role,
    phone: profile.phone ?? undefined,
    birthday: profile.birthday,
    province: profile.province,
    gender: profile.gender,
    createdAt: profile.createdAt,
    isVerified: profile.isVerified,
    avatarUrl: profile.avatarUrl ?? null,
    backgroundImageUrl: profile.backgroundImageUrl ?? null,
    avatarFileId: profile.avatarFileId ?? null,
    backgroundFileId: profile.backgroundFileId ?? null,
  }
}

function getPropertyGroup(
  property: ProfileProperty,
): "renting" | "completed" | "vacant" {
  if (property.booking) {
    const status = property.booking.status.toLowerCase()
    if (status === "completed") return "completed"
    if (
      status === "accepted" ||
      status === "confirmed" ||
      status === "active" ||
      status === "renting"
    )
      return "renting"
    return "vacant"
  }
  const status = property.listing.status?.toLowerCase() ?? ""
  if (status === "renting" || status === "active") return "renting"
  return "vacant"
}

export default function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(getStoredUser())
  const [imageError, setImageError] = useState("")
  const [uploadingImage, setUploadingImage] = useState(false)
  const role = normalizeRole(user?.role)
  const owner = role === "owner"
  const customer = role === "customer"
  const showProperties = owner || customer
  const tabs = showProperties
    ? ["Overview", "Properties", "Reviews"]
    : ["Overview", "Reviews"]
  const [activeTab, setActiveTab] = useState("Overview")
  const [properties, setProperties] = useState<ProfileProperty[]>([])
  const [propertyFilter, setPropertyFilter] = useState<PropertyFilter>("all")
  const [loadingProperties, setLoadingProperties] = useState(true)
  const [propertiesError, setPropertiesError] = useState("")
  const [reviews, setReviews] = useState<UserReview[]>([])
  const [loadingReviews, setLoadingReviews] = useState(true)

  useEffect(() => {
    let active = true
    api
      .getProfile()
      .then((profile) => {
        if (!active) return
        const next = profileToUser(profile)
        setUser(next)
        localStorage.setItem("user", JSON.stringify(next))
      })
      .catch(() => {
        /* Keep cached user if profile refresh fails. */
      })
    return () => {
      active = false
    }
  }, [])

  async function handleProfileImage(
    file: File | null,
    purpose: "profile-picture" | "profile-background",
  ) {
    if (!file || !user) return

    setImageError("")

    const previousUser = user
    const key: "avatarUrl" | "backgroundImageUrl" =
      purpose === "profile-picture" ? "avatarUrl" : "backgroundImageUrl"
    const idKey: "avatarFileId" | "backgroundFileId" =
      purpose === "profile-picture" ? "avatarFileId" : "backgroundFileId"
    const localPreviewUrl = URL.createObjectURL(file)

    // Instant UI: show the picked image immediately before upload finishes.
    const optimisticUser: User = { ...previousUser, [key]: localPreviewUrl }
    setUser(optimisticUser)
    localStorage.setItem("user", JSON.stringify(optimisticUser))
    window.dispatchEvent(new Event("boardmate:user-changed"))

    setUploadingImage(true)
    try {
      const uploaded = await api.uploadProfileImage(file, purpose)
      // Swap local preview for durable server URL; replacement is immediate.
      const serverUser: User = {
        ...previousUser,
        [key]: uploaded.url,
        [idKey]: uploaded.id ?? previousUser[idKey] ?? null,
      }
      setUser(serverUser)
      localStorage.setItem("user", JSON.stringify(serverUser))
      window.dispatchEvent(new Event("boardmate:user-changed"))
      URL.revokeObjectURL(localPreviewUrl)
    } catch (e) {
      // Roll back optimistic preview if upload/storage fails.
      setUser(previousUser)
      localStorage.setItem("user", JSON.stringify(previousUser))
      window.dispatchEvent(new Event("boardmate:user-changed"))
      URL.revokeObjectURL(localPreviewUrl)
      setImageError(e instanceof Error ? e.message : "Could not upload image.")
    } finally {
      setUploadingImage(false)
    }
  }

  useEffect(() => {
    if (!user) {
      setLoadingReviews(false)
      return
    }
    let active = true
    setLoadingReviews(true)
    api
      .getUserReviews({ reviewedUserId: user.id })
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
  }, [user?.id])

  useEffect(() => {
    if (!user || !showProperties) {
      setProperties([])
      setLoadingProperties(false)
      return
    }
    let active = true
    setLoadingProperties(true)
    setPropertiesError("")

    const load = owner
      ? api
          .getOwnerListings(user.id)
          .then((listings): ProfileProperty[] =>
            listings.map((listing) => ({ listing })),
          )
      : api
          .getBookings(user.id, "renter")
          .then(async (bookings): Promise<ProfileProperty[]> => {
            const eligible = bookings.filter((booking) => {
              const status = booking.status.toLowerCase()
              return (
                status === "completed" ||
                status === "accepted" ||
                status === "confirmed" ||
                status === "active" ||
                status === "renting"
              )
            })
            const unique = new Map<number, Booking>()
            eligible.forEach((booking) => {
              if (!unique.has(booking.listingId))
                unique.set(booking.listingId, booking)
            })
            const loaded = await Promise.all(
              [...unique.values()].map(
                async (booking): Promise<ProfileProperty | null> => {
                  try {
                    return {
                      booking,
                      listing: await api.getListing(booking.listingId),
                    }
                  } catch {
                    return null
                  }
                },
              ),
            )
            return loaded.filter(
              (item): item is ProfileProperty => item !== null,
            )
          })

    load
      .then((data) => {
        if (!active) return
        setProperties(data)
      })
      .catch((e) => {
        if (!active) return
        setProperties([])
        setPropertiesError(
          e instanceof Error ? e.message : "Failed to load properties",
        )
      })
      .finally(() => {
        if (active) setLoadingProperties(false)
      })
    return () => {
      active = false
    }
  }, [user?.id, owner, customer, showProperties])

  function openListing(listing: Listing) {
    if (listing.status === "pending") {
      navigate("/booking-confirmation")
      return
    }
    navigate(`/listing/${listing.id}`)
  }

  function signOut() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    navigate("/login")
  }

  if (!user) {
    return (
      <div className="min-h-dvh bg-gray-50 pb-20 flex items-center justify-center p-6">
        <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center max-w-md">
          <h1 className="text-xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-500 mt-2">
            Please sign in to view your profile.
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

  const name = `${user.firstName} ${user.lastName}`.trim() || user.email
  const averageRating = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      ).toFixed(1)
    : "—"
  const propertyCounts = {
    all: properties.length,
    renting: properties.filter(
      (property) => getPropertyGroup(property) === "renting",
    ).length,
    completed: properties.filter(
      (property) => getPropertyGroup(property) === "completed",
    ).length,
    vacant: properties.filter(
      (property) => getPropertyGroup(property) === "vacant",
    ).length,
  }
  const visibleProperties = properties.filter(
    (property) =>
      propertyFilter === "all" || getPropertyGroup(property) === propertyFilter,
  )
  const propertyFilters: Array<{
    id: PropertyFilter
    label: string
    count: number
  }> = customer
    ? [
        { id: "all", label: "All", count: propertyCounts.all },
        { id: "renting", label: "Renting", count: propertyCounts.renting },
        {
          id: "completed",
          label: "Completed",
          count: propertyCounts.completed,
        },
      ]
    : [
        { id: "all", label: "All", count: propertyCounts.all },
        { id: "renting", label: "Renting", count: propertyCounts.renting },
        { id: "vacant", label: "Vacant", count: propertyCounts.vacant },
      ]

  return (
    <div className="min-h-dvh bg-gray-50 pb-20">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-end gap-4">
          <button
            onClick={signOut}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border border-gray-300 text-gray-700 hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 sm:py-8 space-y-4 sm:space-y-6">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="h-28 bg-blue-600 overflow-hidden">
            <img
              src={user.backgroundImageUrl || defaultBackground}
              alt=""
              className="block w-full h-full object-cover"
              onError={(event) => {
                event.currentTarget.onerror = null
                event.currentTarget.src = defaultBackground
              }}
            />
          </div>
          <div className="px-4 sm:px-6 pb-6">
            <div className="relative z-10 flex items-end gap-4 -mt-12 mb-4">
              <div className="w-24 h-24 rounded-2xl bg-blue-700 ring-4 ring-white shadow-lg overflow-hidden">
                <img
                  src={user.avatarUrl || defaultAvatar}
                  alt="Profile picture"
                  className="w-full h-full object-cover"
                  onError={(event) => {
                    event.currentTarget.onerror = null
                    event.currentTarget.src = defaultAvatar
                  }}
                />
              </div>
            </div>
            <div className="mb-4 space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Profile images
              </p>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer">
                  {uploadingImage ? "Uploading…" : "Change profile picture"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    disabled={uploadingImage}
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null
                      void handleProfileImage(file, "profile-picture")
                      e.target.value = ""
                    }}
                  />
                </label>
                <label className="inline-flex items-center px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer">
                  Change background photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    disabled={uploadingImage}
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null
                      void handleProfileImage(file, "profile-background")
                      e.target.value = ""
                    }}
                  />
                </label>
              </div>
              {imageError && <p className="text-xs text-red-600">{imageError}</p>}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-900">{name}</h1>
                {user.isVerified && (
                  <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full font-semibold">
                    Verified
                  </span>
                )}
                <span className="text-xs bg-gray-100 text-gray-600 border border-gray-200 px-2.5 py-0.5 rounded-full font-semibold capitalize">
                  {user.role}
                </span>
              </div>
            </div>
            <div
              className={`grid ${
                showProperties ? "grid-cols-2" : "grid-cols-1"
              } gap-4 mt-5 pt-5 border-t border-gray-100`}
            >
              {showProperties && (
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">
                    {properties.length}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Properties</p>
                </div>
              )}
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {reviews.length}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">Reviews</p>
              </div>
            </div>
          </div>
        </div>

        <div
          className="flex gap-1 overflow-x-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-1.5"
          style={{ scrollbarWidth: "none" }}
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "Overview" && (
          <div className="grid gap-4 lg:grid-cols-2">
            {showProperties && (
              <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-gray-900">Properties</h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {propertyCounts.all}{" "}
                      {owner ? "listed" : "rental"}{" "}
                      {propertyCounts.all === 1 ? "property" : "properties"}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("Properties")}
                    className="shrink-0 text-xs sm:text-sm font-semibold text-blue-600 hover:underline"
                  >
                    View all
                  </button>
                </div>
                {loadingProperties ? (
                  <p className="text-xs text-gray-500 py-4 text-center">
                    Loading properties…
                  </p>
                ) : propertiesError ? (
                  <p className="text-xs text-red-600 py-4 text-center">
                    {propertiesError}
                  </p>
                ) : properties.length === 0 ? (
                  <p className="text-xs text-gray-500 py-4 text-center">
                    No properties yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {properties.slice(0, 3).map(({ listing, booking }) => {
                      const image =
                        listing.photos?.[0] ??
                        "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=720&h=480&fit=crop&auto=format"
                      const group = getPropertyGroup({ listing, booking })
                      return (
                        <button
                          key={listing.id}
                          onClick={() => openListing(listing)}
                          className="w-full flex items-center gap-3 rounded-xl border border-gray-100 p-2 text-left hover:bg-gray-50 transition-colors"
                        >
                          <img
                            src={image}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-gray-900 truncate">
                              {listing.title}
                            </p>
                            <p className="text-[11px] text-gray-500 truncate capitalize">
                              {listing.location} · {group}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-gray-700 shrink-0">
                            ₱{Number(listing.price ?? 0).toLocaleString()}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </section>
            )}

            <section
              className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 space-y-3 ${
                showProperties ? "" : "lg:col-span-2"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-gray-900">Reviews</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {averageRating === "—"
                      ? "No ratings yet"
                      : `${averageRating} average · ${reviews.length} review${
                          reviews.length === 1 ? "" : "s"
                        }`}
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("Reviews")}
                  className="shrink-0 text-xs sm:text-sm font-semibold text-blue-600 hover:underline"
                >
                  View all
                </button>
              </div>
              {loadingReviews ? (
                <p className="text-xs text-gray-500 py-4 text-center">
                  Loading reviews…
                </p>
              ) : reviews.length === 0 ? (
                <p className="text-xs text-gray-500 py-4 text-center">
                  No user reviews yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {reviews.slice(0, 2).map((review) => (
                    <div
                      key={review.id}
                      className="flex gap-2.5 rounded-xl border border-gray-100 bg-gray-50/60 p-2.5"
                    >
                      <div className="w-8 h-8 shrink-0 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center text-xs font-bold">
                        {review.reviewerName?.[0]?.toUpperCase() ?? "U"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-gray-900 truncate">
                            {review.reviewerName}
                          </p>
                          <p className="text-xs font-semibold text-amber-600 shrink-0">
                            ★ {review.rating}
                          </p>
                        </div>
                        <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">
                          {review.comment || "No written comment."}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {showProperties && activeTab === "Properties" && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    {owner ? "All properties" : "Your properties"}
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {owner
                      ? "Every listing you own, including pending and inactive properties."
                      : "Properties from your completed stays and active rentals."}
                  </p>
                </div>
                {owner && (
                  <button
                    onClick={() => navigate("/my-listings")}
                    className="shrink-0 self-start text-sm font-semibold text-blue-600 hover:underline"
                  >
                    Manage listings
                  </button>
                )}
              </div>
              <div
                className="flex gap-1 overflow-x-auto bg-gray-50 rounded-xl p-1.5 mt-5"
                style={{ scrollbarWidth: "none" }}
              >
                {propertyFilters.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setPropertyFilter(item.id)}
                    className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      propertyFilter === item.id
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-gray-600 hover:bg-white"
                    }`}
                  >
                    {item.label}
                    <span
                      className={`ml-1.5 text-xs ${
                        propertyFilter === item.id
                          ? "text-blue-100"
                          : "text-gray-400"
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {loadingProperties ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-500">
                Loading properties…
              </div>
            ) : propertiesError ? (
              <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-10 text-center text-red-600">
                {propertiesError}
              </div>
            ) : visibleProperties.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-500">
                {propertyFilter === "all"
                  ? owner
                    ? "You have not added any properties yet."
                    : "No completed or active rental properties yet."
                  : `No ${propertyFilter} properties found.`}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {visibleProperties.map(({ listing, booking }) => {
                  const group = getPropertyGroup({ listing, booking })
                  const statusLabel =
                    group === "completed"
                      ? "Completed"
                      : group === "renting"
                        ? "Renting"
                        : "Vacant"
                  const statusClass =
                    group === "completed"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : group === "renting"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-gray-100 text-gray-600 border-gray-200"
                  const image =
                    listing.photos?.[0] ??
                    "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=720&h=480&fit=crop&auto=format"
                  return (
                    <article
                      key={listing.id}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                    >
                      <button
                        onClick={() => navigate(`/listing/${listing.id}`)}
                        className="w-full text-left"
                      >
                        <div className="relative h-40 bg-gray-100">
                          <img
                            src={image}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                          />
                          <span
                            className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full border ${statusClass}`}
                          >
                            {statusLabel}
                          </span>
                          <span className="absolute bottom-3 right-3 text-sm font-bold text-gray-900 bg-white/95 backdrop-blur px-3 py-1.5 rounded-full shadow-sm">
                            ₱{Number(listing.price ?? 0).toLocaleString()}
                            <span className="text-xs font-medium text-gray-400">
                              /{listing.period ?? "mo"}
                            </span>
                          </span>
                        </div>
                        <div className="p-4">
                          <p className="text-xs font-mono text-gray-400">
                            {listing.reference ?? `LIST-${listing.id}`}
                          </p>
                          <h3 className="font-bold text-gray-900 mt-1 line-clamp-1">
                            {listing.title}
                          </h3>
                          <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                            {listing.location}
                          </p>
                          <p className="text-xs text-gray-500 mt-2">
                            {booking
                              ? `${booking.durationMonths} month${
                                  booking.durationMonths === 1 ? "" : "s"
                                } · Move-in ${new Date(booking.moveInDate).toLocaleDateString()}`
                              : listing.currentTenantName
                                ? `Tenant ${listing.currentTenantName}`
                                : listing.availability || "Available"}
                          </p>
                          {booking && (
                            <p className="text-xs font-semibold text-blue-600 mt-1">
                              {booking.reference} · Owner {booking.ownerName}
                            </p>
                          )}
                        </div>
                      </button>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "Reviews" && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold text-gray-900">User reviews</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  What people said about {name}.
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl font-bold text-blue-600">
                  {averageRating}
                </p>
                <p className="text-xs text-gray-400">
                  {reviews.length} review{reviews.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
            {loadingReviews ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-500">
                Loading reviews…
              </div>
            ) : reviews.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-500">
                No user reviews yet.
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
                  label="Reviewer"
                />
              ))
            )}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
