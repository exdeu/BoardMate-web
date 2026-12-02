import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";
import UserProfileLink from "../components/UserProfileLink";
import { api, getStoredUser, type Booking } from "../lib/api";
import { isOwner } from "../lib/roles";

type Filter = "all" | "pending" | "active" | "completed" | "closed";

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "active", label: "Active" },
  { id: "completed", label: "Completed" },
  { id: "closed", label: "Closed" },
];

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-blue-50 text-blue-700 border-blue-200",
  cancelled: "bg-gray-100 text-gray-600 border-gray-200",
  declined: "bg-red-50 text-red-600 border-red-200",
};

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

function matchesFilter(booking: Booking, filter: Filter) {
  const status = booking.status.toLowerCase();
  if (filter === "all") return true;
  if (filter === "active") return status === "accepted" || status === "confirmed";
  if (filter === "closed") return status === "cancelled" || status === "declined";
  return status === filter;
}

export default function Bookings() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const owner = !!user && isOwner(user);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    let active = true;
    setLoading(true);
    api.getBookings(user.id, owner ? "landlord" : "renter")
      .then((data) => { if (active) { setBookings(data); setError(""); } })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : "Failed to load bookings"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?.id, owner]);

  const counts = useMemo(() => ({
    all: bookings.length,
    pending: bookings.filter((b) => matchesFilter(b, "pending")).length,
    active: bookings.filter((b) => matchesFilter(b, "active")).length,
    completed: bookings.filter((b) => matchesFilter(b, "completed")).length,
    closed: bookings.filter((b) => matchesFilter(b, "closed")).length,
  }), [bookings]);

  const visibleBookings = bookings.filter((booking) => matchesFilter(booking, filter));

  async function updateStatus(booking: Booking, status: string) {
    setUpdatingId(booking.id);
    try {
      const updated = await api.updateBookingStatus(booking.id, status);
      setBookings((prev) => prev.map((item) => item.id === updated.id ? updated : item));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to update booking");
    } finally {
      setUpdatingId(null);
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24 flex items-center justify-center p-6">
        <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center max-w-md">
          <h1 className="text-xl font-bold text-gray-900">Bookings</h1>
          <p className="text-gray-500 mt-2">Please sign in to view your booking requests.</p>
          <button onClick={() => navigate("/login")} className="mt-4 bg-blue-600 text-white font-semibold px-5 py-2.5 rounded-xl">Sign in</button>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto h-16 px-3 sm:px-5 flex items-center justify-between gap-3">
          <button
            onClick={() => navigate(owner ? "/dashboard" : "/listings")}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            <span aria-hidden="true">←</span>
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="text-center">
            <p className="font-bold text-gray-900">Bookings</p>
            <p className="text-xs text-gray-400 capitalize">{owner ? "Owner requests" : "Your requests"}</p>
          </div>
          <span className="text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-full">
            {bookings.length} total
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-5 py-4 sm:py-5 space-y-4 sm:space-y-5">
        <div>
          <p className="text-sm font-semibold text-blue-600">{owner ? "Owner workspace" : "Renter workspace"}</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
            {owner ? "Booking requests" : "Your booking requests"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {owner
              ? "Review requests for your listings and update their status."
              : "Track the requests you sent and their current status."}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {([
            { id: "all" as Filter, label: "All bookings", count: counts.all, color: "text-gray-900", surface: "bg-white" },
            { id: "pending" as Filter, label: "Pending", count: counts.pending, color: "text-amber-600", surface: "bg-amber-50/70" },
            { id: "active" as Filter, label: "Active", count: counts.active, color: "text-emerald-600", surface: "bg-emerald-50/70" },
            { id: "completed" as Filter, label: "Completed", count: counts.completed, color: "text-blue-600", surface: "bg-blue-50/70" },
          ]).map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`text-left rounded-2xl border p-3 sm:p-4 transition-all ${item.surface} ${filter === item.id ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-100 hover:border-blue-200"}`}
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{item.label}</p>
              <p className={`text-2xl font-bold mt-1.5 ${item.color}`}>{item.count}</p>
            </button>
          ))}
        </div>

        <div className="flex gap-1 overflow-x-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-1.5" style={{ scrollbarWidth: "none" }}>
          {FILTERS.map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${filter === item.id ? "bg-blue-600 text-white shadow-sm" : "text-gray-600 hover:bg-gray-100"}`}
            >
              {item.label}
              <span className={`ml-1.5 text-xs ${filter === item.id ? "text-blue-100" : "text-gray-400"}`}>{counts[item.id]}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-500">Loading bookings…</div>
        ) : error ? (
          <div className="bg-white border border-red-100 rounded-2xl p-10 text-center text-red-600">{error}</div>
        ) : visibleBookings.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-10 text-center">
            <p className="font-semibold text-gray-900">No bookings found</p>
            <p className="text-sm text-gray-500 mt-1">
              {filter === "all" ? "Booking requests will appear here." : "Try another status filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleBookings.map((booking) => {
              const pending = booking.status.toLowerCase() === "pending";
              const busy = updatingId === booking.id;
              return (
                <article key={booking.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono text-gray-400">{booking.reference}</span>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${STATUS_STYLES[booking.status] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
                          {booking.status}
                        </span>
                      </div>
                      <h2 className="font-bold text-gray-900 text-base line-clamp-1">{booking.listingTitle}</h2>
                      <p className="text-sm text-gray-500">
                        {owner ? (
                          <>
                            Requested by{" "}
                            <UserProfileLink
                              userId={booking.renterId}
                              className="font-medium text-blue-600 hover:underline"
                            >
                              {booking.renterName}
                            </UserProfileLink>
                          </>
                        ) : (
                          <>
                            Owner{" "}
                            <UserProfileLink
                              userId={booking.ownerId}
                              className="font-medium text-blue-600 hover:underline"
                            >
                              {booking.ownerName}
                            </UserProfileLink>
                          </>
                        )}
                      </p>
                      <p className="text-xs text-gray-400">Requested on {formatDate(booking.createdAt)}</p>
                    </div>
                    <p className="font-bold text-gray-900 shrink-0">
                      ₱{Number(booking.totalDue).toLocaleString()}
                      <span className="block text-xs font-normal text-gray-400 text-right">total due</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-gray-100 border-y border-gray-100">
                    {[
                      { label: "Move-in", value: formatDate(booking.moveInDate) },
                      { label: "Duration", value: `${booking.durationMonths} month${booking.durationMonths > 1 ? "s" : ""}` },
                      { label: "Monthly rent", value: `₱${Number(booking.monthlyRent).toLocaleString()}` },
                      { label: "Renter", value: booking.renterName || "—" },
                    ].map((item) => (
                      <div key={item.label} className="bg-white px-4 py-3">
                        <p className="text-xs text-gray-400">{item.label}</p>
                        <p className="text-sm font-semibold text-gray-900 mt-1 truncate">
                          {item.label === "Renter" ? (
                            <UserProfileLink
                              userId={booking.renterId}
                              className="hover:text-blue-600 hover:underline"
                            >
                              {item.value}
                            </UserProfileLink>
                          ) : (
                            item.value
                          )}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => navigate(`/booking/${booking.id}`)}
                      className="text-sm font-semibold px-3.5 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                    >
                      View details
                    </button>
                    {pending && owner && (
                      <>
                        <button
                          disabled={busy}
                          onClick={() => void updateStatus(booking, "accepted")}
                          className="text-sm font-semibold px-3.5 py-2 rounded-xl border border-emerald-200 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 transition-colors"
                        >
                          {busy ? "Updating…" : "Accept"}
                        </button>
                        <button
                          disabled={busy}
                          onClick={() => void updateStatus(booking, "declined")}
                          className="text-sm font-semibold px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
                        >
                          Decline
                        </button>
                      </>
                    )}
                    {pending && !owner && (
                      <button
                        disabled={busy}
                        onClick={() => void updateStatus(booking, "cancelled")}
                        className="text-sm font-semibold px-3.5 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                      >
                        {busy ? "Updating…" : "Cancel request"}
                      </button>
                    )}
                    <button
                      onClick={() => navigate("/messages")}
                      className="ml-auto text-sm font-semibold px-3.5 py-2 rounded-xl border border-gray-200 text-gray-600 hover:text-blue-600 hover:border-blue-200 transition-colors"
                    >
                      Messages
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
