import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";

type ListingStatus = "pending" | "renting" | "vacant";
type Filter = "all" | ListingStatus;

const OWNER_LISTINGS = [
  {
    id: 1,
    title: "Modern Studio Unit near BGC",
    location: "Bonifacio Global City, Taguig",
    image: "https://images.unsplash.com/photo-1633505765486-e404bbbec654?w=720&h=480&fit=crop&auto=format",
    price: 18500,
    status: "pending" as ListingStatus,
    tenant: "Jessa Santos",
    detail: "Payment confirmation needed",
    reference: "BM-2026-1048",
  },
  {
    id: 2,
    title: "Private Room in Makati CBD",
    location: "Bel-Air, Makati City",
    image: "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=720&h=480&fit=crop&auto=format",
    price: 8500,
    status: "pending" as ListingStatus,
    tenant: "Carlo Mendoza",
    detail: "Booking deposit submitted",
    reference: "BM-2026-1045",
  },
  {
    id: 3,
    title: "Bright 1BR Apartment",
    location: "Diliman, Quezon City",
    image: "https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=720&h=480&fit=crop&auto=format",
    price: 14000,
    status: "pending" as ListingStatus,
    tenant: "Aisha Reyes",
    detail: "Advance rent awaiting review",
    reference: "BM-2026-1039",
  },
  {
    id: 4,
    title: "Spacious 2BR Condo in Ortigas",
    location: "Ortigas Center, Pasig",
    image: "https://images.unsplash.com/photo-1702014862053-946a122b920d?w=720&h=480&fit=crop&auto=format",
    price: 32000,
    status: "renting" as ListingStatus,
    tenant: "Jerome Tan",
    detail: "Lease ends Mar 31, 2027",
    reference: "BM-2026-0982",
  },
  {
    id: 5,
    title: "Furnished Executive Room",
    location: "Filinvest, Alabang",
    image: "https://images.unsplash.com/photo-1585128792103-0b591f96512e?w=720&h=480&fit=crop&auto=format",
    price: 22000,
    status: "renting" as ListingStatus,
    tenant: "Patricia Lim",
    detail: "Lease ends Jan 15, 2027",
    reference: "BM-2026-0971",
  },
  {
    id: 6,
    title: "Minimalist Studio in Eastwood",
    location: "Libis, Quezon City",
    image: "https://images.unsplash.com/photo-1702014857653-dcea938d51f0?w=720&h=480&fit=crop&auto=format",
    price: 15500,
    status: "renting" as ListingStatus,
    tenant: "Marco Alvarez",
    detail: "Lease ends Feb 28, 2027",
    reference: "BM-2026-0956",
  },
  {
    id: 7,
    title: "Cozy Studio in Mandaluyong",
    location: "Wack-Wack, Mandaluyong",
    image: "https://images.unsplash.com/photo-1785232244548-5cfe6fb60418?w=720&h=480&fit=crop&auto=format",
    price: 12000,
    status: "renting" as ListingStatus,
    tenant: "Diana Santos",
    detail: "Lease ends Dec 31, 2026",
    reference: "BM-2026-0918",
  },
  {
    id: 8,
    title: "Clean Single Room in Caloocan",
    location: "Grace Park, Caloocan",
    image: "https://images.unsplash.com/photo-1721274505817-e3ccb4fc6390?w=720&h=480&fit=crop&auto=format",
    price: 4500,
    status: "vacant" as ListingStatus,
    tenant: null,
    detail: "Available now",
    reference: "LIST-2026-006",
  },
];

const STATUS_STYLES: Record<ListingStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  renting: "bg-emerald-50 text-emerald-700 border-emerald-200",
  vacant: "bg-gray-100 text-gray-600 border-gray-200",
};

