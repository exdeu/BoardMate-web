import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router"
import BottomNav from "../components/BottomNav"
import ReviewCard from "../components/ReviewCard"
import defaultAvatar from "../assets/default-avatar.svg"
import defaultBackground from "../assets/default-background.svg"
import {
  api,
  type Listing,
  type PublicUserProfile,
  type UserReview,
} from "../lib/api"
import { normalizeRole } from "../lib/roles"

export default function PublicProfile() {
  const navigate = useNavigate()
  const { userId: userIdParam } = useParams()
  const [profile, setProfile] = useState<PublicUserProfile | null>(null)
  const [reviews, setReviews] = useState<UserReview[]>([])
  const [properties, setProperties] = useState<Listing[]>([])
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [profileError, setProfileError] = useState("")
  const [loadingReviews, setLoadingReviews] = useState(true)
  const [reviewsError, setReviewsError] = useState("")
  const [loadingProperties, setLoadingProperties] = useState(false)
  const [propertiesError, setPropertiesError] = useState("")

  useEffect(() => {
    const userId = Number(userIdParam)
    if (!Number.isInteger(userId) || userId <= 0) {
      setProfile(null)
      setProfileError("This profile could not be found.")
      setLoadingProfile(false)
      setLoadingReviews(false)
      return
    }

    let active = true
    setProfile(null)
    setReviews([])
    setProfileError("")
    setReviewsError("")
    setLoadingProfile(true)
    setLoadingReviews(true)

    api
      .getPublicProfile(userId)
      .then((data) => {
        if (active) setProfile(data)
      })
      .catch((error) => {
        if (active) {
          setProfileError(
            error instanceof Error ? error.message : "Could not load this profile.",
          )
        }
      })
      .finally(() => {
        if (active) setLoadingProfile(false)
      })

    api
      .getUserReviews({ reviewedUserId: userId })
      .then((data) => {
        if (active) setReviews(data)
      })
      .catch((error) => {
        if (active) {
          setReviewsError(
            error instanceof Error ? error.message : "Could not load reviews.",
          )
        }
      })
      .finally(() => {
        if (active) setLoadingReviews(false)
      })

    return () => {
      active = false
    }
  }, [userIdParam])

  useEffect(() => {
    if (!profile || normalizeRole(profile.role) !== "owner") {
      setProperties([])
      setPropertiesError("")
      setLoadingProperties(false)
      return
    }

    let active = true
    setLoadingProperties(true)
    setPropertiesError("")
    api
      .getListings({ ownerId: profile.id })
      .then((data) => {
        if (active)
          setProperties(data.filter((listing) => listing.ownerId === profile.id))
      })
      .catch((error) => {
        if (active) {
          setProperties([])
          setPropertiesError(
            error instanceof Error
              ? error.message
              : "Could not load this owner's properties.",
          )
        }
      })
      .finally(() => {
        if (active) setLoadingProperties(false)
      })

    return () => {
      active = false
    }
  }, [profile?.id, profile?.role])

  const name = profile
    ? `${profile.firstName} ${profile.lastName}`.trim()
    : ""
  const averageRating = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      ).toFixed(1)
    : "—"
  const role = normalizeRole(profile?.role)

  return (
    <div className="min-h-dvh bg-gray-50 pb-24 md:pb-0">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-4xl items-center gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate(-1 as any)}
            className="text-sm font-medium text-gray-600 hover:text-blue-600"
          >
            ← Back
          </button>
          <h1 className="font-bold text-blue-600">Public profile</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        {loadingProfile ? (
          <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center text-gray-500">
            Loading profile…
          </div>
        ) : profileError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
          >
            {profileError}
          </div>
        ) : profile ? (
          <>
            <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
              <div className="h-32 bg-blue-600 sm:h-40">
                <img
                  src={profile.backgroundImageUrl || defaultBackground}
                  alt=""
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.onerror = null
                    event.currentTarget.src = defaultBackground
                  }}
                />
              </div>
              <div className="px-5 pb-6 sm:px-8">
                <div className="-mt-12 flex items-end gap-4">
                  <img
                    src={profile.avatarUrl || defaultAvatar}
                    alt={`${name}'s profile`}
                    className="h-24 w-24 rounded-2xl border-4 border-white bg-white object-cover shadow-sm"
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src = defaultAvatar
                    }}
                  />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold text-gray-900">{name}</h2>
                  {profile.isVerified && (
                    <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      Verified
                    </span>
                  )}
                  <span className="rounded-full border border-gray-200 bg-gray-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-gray-600">
                    {role === "owner" ? "Property owner" : role}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  Public profile · View only
                </p>
              </div>
            </section>

            {role === "owner" && (
              <section className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Properties</h2>
                  <p className="text-sm text-gray-500">
                    {properties.length
                      ? `${properties.length} listed propert${properties.length === 1 ? "y" : "ies"}`
                      : "Properties listed by this owner"}
                  </p>
                </div>

                {loadingProperties ? (
                  <p className="rounded-2xl border border-gray-100 bg-white p-5 text-sm text-gray-500">
                    Loading properties…
                  </p>
                ) : propertiesError ? (
                  <p
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
                  >
                    {propertiesError}
                  </p>
                ) : properties.length === 0 ? (
                  <p className="rounded-2xl border border-gray-100 bg-white p-5 text-sm text-gray-500">
                    This owner has no public properties yet.
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {properties.map((listing) => (
                      <button
                        key={listing.id}
                        type="button"
                        onClick={() => navigate(`/listing/${listing.id}`)}
                        className="overflow-hidden rounded-2xl border border-gray-100 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="h-44 bg-gray-100">
                          {listing.photos?.[0] ? (
                            <img
                              src={listing.photos[0]}
                              alt={listing.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-sm text-gray-400">
                              No property photo
                            </div>
                          )}
                        </div>
                        <div className="space-y-1 p-4">
                          <h3 className="font-semibold text-gray-900">
                            {listing.title}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {listing.location}
                          </p>
                          <p className="pt-1 text-sm font-semibold text-blue-700">
                            {listing.currency || "₱"}
                            {Number(listing.price).toLocaleString()}
                            <span className="font-normal text-gray-500">
                              /{listing.period || "month"}
                            </span>
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            <section className="space-y-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Reviews</h2>
                  <p className="text-sm text-gray-500">
                    {reviews.length
                      ? `${averageRating} average · ${reviews.length} review${reviews.length === 1 ? "" : "s"}`
                      : "Reviews from other members"}
                  </p>
                </div>
              </div>

              {loadingReviews ? (
                <p className="rounded-2xl border border-gray-100 bg-white p-5 text-sm text-gray-500">
                  Loading reviews…
                </p>
              ) : reviewsError ? (
                <p
                  role="alert"
                  className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
                >
                  {reviewsError}
                </p>
              ) : reviews.length === 0 ? (
                <p className="rounded-2xl border border-gray-100 bg-white p-5 text-sm text-gray-500">
                  No reviews yet.
                </p>
              ) : (
                <div className="grid gap-3">
                  {reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      userId={review.reviewerId}
                      name={review.reviewerName}
                      rating={review.rating}
                      comment={review.comment}
                      createdAt={review.createdAt}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>
      <BottomNav />
    </div>
  )
}
