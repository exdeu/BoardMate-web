import { useState } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";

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
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchFocused, setSearchFocused] = useState(false);
  const [billsToggle, setBillsToggle] = useState(false);

  const filtered = activeCategory === "all"
    ? LISTINGS
    : LISTINGS.filter((l) => l.category === activeCategory);

  return (
    <div className="min-h-full bg-white">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-[1760px] mx-auto px-3 sm:px-6 md:px-10">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-3 sm:gap-4">
            <BoardMateLogo />

            {/* Search bar */}
            <div
              className={`hidden md:flex items-center border rounded-full shadow-sm hover:shadow-md transition-shadow cursor-pointer ${searchFocused ? "shadow-md ring-2 ring-blue-200" : "border-gray-200"}`}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            >
              <button className="px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100 rounded-full transition-colors whitespace-nowrap">
                Any Location
              </button>
              <span className="w-px h-5 bg-gray-300" />
              <button className="px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100 rounded-full transition-colors whitespace-nowrap">
                Room Type
              </button>
              <span className="w-px h-5 bg-gray-300" />
              <div className="flex items-center gap-3 pl-4 pr-2">
                <span className="text-sm text-gray-400">Budget range</span>
                <button className="bg-blue-600 rounded-full p-2 hover:bg-blue-700 transition-colors">
                  <svg viewBox="0 0 32 32" className="w-4 h-4 fill-white" aria-hidden="true">
                    <path d="M13 24a11 11 0 1 0 0-22 11 11 0 0 0 0 22zm16.071 3.515l-5.656-5.656a13 13 0 1 1 1.414-1.414l5.656 5.656a1 1 0 0 1-1.414 1.414z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Nav actions */}
            <div className="flex items-center gap-1 shrink-0">
              <button className="hidden md:flex items-center px-4 py-2 text-sm font-medium text-gray-700 hover:bg-blue-50 rounded-full transition-colors whitespace-nowrap">
                List your space
              </button>
              <button
                          onClick={() => navigate("/profile")}
                className="border border-gray-300 rounded-full flex items-center gap-2 px-3 py-2 hover:shadow-md transition-shadow"
              >
                <svg viewBox="0 0 32 32" className="w-4 h-4 fill-gray-500" aria-hidden="true">
                  <path d="M2 7h28v2H2zm0 8h28v2H2zm0 8h28v2H2z" />
                </svg>
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center">
                  <svg viewBox="0 0 32 32" className="w-4 h-4 fill-white" aria-hidden="true">
                    <path d="M16 .995C7.716.995 1 7.71 1 16c0 8.284 6.716 14.999 15 15 8.285 0 15-6.715 15-15C31 7.71 24.285.995 16 .995zm0 5.005a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 22c-3.624 0-6.837-1.575-9.07-4.082A12.963 12.963 0 0 1 3 17c0-.195.01-.388.017-.58C5.232 16.607 7.74 17 10 17s4.768-.393 6.983-.58c2.214.187 4.721.58 6.983.58s4.768-.393 6.983-.58C31.99 16.612 32 16.805 32 17a12.963 12.963 0 0 1-3.93 5.918A12.964 12.964 0 0 1 16 23z" />
                  </svg>
                </div>
              </button>
            </div>
          </div>

          {/* Category pills */}
          <div className="flex items-center gap-6 overflow-x-auto pb-3 pt-1" style={{ scrollbarWidth: "none" }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex flex-col items-center gap-1.5 pb-2 border-b-2 transition-all shrink-0 ${
                  activeCategory === cat.id
                    ? "border-blue-600 opacity-100"
                    : "border-transparent opacity-55 hover:opacity-90 hover:border-blue-200"
                }`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <span className={`text-xs font-medium whitespace-nowrap ${activeCategory === cat.id ? "text-blue-700" : "text-gray-600"}`}>
                  {cat.label}
                </span>
              </button>
            ))}

            <div className="shrink-0 ml-auto flex items-center gap-3">
              <button className="flex items-center gap-2 border border-gray-300 rounded-xl px-4 py-2.5 hover:border-blue-400 hover:bg-blue-50 transition-colors">
                <svg viewBox="0 0 32 32" className="w-4 h-4 fill-current text-gray-700" aria-hidden="true">
                  <path d="M7 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4A2 2 0 0 1 7 5zm18-2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM7 17a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm18-2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />
                </svg>
                <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Filters</span>
              </button>

              <div className="flex items-center gap-2 border border-gray-300 rounded-xl px-4 py-2.5">
                <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Bills included</span>
                <button
                  onClick={() => setBillsToggle(!billsToggle)}
                  className={`relative w-10 h-6 rounded-full transition-colors ${billsToggle ? "bg-blue-600" : "bg-gray-300"}`}
                  aria-pressed={billsToggle}
                >
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${billsToggle ? "translate-x-5" : "translate-x-1"}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-[1760px] mx-auto px-3 sm:px-6 md:px-10 py-5 sm:py-8">
        <p className="text-sm text-gray-500 mb-6">
          <span className="font-semibold text-gray-900">{filtered.length} spaces</span> available
          {activeCategory !== "all" && (
            <> in <span className="text-blue-600 font-medium">{CATEGORIES.find(c => c.id === activeCategory)?.label}</span></>
          )}
        </p>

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

      <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40">
        <button onClick={() => navigate("/map")} className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3.5 rounded-full shadow-xl hover:bg-blue-700 transition-colors font-medium text-sm">
          <svg viewBox="0 0 32 32" className="w-4 h-4 fill-white" aria-hidden="true">
            <path d="M31.341 4.626A1 1 0 0 0 30.5 4l-9 1.5L12.5 4 1.659 5.374A1 1 0 0 0 1 6.374V28a1 1 0 0 0 1.159.986L12 27.5l9 1.5 10.841-1.374A1 1 0 0 0 33 26.626V5.374a1 1 0 0 0-.659-.748zM3 27V7.22l8 1.014V27.5L3 27zm10 .5V8.234l8 .853V27.5l-8-1zm10 1v-19.5l8-1.013V27L23 28.5z" />
          </svg>
          Show map
        </button>
      </div>

      <BottomNav />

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
    </div>
  );
}