export default function MyListings() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => ({
    all: OWNER_LISTINGS.length,
    pending: OWNER_LISTINGS.filter((listing) => listing.status === "pending").length,
    renting: OWNER_LISTINGS.filter((listing) => listing.status === "renting").length,
    vacant: OWNER_LISTINGS.filter((listing) => listing.status === "vacant").length,
  }), []);

  const visibleListings = OWNER_LISTINGS.filter((listing) => {
    const matchesFilter = filter === "all" || listing.status === filter;
    const searchText = `${listing.title} ${listing.location} ${listing.tenant ?? ""}`.toLowerCase();
    return matchesFilter && searchText.includes(query.trim().toLowerCase());
  });

  function openListing(listing: (typeof OWNER_LISTINGS)[number]) {
    if (listing.status === "pending") {
      navigate("/booking-confirmation");
      return;
    }
    navigate(`/listing/${listing.id}`);
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto h-16 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4">
          <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414z" clipRule="evenodd" />
            </svg>
            <span className="hidden sm:inline">Dashboard</span>
          </button>
          <p className="font-bold text-gray-900">My listings</p>
          <button onClick={() => navigate("/add-listing")} className="inline-flex items-center gap-1.5 bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M10 3a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H4a1 1 0 1 1 0-2h5V4a1 1 0 0 1 1-1z" clipRule="evenodd" />
            </svg>
            <span className="hidden sm:inline">Add listing</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5 sm:py-6 space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-blue-600">Owner workspace</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">Manage your properties</h1>
            <p className="text-sm text-gray-500 mt-1">Track booking reviews, active tenants, and available units.</p>
          </div>
          {counts.pending > 0 && (
            <button onClick={() => setFilter("pending")} className="inline-flex items-center gap-2 text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-xl hover:bg-amber-100 transition-colors">
              <span className="w-2 h-2 bg-amber-500 rounded-full" />
              {counts.pending} booking confirmations need review
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-3">
          {([
            { id: "all", label: "Total listings", count: counts.all, color: "text-gray-900", surface: "bg-white" },
            { id: "pending", label: "Pending", count: counts.pending, color: "text-amber-600", surface: "bg-amber-50/70" },
            { id: "renting", label: "Renting", count: counts.renting, color: "text-emerald-600", surface: "bg-emerald-50/70" },
            { id: "vacant", label: "Vacant", count: counts.vacant, color: "text-blue-600", surface: "bg-blue-50/70" },
          ] as const).map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`text-left rounded-2xl border p-4 sm:p-5 transition-all ${item.surface} ${filter === item.id ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-100 hover:border-blue-200"}`}
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{item.label}</p>
              <p className={`text-3xl font-bold mt-2 ${item.color}`}>{item.count}</p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 flex flex-col sm:flex-row gap-3 sm:items-center">
          <div className="relative flex-1">
            <svg viewBox="0 0 24 24" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 fill-none stroke-gray-400" strokeWidth="2" aria-hidden="true">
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
          <p className="text-sm text-gray-500 px-1"><span className="font-semibold text-gray-900">{visibleListings.length}</span> shown</p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleListings.map((listing) => (
            <article
              key={listing.id}
              className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md ${listing.status === "pending" ? "border-amber-200" : "border-gray-100"}`}
            >
              <button onClick={() => openListing(listing)} className="w-full text-left">
                <div className="relative h-44 bg-gray-100">
                  <img src={listing.image} alt={listing.title} className="w-full h-full object-cover" />
                  <span className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full border capitalize ${STATUS_STYLES[listing.status]}`}>
                    {listing.status}
                  </span>
                  <span className="absolute bottom-3 left-3 text-sm font-bold text-gray-900 bg-white/95 backdrop-blur px-3 py-1.5 rounded-full shadow-sm">
                    ₱{listing.price.toLocaleString()}<span className="text-xs font-medium text-gray-400">/mo</span>
                  </span>
                </div>

                <div className="p-4">
                  <p className="text-xs font-mono text-gray-400">{listing.reference}</p>
                  <h2 className="font-bold text-gray-900 mt-1 line-clamp-1">{listing.title}</h2>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-1">{listing.location}</p>

                  <div className={`mt-4 rounded-xl p-3 ${listing.status === "pending" ? "bg-amber-50" : listing.status === "renting" ? "bg-emerald-50" : "bg-gray-50"}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500">{listing.status === "vacant" ? "Availability" : "Tenant"}</p>
                        <p className="text-sm font-semibold text-gray-900 truncate">{listing.tenant ?? "No current tenant"}</p>
                      </div>
                      {listing.status === "pending" && (
                        <span className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 7v5l3 2" />
                          </svg>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{listing.detail}</p>
                  </div>
                </div>
              </button>

              <div className="px-4 pb-4 flex gap-2">
                <button
                  onClick={() => openListing(listing)}
                  className={`flex-1 text-sm font-semibold py-2.5 rounded-xl transition-colors ${listing.status === "pending" ? "bg-blue-600 text-white hover:bg-blue-700" : "border border-gray-200 text-gray-700 hover:bg-gray-50"}`}
                >
                  {listing.status === "pending" ? "Review booking" : listing.status === "renting" ? "View lease" : "View listing"}
                </button>
                <button onClick={() => navigate("/messages")} className="w-10 h-10 border border-gray-200 text-gray-500 rounded-xl flex items-center justify-center hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-colors" aria-label="Open messages">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </button>
              </div>
            </article>
          ))}
        </div>

        {visibleListings.length === 0 && (
          <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center">
            <p className="font-semibold text-gray-900">No listings found</p>
            <p className="text-sm text-gray-500 mt-1">Try another status or search term.</p>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
