import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";
import ReviewCard from "../components/ReviewCard";
import { api, getStoredUser, type Booking, type Listing, type UserReview } from "../lib/api";
import { normalizeRole } from "../lib/roles";

type ProfileProperty = {
  listing: Listing;
  booking?: Booking;
};

type PropertyFilter = "all" | "renting" | "completed" | "vacant";

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-green-50 text-green-700 border-green-200",
    accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    completed: "bg-gray-100 text-gray-600 border-gray-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    cancelled: "bg-red-50 text-red-600 border-red-200",
    declined: "bg-red-50 text-red-600 border-red-200",
  };
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${map[status] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}
    >
      {status}
    </span>
  );
}

function getPropertyGroup(property: ProfileProperty): "renting" | "completed" | "vacant" {
  if (property.booking) {
    const status = property.booking.status.toLowerCase();
    if (status === "completed") return "completed";
    if (status === "accepted" || status === "confirmed" || status === "active" || status === "renting") return "renting";
    return "vacant";
  }
  const status = property.listing.status?.toLowerCase() ?? "";
  if (status === "renting" || status === "active") return "renting";
  return "vacant";
}

export default function Profile() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const role = normalizeRole(user?.role);
  const owner = role === "owner";
  const customer = role === "customer";
  const showProperties = owner || customer;
  const tabs = showProperties
    ? ["Overview", "Properties", "Bookings", "Reviews", "Settings"]
    : ["Overview", "Bookings", "Reviews", "Settings"];
  const [activeTab, setActiveTab] = useState("Overview");
  const [properties, setProperties] = useState<ProfileProperty[]>([]);
  const [propertyFilter, setPropertyFilter] = useState<PropertyFilter>("all");
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [propertiesError, setPropertiesError] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoadingBookings(false);
      return;
    }
    let active = true;
    setLoadingBookings(true);
    api
      .getBookings(user.id)
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch(() => {
        if (active) setBookings([]);
      })
      .finally(() => {
        if (active) setLoadingBookings(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!user) { setLoadingReviews(false); return; }
    let active = true;
    setLoadingReviews(true);
    api.getUserReviews({ reviewedUserId: user.id })
      .then((data) => { if (active) setReviews(data); })
      .catch(() => { if (active) setReviews([]); })
      .finally(() => { if (active) setLoadingReviews(false); });
    return () => { active = false; };
  }, [user?.id]);

  useEffect(() => {
    if (!user || !showProperties) {
      setProperties([]);
      setLoadingProperties(false);
      return;
    }
    let active = true;
    setLoadingProperties(true);
    setPropertiesError("");

    const load = owner
      ? api.getOwnerListings(user.id).then((listings): ProfileProperty[] =>
          listings.map((listing) => ({ listing })),
        )
      : api.getBookings(user.id, "renter").then(async (bookings): Promise<ProfileProperty[]> => {
          const eligible = bookings.filter((booking) => {
            const status = booking.status.toLowerCase();
            return status === "completed" || status === "accepted" || status === "confirmed" || status === "active" || status === "renting";
          });
          const unique = new Map<number, Booking>();
          eligible.forEach((booking) => {
            if (!unique.has(booking.listingId)) unique.set(booking.listingId, booking);
          });
          const loaded = await Promise.all(
            [...unique.values()].map(async (booking): Promise<ProfileProperty | null> => {
              try {
                return { booking, listing: await api.getListing(booking.listingId) };
              } catch {
                return null;
              }
            }),
          );
          return loaded.filter((item): item is ProfileProperty => item !== null);
        });

    load
      .then((data) => {
        if (!active) return;
        setProperties(data);
      })
      .catch((e) => {
        if (!active) return;
        setProperties([]);
        setPropertiesError(e instanceof Error ? e.message : "Failed to load properties");
      })
      .finally(() => { if (active) setLoadingProperties(false); });
    return () => { active = false; };
  }, [user?.id, owner, customer, showProperties]);

  function signOut() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  if (!user) {
    return (
      <div className="min-h-dvh bg-gray-50 pb-20 flex items-center justify-center p-6">
        <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center max-w-md">
          <h1 className="text-xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-500 mt-2">Please sign in to view your profile.</p>
          <button onClick={() => navigate("/login")} className="mt-4 bg-blue-600 text-white font-semibold px-5 py-2.5 rounded-xl">Sign in</button>
        </div>
        <BottomNav />
      </div>
    );
  }

  const name = `${user.firstName} ${user.lastName}`.trim() || user.email;
  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : "—";
  const propertyCounts = {
    all: properties.length,
    renting: properties.filter((property) => getPropertyGroup(property) === "renting").length,
    completed: properties.filter((property) => getPropertyGroup(property) === "completed").length,
    vacant: properties.filter((property) => getPropertyGroup(property) === "vacant").length,
  };
  const visibleProperties = properties.filter(
    (property) => propertyFilter === "all" || getPropertyGroup(property) === propertyFilter,
  );
  const propertyFilters: Array<{ id: PropertyFilter; label: string; count: number }> = customer
    ? [
        { id: "all", label: "All", count: propertyCounts.all },
        { id: "renting", label: "Renting", count: propertyCounts.renting },
        { id: "completed", label: "Completed", count: propertyCounts.completed },
      ]
    : [
        { id: "all", label: "All", count: propertyCounts.all },
        { id: "renting", label: "Renting", count: propertyCounts.renting },
        { id: "vacant", label: "Vacant", count: propertyCounts.vacant },
      ];

  return (
    <div className="min-h-dvh bg-gray-50 pb-20">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigate("/")} className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
              <svg viewBox="0 0 32 32" className="w-4 h-4 fill-white" aria-hidden="true"><path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" /></svg>
            </div>
            <span className="font-bold text-lg text-blue-600 tracking-tight">BoardMate</span>
          </button>
          <button onClick={signOut} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border border-gray-300 text-gray-700 hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-colors">Sign out</button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 sm:py-8 space-y-4 sm:space-y-6">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="h-28 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400" />
          <div className="px-4 sm:px-6 pb-6">
            <div className="flex items-end gap-4 -mt-12 mb-4">
              <div className="w-24 h-24 rounded-2xl bg-blue-700 ring-4 ring-white shadow-lg flex items-center justify-center text-white text-2xl font-bold">
                {(user.firstName?.[0] ?? "") + (user.lastName?.[0] ?? "") || "U"}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-900">{name}</h1>
                {user.isVerified && <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full font-semibold">Verified</span>}
                <span className="text-xs bg-gray-100 text-gray-600 border border-gray-200 px-2.5 py-0.5 rounded-full font-semibold capitalize">{user.role}</span>
              </div>
              <p className="text-sm text-gray-500">{user.email}</p>
            </div>
            <div className={`grid ${showProperties ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"} gap-4 mt-5 pt-5 border-t border-gray-100`}>
              {showProperties && (
                <div className="text-center"><p className="text-2xl font-bold text-blue-600">{properties.length}</p><p className="text-xs text-gray-500 mt-0.5">Properties</p></div>
              )}
              <div className="text-center"><p className="text-2xl font-bold text-blue-600">{reviews.length}</p><p className="text-xs text-gray-500 mt-0.5">Reviews</p></div>
              <div className="text-center"><p className="text-lg font-bold text-gray-900 capitalize mt-1">{user.role}</p><p className="text-xs text-gray-500 mt-0.5">Role</p></div>
              <div className="text-center"><p className="text-lg font-bold text-gray-900 mt-1">{user.isVerified ? "Yes" : "No"}</p><p className="text-xs text-gray-500 mt-0.5">Verified</p></div>
            </div>
          </div>
        </div>

        <div className="flex gap-1 overflow-x-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-1.5" style={{ scrollbarWidth: "none" }}>
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`shrink-0 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors ${activeTab === tab ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}>{tab}</button>
          ))}
        </div>

        {activeTab === "Overview" && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
            <h2 className="font-semibold text-gray-900">Account information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[{ label: "Full name", value: name }, { label: "Email", value: user.email }, { label: "Phone", value: user.phone || "—" }, { label: "Role", value: user.role }, { label: "User ID", value: String(user.id) }, { label: "Verified", value: user.isVerified ? "Yes" : "No" }].map((f) => (
                <div key={f.label}>
                  <label className="block text-xs font-medium text-gray-400 mb-1">{f.label}</label>
                  <p className="text-sm font-medium text-gray-900 capitalize">{f.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {showProperties && activeTab === "Properties" && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-gray-900">{owner ? "All properties" : "Your properties"}</h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {owner
                      ? "Every listing you own, including pending and inactive properties."
                      : "Properties from your completed stays and active rentals."}
                  </p>
                </div>
                <button
                  onClick={() => navigate(owner ? "/my-listings" : "/bookings")}
                  className="shrink-0 self-start text-sm font-semibold text-blue-600 hover:underline"
                >
                  {owner ? "Manage listings" : "View bookings"}
                </button>
              </div>
              <div className="flex gap-1 overflow-x-auto bg-gray-50 rounded-xl p-1.5 mt-5" style={{ scrollbarWidth: "none" }}>
                {propertyFilters.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setPropertyFilter(item.id)}
                    className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${propertyFilter === item.id ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-white"}`}
                  >
                    {item.label}
                    <span className={`ml-1.5 text-xs ${propertyFilter === item.id ? "text-blue-100" : "text-gray-400"}`}>{item.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {loadingProperties ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-500">Loading properties…</div>
            ) : propertiesError ? (
              <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-10 text-center text-red-600">{propertiesError}</div>
            ) : visibleProperties.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-500">
                {propertyFilter === "all"
                  ? owner ? "You have not added any properties yet." : "No completed or active rental properties yet."
                  : `No ${propertyFilter} properties found.`}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {visibleProperties.map(({ listing, booking }) => {
                  const group = getPropertyGroup({ listing, booking });
                  const statusLabel = group === "completed" ? "Completed" : group === "renting" ? "Renting" : "Vacant";
                  const statusClass = group === "completed"
                    ? "bg-blue-50 text-blue-700 border-blue-200"
                    : group === "renting"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-gray-100 text-gray-600 border-gray-200";
                  const image = listing.photos?.[0] ?? "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=720&h=480&fit=crop&auto=format";
                  return (
                    <article key={listing.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                      <button onClick={() => navigate(`/listing/${listing.id}`)} className="w-full text-left">
                        <div className="relative h-40 bg-gray-100">
                          <img src={image} alt={listing.title} className="w-full h-full object-cover" />
                          <span className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full border ${statusClass}`}>{statusLabel}</span>
                          <span className="absolute bottom-3 right-3 text-sm font-bold text-gray-900 bg-white/95 backdrop-blur px-3 py-1.5 rounded-full shadow-sm">
                            ₱{Number(listing.price ?? 0).toLocaleString()}<span className="text-xs font-medium text-gray-400">/{listing.period ?? "mo"}</span>
                          </span>
                        </div>
                        <div className="p-4">
                          <p className="text-xs font-mono text-gray-400">{listing.reference ?? `LIST-${listing.id}`}</p>
                          <h3 className="font-bold text-gray-900 mt-1 line-clamp-1">{listing.title}</h3>
                          <p className="text-sm text-gray-500 mt-1 line-clamp-1">{listing.location}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {booking
                              ? `${booking.durationMonths} month${booking.durationMonths === 1 ? "" : "s"} · Move-in ${new Date(booking.moveInDate).toLocaleDateString()}`
                              : listing.currentTenantName
                                ? `Tenant ${listing.currentTenantName}`
                                : listing.availability || "Available"}
                          </p>
                          {booking && <p className="text-xs font-semibold text-blue-600 mt-1">{booking.reference} · Owner {booking.ownerName}</p>}
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "Bookings" && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-900">My Bookings</h2>
            {loadingBookings ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-500">
                Loading bookings…
              </div>
            ) : bookings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-500">
                No bookings found in the database.
              </div>
            ) : (
              bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">
                      {b.listingTitle}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Move-in {new Date(b.moveInDate).toLocaleDateString()} ·{" "}
                      {b.durationMonths} month{b.durationMonths > 1 ? "s" : ""}
                    </p>
                    <p className="text-xs text-blue-600 font-medium mt-1">
                      {b.reference}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <StatusBadge status={b.status} />
                    <p className="font-bold text-gray-900">
                      ₱{Number(b.monthlyRent).toLocaleString()}
                      <span className="text-gray-400 font-normal text-xs">
                        /mo
                      </span>
                    </p>
                    <button
                      onClick={() => navigate(`/booking/${b.id}`)}
                      className="text-xs font-semibold px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "Reviews" && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold text-gray-900">User reviews</h2>
                <p className="text-sm text-gray-500 mt-0.5">What people said about {name}.</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl font-bold text-blue-600">{averageRating}</p>
                <p className="text-xs text-gray-400">
                  {reviews.length} review{reviews.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
            {loadingReviews ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-500">Loading reviews…</div>
            ) : reviews.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-500">
                No user reviews yet.
              </div>
            ) : (
              reviews.map((review) => (
                <ReviewCard
                  key={review.id}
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

        {activeTab === "Settings" && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-3">
            <h2 className="font-semibold text-gray-900">Account</h2>
            <p className="text-sm text-gray-500">Profile and account settings are managed from your stored account data. Additional settings endpoints are not yet available.</p>
            <button onClick={signOut} className="mt-2 inline-flex items-center px-4 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors">Sign out</button>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
