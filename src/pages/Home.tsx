import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import BottomNav from "../components/BottomNav";
import MapView from "./MapView";

const CATEGORIES = [
  { id: "all", label: "All", icon: "🏠" },
  { id: "boarding", label: "Boarding Houses", icon: "🛏️" },
  { id: "studio", label: "Studio Units", icon: "🪟" },
  { id: "condo", label: "Condominiums", icon: "🏢" },
  { id: "apartment", label: "Apartments", icon: "🏬" },
  { id: "bedspace", label: "Bed Space", icon: "🛌" },
  { id: "shared", label: "Shared Living", icon: "🤝" },
  { id: "furnished", label: "Fully Furnished", icon: "🛋️" },
  { id: "pet", label: "Pet Friendly", icon: "🐾" },
];

const LISTINGS = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=600&h=400&fit=crop&auto=format",
    title: "Private Room in Quiet Boarding House",
    location: "Makati City, Metro Manila",
    host: "Hosted by Rosa",
    dates: "Available now",
    price: 8500,
    currency: "₱",
    period: "mo",
    rating: 4.91,
    reviews: 84,
    category: "boarding",
    verified: true,
    favorite: false,
    tags: ["Wi-Fi", "AC", "Water incl."],
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1633505765486-e404bbbec654?w=600&h=400&fit=crop&auto=format",
    title: "Modern Studio Unit near BGC",
    location: "Taguig, Metro Manila",
    host: "Hosted by Marco",
    dates: "Available Dec 1",
    price: 18500,
    currency: "₱",
    period: "mo",
    rating: 4.97,
    reviews: 52,
    category: "studio",
    verified: true,
    favorite: false,
    tags: ["Fully Furnished", "Gym", "Parking"],
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=600&h=400&fit=crop&auto=format",
    title: "Bright 1BR Apartment, City View",
    location: "Quezon City, Metro Manila",
    host: "Hosted by Diana",
    dates: "Available now",
    price: 14000,
    currency: "₱",
    period: "mo",
    rating: 4.88,
    reviews: 137,
    category: "apartment",
    verified: false,
    favorite: false,
    tags: ["Balcony", "Wi-Fi", "Laundry"],
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1785232244548-5cfe6fb60418?w=600&h=400&fit=crop&auto=format",
    title: "Cozy Studio with Blue Accent Decor",
    location: "Mandaluyong, Metro Manila",
    host: "Hosted by Kevin",
    dates: "Available Jan 15",
    price: 12000,
    currency: "₱",
    period: "mo",
    rating: 4.85,
    reviews: 61,
    category: "studio",
    verified: true,
    favorite: false,
    tags: ["Smart TV", "AC", "Security"],
  },
  {
    id: 5,
    image: "https://images.unsplash.com/photo-1702014862053-946a122b920d?w=600&h=400&fit=crop&auto=format",
    title: "Spacious 2BR Condo in the Heart of Ortigas",
    location: "Pasig, Metro Manila",
    host: "Hosted by Carla",
    dates: "Available now",
    price: 32000,
    currency: "₱",
    period: "mo",
    rating: 4.94,
    reviews: 29,
    category: "condo",
    verified: true,
    favorite: false,
    tags: ["Pool", "Gym", "Concierge"],
  },
  {
    id: 6,
    image: "https://images.unsplash.com/photo-1721274505817-e3ccb4fc6390?w=600&h=400&fit=crop&auto=format",
    title: "Clean Single Room — Boarding House",
    location: "Caloocan, Metro Manila",
    host: "Hosted by Ben",
    dates: "Available now",
    price: 4500,
    currency: "₱",
    period: "mo",
    rating: 4.78,
    reviews: 209,
    category: "boarding",
    verified: false,
    favorite: false,
    tags: ["Wi-Fi", "Shared Bath", "Ref"],
  },
  {
    id: 7,
    image: "https://images.unsplash.com/photo-1774311237295-a65a4c1ff38a?w=600&h=400&fit=crop&auto=format",
    title: "Minimalist Studio with Nature View",
    location: "Antipolo, Rizal",
    host: "Hosted by Lena",
    dates: "Available now",
    price: 9800,
    currency: "₱",
    period: "mo",
    rating: 4.93,
    reviews: 43,
    category: "studio",
    verified: true,
    favorite: false,
    tags: ["Mountain View", "AC", "Kitchen"],
  },
  {
    id: 8,
    image: "https://images.unsplash.com/photo-1636928297647-7575203ae73b?w=600&h=400&fit=crop&auto=format",
    title: "Bed Space in All-Female Dormitory",
    location: "Sampaloc, Manila",
    host: "Hosted by Ate Nena",
    dates: "Available now",
    price: 3200,
    currency: "₱",
    period: "mo",
    rating: 4.82,
    reviews: 315,
    category: "bedspace",
    verified: true,
    favorite: false,
    tags: ["Curfew 10PM", "Meals Available", "CCTV"],
  },
  {
    id: 9,
    image: "https://images.unsplash.com/photo-1702014857653-dcea938d51f0?w=600&h=400&fit=crop&auto=format",
    title: "Pet-Friendly Studio near Eastwood",
    location: "Libis, Quezon City",
    host: "Hosted by Jake",
    dates: "Available Dec 15",
    price: 15500,
    currency: "₱",
    period: "mo",
    rating: 4.9,
    reviews: 71,
    category: "pet",
    verified: true,
    favorite: false,
    tags: ["Pet OK", "Wi-Fi", "Park Nearby"],
  },
  {
    id: 10,
    image: "https://images.unsplash.com/photo-1663642956792-f559d1108c2c?w=600&h=400&fit=crop&auto=format",
    title: "Shared Living Space — 3 Roommates",
    location: "Pasay, Metro Manila",
    host: "Hosted by Mia",
    dates: "Available now",
    price: 6000,
    currency: "₱",
    period: "mo",
    rating: 4.75,
    reviews: 58,
    category: "shared",
    verified: false,
    favorite: false,
    tags: ["Bills Incl.", "Wi-Fi", "Common Area"],
  },
  {
    id: 11,
    image: "https://images.unsplash.com/photo-1585128792103-0b591f96512e?w=600&h=400&fit=crop&auto=format",
    title: "Fully Furnished Executive Room",
    location: "Alabang, Muntinlupa",
    host: "Hosted by Trish",
    dates: "Available Jan 1",
    price: 22000,
    currency: "₱",
    period: "mo",
    rating: 4.96,
    reviews: 18,
    category: "furnished",
    verified: true,
    favorite: false,
    tags: ["Fully Furnished", "Parking", "Security"],
  },
  {
    id: 12,
    image: "https://images.unsplash.com/photo-1721739232537-c66523d1c14d?w=600&h=400&fit=crop&auto=format",
    title: "Affordable Room Near UST & DLSU",
    location: "Ermita, Manila",
    host: "Hosted by Mang Boy",
    dates: "Available now",
    price: 3800,
    currency: "₱",
    period: "mo",
    rating: 4.71,
    reviews: 422,
    category: "boarding",
    verified: false,
    favorite: false,
    tags: ["Students OK", "Wi-Fi", "Near Transit"],
  },
];

function StarIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-3 h-3 fill-current" aria-hidden="true">
      <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0z" />
    </svg>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={`w-5 h-5 ${filled ? "fill-blue-600 stroke-blue-600" : "fill-transparent stroke-white"}`} strokeWidth="2.5">
      <path d="M16 28c7-4.73 14-10 14-17a6 6 0 0 0-12 0 6 6 0 0 0-12 0c0 7 7 12.24 10 17z" />
    </svg>
  );
}

function BoardMateLogo({ onClick }: { onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 shrink-0">
      <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
        <svg viewBox="0 0 32 32" className="w-5 h-5 fill-white" aria-hidden="true">
          <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
        </svg>
      </div>
      <span className="font-bold text-xl text-blue-600 hidden md:block tracking-tight">BoardMate</span>
    </button>
  );
}

function ListingCard({ listing }: { listing: typeof LISTINGS[0] }) {
  const navigate = useNavigate();
  const [favorited, setFavorited] = useState(listing.favorite);
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <div className="group cursor-pointer" onClick={() => navigate(`/listing/${listing.id}`)}>
      <div className="relative rounded-2xl overflow-hidden aspect-square bg-blue-50 mb-3">
        <img
          src={listing.image}
          alt={listing.title}
          onLoad={() => setImgLoaded(true)}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
        />
        <button
          onClick={(e) => { e.stopPropagation(); setFavorited(!favorited); }}
          className="absolute top-3 right-3 p-1 hover:scale-110 transition-transform"
          aria-label={favorited ? "Remove from wishlist" : "Save listing"}
        >
          <HeartIcon filled={favorited} />
        </button>
        {listing.verified && (
          <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
            <svg viewBox="0 0 20 20" className="w-3 h-3 fill-white" aria-hidden="true">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 0 1 0 1.414l-8 8a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 12.586l7.293-7.293a1 1 0 0 1 1.414 0z" clipRule="evenodd" />
            </svg>
            Verified
          </div>
        )}
      </div>
      <div className="space-y-1">
        <div className="flex justify-between items-start gap-2">
          <p className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">{listing.title}</p>
          <span className="flex items-center gap-0.5 text-gray-900 text-sm ml-1 shrink-0">
            <StarIcon />
            {listing.rating}
          </span>
        </div>
        <p className="text-gray-500 text-sm">{listing.location}</p>
        <p className="text-gray-400 text-sm">{listing.dates}</p>
        <div className="flex flex-wrap gap-1 pt-0.5">
          {listing.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium border border-blue-100">
              {tag}
            </span>
          ))}
        </div>
        <p className="text-gray-900 text-sm pt-0.5">
          <span className="font-bold">{listing.currency}{listing.price.toLocaleString()}</span>
          <span className="text-gray-500"> / {listing.period}</span>
        </p>
      </div>
    </div>
  );
}

export default function Home() {
  const [searchParams] = useSearchParams();
  const [billsToggle, setBillsToggle] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "map">(
    searchParams.get("view") === "map" ? "map" : "list",
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [locationFilter, setLocationFilter] = useState("all");
  const [roomTypeFilter, setRoomTypeFilter] = useState("all");
  const [maxBudget, setMaxBudget] = useState(0);

  const filtered = LISTINGS.filter((listing) => {
    const roomTypeMatches = roomTypeFilter === "all" || listing.category === roomTypeFilter;
    const locationMatches =
      locationFilter === "all" ||
      listing.location.toLowerCase().includes(locationFilter.toLowerCase());
    const budgetMatches = maxBudget === 0 || listing.price <= maxBudget;
    const billsMatch =
      !billsToggle ||
      listing.tags.some((tag) => /bills|water incl/i.test(tag));

    return roomTypeMatches && locationMatches && budgetMatches && billsMatch;
  });

  function resetFilters() {
    setLocationFilter("all");
    setRoomTypeFilter("all");
    setMaxBudget(0);
    setBillsToggle(false);
  }

  return (
    <div className="min-h-full bg-white">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-[1760px] mx-auto px-3 sm:px-6 md:px-10">
          <div className="relative h-16 sm:h-20 flex items-center justify-end gap-2 sm:gap-3">
            <div className="absolute left-1/2 -translate-x-1/2">
              <BoardMateLogo />
            </div>
            <button
              onClick={() => setFiltersOpen((open) => !open)}
              className={`w-10 sm:w-auto h-10 flex items-center justify-center gap-2 border rounded-xl sm:px-4 transition-colors ${filtersOpen ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-blue-50"}`}
              aria-label="Open property filters"
            >
                <svg viewBox="0 0 32 32" className="w-4 h-4 fill-current text-gray-700" aria-hidden="true">
                  <path d="M7 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4A2 2 0 0 1 7 5zm18-2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM7 17a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm18-2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />
                </svg>
                <span className="hidden sm:inline text-sm font-medium text-gray-700 whitespace-nowrap">Filters</span>
            </button>

            <div className={`h-10 flex items-center gap-2 border rounded-xl px-2 sm:px-3 lg:px-4 transition-colors ${billsToggle ? "border-blue-400 bg-blue-50" : "border-gray-300"}`}>
                <span className="hidden sm:inline text-sm font-medium text-gray-700 whitespace-nowrap">Bills included</span>
                <button
                  onClick={() => setBillsToggle(!billsToggle)}
                  className={`relative w-10 h-6 shrink-0 rounded-full transition-colors ${billsToggle ? "bg-blue-600" : "bg-gray-300"}`}
                  aria-pressed={billsToggle}
                  aria-label="Show listings with bills included"
                >
                  <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${billsToggle ? "translate-x-4" : "translate-x-0"}`} />
                </button>
            </div>
          </div>
          {filtersOpen && (
            <div className="border-t border-gray-100 py-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
              <label className="space-y-1.5">
                <span className="block text-xs font-semibold text-gray-500">Location</span>
                <select
                  value={locationFilter}
                  onChange={(event) => setLocationFilter(event.target.value)}
                  className="w-full border border-gray-200 rounded-xl bg-white px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Anywhere in Metro Manila</option>
                  <option value="Makati">Makati</option>
                  <option value="Taguig">Taguig</option>
                  <option value="Quezon City">Quezon City</option>
                  <option value="Mandaluyong">Mandaluyong</option>
                  <option value="Pasig">Pasig</option>
                  <option value="Caloocan">Caloocan</option>
                  <option value="Manila">Manila</option>
                </select>
              </label>
              <label className="space-y-1.5">
                <span className="block text-xs font-semibold text-gray-500">Property type</span>
                <select
                  value={roomTypeFilter}
                  onChange={(event) => setRoomTypeFilter(event.target.value)}
                  className="w-full border border-gray-200 rounded-xl bg-white px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All property types</option>
                  {CATEGORIES.filter((category) => category.id !== "all").map((category) => (
                    <option key={category.id} value={category.id}>{category.label}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5">
                <span className="block text-xs font-semibold text-gray-500">Maximum monthly rent</span>
                <select
                  value={maxBudget}
                  onChange={(event) => setMaxBudget(Number(event.target.value))}
                  className="w-full border border-gray-200 rounded-xl bg-white px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={0}>Any budget</option>
                  <option value={5000}>Up to ₱5,000</option>
                  <option value={10000}>Up to ₱10,000</option>
                  <option value={15000}>Up to ₱15,000</option>
                  <option value={20000}>Up to ₱20,000</option>
                  <option value={30000}>Up to ₱30,000</option>
                </select>
              </label>
              <button
                onClick={resetFilters}
                className="h-[42px] px-4 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:text-blue-600 hover:border-blue-300 transition-colors"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="max-w-[1760px] mx-auto px-3 sm:px-6 md:px-10 py-3 flex items-center justify-between gap-3 border-b border-gray-100">
        <p className="text-sm text-gray-500">
          <span className="font-semibold text-gray-900">{filtered.length} spaces</span> match your filters
        </p>
        <div className="flex items-center bg-gray-100 rounded-xl p-1 shrink-0">
          <button
            onClick={() => setViewMode("list")}
            className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${viewMode === "list" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
          >
            List
          </button>
          <button
            onClick={() => setViewMode("map")}
            className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${viewMode === "map" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
          >
            Map
          </button>
        </div>
      </div>

      {/* Search results */}
      {viewMode === "list" ? (
        <main className="max-w-[1760px] mx-auto px-3 sm:px-6 md:px-10 py-5 sm:py-8">
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 sm:gap-x-6 gap-y-7 sm:gap-y-10">
            {filtered.map((listing) => (
              <div key={listing.id}>
                <ListingCard listing={listing} />
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                <span className="text-3xl">🔍</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No listings found</h3>
              <p className="text-gray-500">Try adjusting your filters or browse all categories.</p>
            </div>
          )}
        </main>
      ) : (
        <main className="w-full h-[calc(100dvh-13.5rem)] min-h-[32rem] overflow-hidden">
          <MapView embedded listingIds={filtered.map((listing) => listing.id)} />
        </main>
      )}

      <BottomNav />

      {viewMode === "list" && (
      <footer className="border-t border-gray-200 py-5 px-6 md:px-10 bg-gray-50 mt-8 pb-20">
        <div className="max-w-[1760px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-600">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-semibold text-blue-600">BoardMate</span>
            <span>© 2026 BoardMate, Inc.</span>
            <a href="#" className="hover:text-blue-600 hover:underline transition-colors">Privacy</a>
            <a href="#" className="hover:text-blue-600 hover:underline transition-colors">Terms</a>
            <a href="#" className="hover:text-blue-600 hover:underline transition-colors">Safety</a>
            <a href="#" className="hover:text-blue-600 hover:underline transition-colors">Support</a>
          </div>
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-1.5 font-medium text-gray-700 hover:text-blue-600 transition-colors">
              🌐 English (PH)
            </button>
            <button className="flex items-center gap-1 font-medium text-gray-700 hover:text-blue-600 transition-colors">
              ₱ PHP
            </button>
          </div>
        </div>
      </footer>
      )}
    </div>
  );
}
