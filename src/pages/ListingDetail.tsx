import { useState } from "react";
import { useNavigate } from "react-router";

const PHOTOS = [
  "https://images.unsplash.com/photo-1633505765486-e404bbbec654?w=1200&h=700&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1702014862053-946a122b920d?w=800&h=500&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1702014857653-dcea938d51f0?w=800&h=500&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1652882860902-7c6b0f88ef23?w=800&h=500&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1702014859878-5d4743176d28?w=800&h=500&fit=crop&auto=format",
];

const AMENITIES = [
  { icon: "📶", label: "High-speed Wi-Fi" },
  { icon: "❄️", label: "Air conditioning" },
  { icon: "🛁", label: "Private bathroom" },
  { icon: "🍳", label: "Shared kitchen" },
  { icon: "🧺", label: "Laundry area" },
  { icon: "🔒", label: "24/7 security" },
  { icon: "🅿️", label: "Motorcycle parking" },
  { icon: "📺", label: "Smart TV" },
  { icon: "💡", label: "Electricity included" },
  { icon: "💧", label: "Water included" },
  { icon: "🪑", label: "Study desk & chair" },
  { icon: "🛏️", label: "Double bed" },
];

const RULES = [
  "No smoking inside the unit",
  "No pets allowed",
  "Curfew at 11:00 PM on weekdays",
  "No overnight guests without approval",
  "Quiet hours: 10 PM – 7 AM",
  "Minimum lease: 3 months",
];

const REVIEWS = [
  {
    name: "Carlo M.",
    avatar: "CM",
    color: "bg-blue-600",
    date: "August 2026",
    rating: 5,
    text: "Absolutely love this place. The room is exactly as shown in the photos — clean, well-lit, and the building security is top-notch. Marco is a very responsive landlord. Would definitely recommend to professionals working in BGC.",
  },
  {
    name: "Aisha R.",
    avatar: "AR",
    color: "bg-violet-500",
    date: "July 2026",
    rating: 5,
    text: "Great value for the location. The Wi-Fi is fast enough for remote work and the unit is fully furnished. Check-in was smooth and the building amenities are well-maintained.",
  },
  {
    name: "Jerome T.",
    avatar: "JT",
    color: "bg-emerald-500",
    date: "June 2026",
    rating: 4,
    text: "Nice unit, very clean. AC works perfectly and the bed is comfortable. Only minor thing is that the shared kitchen gets a bit busy in the morning, but overall a great stay.",
  },
  {
    name: "Patricia L.",
    avatar: "PL",
    color: "bg-rose-500",
    date: "May 2026",
    rating: 5,
    text: "Perfect location for BGC workers. 5-minute walk to the nearest jeepney stop and 10 minutes to the main strip. The unit is small but very efficiently laid out.",
  },
];

const NEARBY = [
  { label: "S&R BGC", type: "Grocery", distance: "0.3 km" },
  { label: "BGC Bus Stop", type: "Transit", distance: "0.4 km" },
  { label: "St. Luke's BGC", type: "Hospital", distance: "0.6 km" },
  { label: "Bonifacio High Street", type: "Lifestyle", distance: "0.8 km" },
  { label: "McKinley Hill", type: "Business", distance: "1.1 km" },
];

function StarIcon({ filled = true }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={`w-3.5 h-3.5 ${filled ? "fill-blue-500" : "fill-gray-200"}`} aria-hidden="true">
      <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0z" />
    </svg>
  );
}

export default function ListingDetail() {
  const navigate = useNavigate();
  const [activePhoto, setActivePhoto] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [moveIn, setMoveIn] = useState("");
  const [months, setMonths] = useState(3);
  const [message, setMessage] = useState("");
  const [confirmation, setConfirmation] = useState<"booking" | "message" | null>(null);

  const pricePerMonth = 18500;
  const deposit = pricePerMonth * 2;
  const advanceRent = pricePerMonth;
  const total = deposit + advanceRent;
  const visibleAmenities = showAllAmenities ? AMENITIES : AMENITIES.slice(0, 6);

  function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setMessage("");
    setConfirmation("message");
  }

  function handleRequestBooking() {
    setConfirmation("booking");
  }

  return (
    <div className="min-h-screen bg-white pb-24 lg:pb-0">

      {/* ── Sticky top bar ── */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between gap-4">
          <button onClick={() => navigate("/listings")} className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414z" clipRule="evenodd" />
            </svg>
            Back to listings
          </button>

          <button onClick={() => navigate("/")} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <svg viewBox="0 0 32 32" className="w-4 h-4 fill-white" aria-hidden="true">
                <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
              </svg>
            </div>
            <span className="font-bold text-blue-600 hidden sm:block">BoardMate</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setFavorited(!favorited)}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 border border-gray-200 px-3 py-1.5 rounded-full hover:border-blue-300 transition-colors"
            >
              <svg viewBox="0 0 32 32" className={`w-4 h-4 ${favorited ? "fill-blue-600 stroke-blue-600" : "fill-transparent stroke-current"}`} strokeWidth="2.5">
                <path d="M16 28c7-4.73 14-10 14-17a6 6 0 0 0-12 0 6 6 0 0 0-12 0c0 7 7 12.24 10 17z" />
              </svg>
              <span className="hidden sm:inline">{favorited ? "Saved" : "Save"}</span>
            </button>
            <button className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-blue-600 border border-gray-200 px-3 py-1.5 rounded-full hover:border-blue-300 transition-colors">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-3 sm:px-5 py-4 sm:py-6">

        {/* ── Photo gallery ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 grid-rows-2 gap-2 rounded-2xl overflow-hidden h-64 md:h-[480px] mb-6 md:mb-8 cursor-pointer" onClick={() => setGalleryOpen(true)}>
          <div className="col-span-2 row-span-2 relative">
            <img src={PHOTOS[0]} alt="Main photo" className="w-full h-full object-cover hover:brightness-95 transition-all" />
          </div>
          {PHOTOS.slice(1, 5).map((src, i) => (
            <div key={i} className="hidden md:block relative overflow-hidden">
              <img src={src} alt={`Room photo ${i + 2}`} className="w-full h-full object-cover hover:brightness-95 transition-all" />
              {i === 3 && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">+{PHOTOS.length - 4} photos</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ── Main layout: detail + booking card ── */}
        <div className="flex flex-col lg:flex-row gap-10">

          {/* LEFT — details */}
          <div className="flex-1 min-w-0 space-y-8">

            {/* Title block */}
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full">Studio Unit</span>
                <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                  <svg viewBox="0 0 20 20" className="w-3 h-3 fill-emerald-600" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 0 1 0 1.414l-8 8a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 12.586l7.293-7.293a1 1 0 0 1 1.414 0z" clipRule="evenodd" />
                  </svg>
                  Verified listing
                </span>
                <span className="text-xs text-gray-400 ml-auto">Listed 3 days ago</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                Modern Studio Unit near BGC
              </h1>
              <div className="flex items-center gap-3 mt-2 text-sm text-gray-500 flex-wrap">
                <span className="flex items-center gap-1">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                  </svg>
                  Bonifacio Global City, Taguig, Metro Manila
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  {[1,2,3,4,5].map((s) => <StarIcon key={s} />)}
                  <span className="font-semibold text-gray-800 ml-1">4.97</span>
                  <span className="text-gray-400">(52 reviews)</span>
                </span>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-3 gap-3 py-5 border-y border-gray-100">
              {[
                { icon: "📐", label: "Unit size", value: "28 sqm" },
                { icon: "🛏️", label: "Bedrooms", value: "Studio (1 room)" },
                { icon: "👥", label: "Max occupants", value: "1–2 persons" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <span className="text-2xl block mb-1">{s.icon}</span>
                  <p className="text-xs text-gray-400">{s.label}</p>
                  <p className="text-sm font-semibold text-gray-900 mt-0.5">{s.value}</p>
                </div>
              ))}
            </div>

            {/* Host info */}
            <div className="flex items-center gap-4 py-5 border-b border-gray-100">
              <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-white text-lg font-bold shrink-0">
                MR
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900">Hosted by Marco Reyes</p>
                <p className="text-sm text-gray-500">Landlord · Member since January 2024</p>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                  <span className="flex items-center gap-1 text-emerald-600 font-medium">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                    Usually responds within 1 hour
                  </span>
                  <span>· 14 listings</span>
                </div>
              </div>
              <button
                onClick={() => navigate("/profile")}
                className="shrink-0 border border-blue-600 text-blue-600 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors"
              >
                View profile
              </button>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <h2 className="font-bold text-gray-900 text-lg">About this space</h2>
              <p className="text-gray-600 leading-relaxed text-sm">
                A bright, fully-furnished studio unit on the 8th floor of a modern condominium building in the heart of BGC.
                The unit features floor-to-ceiling windows with a city view, a queen-size bed, a study desk, and a built-in wardrobe.
              </p>
              <p className="text-gray-600 leading-relaxed text-sm">
                The kitchen is shared with only 2 other tenants on the same floor and is fully equipped with a refrigerator,
                microwave, and induction cooker. Monthly dues, water, and building Wi-Fi are all included in the rent.
              </p>
              <p className="text-gray-600 leading-relaxed text-sm">
                Ideal for working professionals and young couples. The building has 24/7 security, CCTV on all floors,
                a swimming pool, and a fitness gym on the 3rd floor — all free for tenants.
              </p>
            </div>

            {/* Amenities */}
            <div className="space-y-4">
              <h2 className="font-bold text-gray-900 text-lg">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {visibleAmenities.map((a) => (
                  <div key={a.label} className="flex items-center gap-2.5 text-sm text-gray-700">
                    <span className="text-xl w-7 shrink-0">{a.icon}</span>
                    {a.label}
                  </div>
                ))}
              </div>
              <button
                onClick={() => setShowAllAmenities(!showAllAmenities)}
                className="text-sm font-semibold text-blue-600 underline underline-offset-2 hover:text-blue-700 transition-colors"
              >
                {showAllAmenities ? "Show less" : `Show all ${AMENITIES.length} amenities`}
              </button>
            </div>

            {/* House rules */}
            <div className="space-y-4">
              <h2 className="font-bold text-gray-900 text-lg">House rules</h2>
              <div className="space-y-2.5">
                {RULES.map((rule, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm text-gray-600">
                    <svg viewBox="0 0 20 20" className="w-4 h-4 fill-gray-400 shrink-0 mt-0.5" aria-hidden="true">
                      <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm1-11a1 1 0 1 0-2 0v3a1 1 0 0 0 .293.707l2 2a1 1 0 0 0 1.414-1.414L11 9.586V7z" clipRule="evenodd" />
                    </svg>
                    {rule}
                  </div>
                ))}
              </div>
            </div>

            {/* Nearby */}
            <div className="space-y-4">
              <h2 className="font-bold text-gray-900 text-lg">What's nearby</h2>
              <div className="bg-blue-50 rounded-2xl overflow-hidden">
                {/* Fake map placeholder */}
                <div className="relative h-44 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                  <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(#93C5FD 1px, transparent 1px), linear-gradient(90deg, #93C5FD 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
                  <div className="relative z-10 flex flex-col items-center gap-2">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
                      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-white" strokeWidth="2.5" aria-hidden="true">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                      </svg>
                    </div>
                    <button onClick={() => navigate("/listings?view=map")} className="bg-white text-blue-600 text-xs font-semibold px-4 py-2 rounded-full shadow hover:shadow-md transition-shadow">
                      View on map
                    </button>
                  </div>
                </div>
                <div className="divide-y divide-blue-100">
                  {NEARBY.map((place) => (
                    <div key={place.label} className="flex items-center justify-between px-4 py-3 text-sm">
                      <div>
                        <span className="font-medium text-gray-900">{place.label}</span>
                        <span className="text-gray-400 ml-2 text-xs">{place.type}</span>
                      </div>
                      <span className="text-gray-500">{place.distance}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="space-y-5 pb-10">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h2 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                  <span className="flex gap-0.5">{[1,2,3,4,5].map((s) => <StarIcon key={s} />)}</span>
                  4.97 · <span className="text-gray-500 font-normal">52 reviews</span>
                </h2>
              </div>

              {/* Rating breakdown */}
              <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                {[
                  { label: "Cleanliness", score: 4.9 },
                  { label: "Communication", score: 5.0 },
                  { label: "Value", score: 4.8 },
                  { label: "Location", score: 5.0 },
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between gap-3">
                    <span className="text-sm text-gray-600">{r.label}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(r.score / 5) * 100}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-gray-700 w-7 text-right">{r.score}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                {REVIEWS.map((r, i) => (
                  <div key={i} className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full ${r.color} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                        {r.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{r.name}</p>
                        <p className="text-xs text-gray-400">{r.date}</p>
                      </div>
                      <div className="ml-auto flex gap-0.5">{[1,2,3,4,5].map((s) => <StarIcon key={s} filled={s <= r.rating} />)}</div>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{r.text}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT — booking card (sticky on desktop) */}
          <div className="lg:w-[360px] shrink-0">
            <div className="sticky top-20 space-y-4">

              {/* Price card */}
              <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-6 space-y-5">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-3xl font-bold text-gray-900">₱18,500</span>
                    <span className="text-gray-400 text-sm"> / month</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <StarIcon /> <span className="font-semibold">4.97</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Move-in date</label>
                    <input
                      type="date"
                      value={moveIn}
                      onChange={(e) => setMoveIn(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                      Lease duration — {months} month{months > 1 ? "s" : ""}
                    </label>
                    <input
                      type="range"
                      min={1} max={12}
                      value={months}
                      onChange={(e) => setMonths(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>1 mo</span><span>6 mo</span><span>12 mo</span>
                    </div>
                  </div>
                </div>

                {/* Price breakdown */}
                <div className="space-y-2 border-t border-gray-100 pt-4 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>₱18,500 × {months} month{months > 1 ? "s" : ""}</span>
                    <span>₱{(pricePerMonth * months).toLocaleString()}</span>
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

                <button
                  onClick={handleRequestBooking}
                  className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] transition-all text-white font-bold py-3.5 rounded-xl shadow-md text-sm"
                >
                  Request to book
                </button>
                <p className="text-center text-xs text-gray-400">You won't be charged yet. Landlord will confirm availability.</p>
              </div>

              {/* Message host */}
              <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 space-y-3">
                <h3 className="font-semibold text-gray-900 text-sm">Message Marco</h3>
                <form onSubmit={handleSendMessage} className="space-y-3">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Hi Marco! I'm interested in the unit. Is it still available for December?"
                    rows={3}
                    className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                  <button type="submit" className="w-full border-2 border-blue-600 text-blue-600 font-semibold py-2.5 rounded-xl hover:bg-blue-50 transition-colors text-sm">
                    Send message
                  </button>
                </form>
              </div>

              {/* Safety note */}
              <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800">
                <svg viewBox="0 0 20 20" className="w-4 h-4 fill-amber-500 shrink-0 mt-0.5" aria-hidden="true">
                  <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-1 9a1 1 0 1 0 0-2v-3a1 1 0 0 0-1-1H9a1 1 0 1 0 0 2v3a1 1 0 0 0 1 1h1z" clipRule="evenodd" />
                </svg>
                <p>Always communicate and transact through BoardMate to stay protected under our Renter Guarantee.</p>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* ── Full-screen gallery modal ── */}
      {galleryOpen && (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col">
          <div className="flex items-center justify-between px-5 py-4">
            <button onClick={() => setGalleryOpen(false)} className="text-white flex items-center gap-2 text-sm font-medium hover:text-gray-300 transition-colors">
              <svg viewBox="0 0 20 20" className="w-5 h-5 fill-current" aria-hidden="true">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 0 1 1.414 0L10 8.586l4.293-4.293a1 1 0 1 1 1.414 1.414L11.414 10l4.293 4.293a1 1 0 0 1-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 0 1-1.414-1.414L8.586 10 4.293 5.707a1 1 0 0 1 0-1.414z" clipRule="evenodd" />
              </svg>
              Close
            </button>
            <span className="text-white text-sm">{activePhoto + 1} / {PHOTOS.length}</span>
          </div>
          <div className="flex-1 flex items-center justify-center px-4 relative">
            <img src={PHOTOS[activePhoto]} alt={`Photo ${activePhoto + 1}`} className="max-h-full max-w-full object-contain rounded-xl" />
            <button
              onClick={() => setActivePhoto((p) => (p - 1 + PHOTOS.length) % PHOTOS.length)}
              className="absolute left-4 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors"
            >
              ‹
            </button>
            <button
              onClick={() => setActivePhoto((p) => (p + 1) % PHOTOS.length)}
              className="absolute right-4 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors"
            >
              ›
            </button>
          </div>
          <div className="flex gap-2 justify-center p-4 overflow-x-auto">
            {PHOTOS.map((src, i) => (
              <button key={i} onClick={() => setActivePhoto(i)} className={`shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${activePhoto === i ? "border-blue-400 scale-105" : "border-transparent opacity-60"}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {confirmation && (
        <div
          className="fixed inset-0 z-[110] bg-gray-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirmation-title"
          onClick={() => setConfirmation(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 text-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-7 h-7 fill-none stroke-emerald-600" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12 4 4L19 6" />
              </svg>
            </div>
            <h2 id="confirmation-title" className="text-xl font-bold text-gray-900 mt-4">
              {confirmation === "booking" ? "Booking request sent" : "Message sent"}
            </h2>
            <p className="text-sm text-gray-500 leading-relaxed mt-2">
              {confirmation === "booking"
                ? "Marco has received your request and will confirm the listing's availability."
                : "Your message was delivered to Marco. You'll be notified when he replies."}
            </p>

            {confirmation === "booking" && (
              <div className="mt-5 rounded-2xl bg-blue-50 border border-blue-100 px-4 py-3 text-left">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-500">Request summary</p>
                <div className="flex items-center justify-between gap-3 mt-2 text-sm">
                  <span className="text-gray-500">Move-in</span>
                  <span className="font-semibold text-gray-900">{moveIn || "To be confirmed"}</span>
                </div>
                <div className="flex items-center justify-between gap-3 mt-1.5 text-sm">
                  <span className="text-gray-500">Lease duration</span>
                  <span className="font-semibold text-gray-900">{months} month{months > 1 ? "s" : ""}</span>
                </div>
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
                onClick={() => navigate("/messages")}
                className="bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors text-sm"
              >
                View messages
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Mobile sticky booking bar ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-5 py-4 flex items-center justify-between gap-4 shadow-xl z-50">
        <div>
          <span className="text-xl font-bold text-gray-900">₱18,500</span>
          <span className="text-gray-400 text-sm"> / mo</span>
          <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
            {[1,2,3,4,5].map((s) => <StarIcon key={s} />)}
            <span className="ml-1">4.97 (52)</span>
          </div>
        </div>
        <button
          onClick={handleRequestBooking}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors"
        >
          Request to book
        </button>
      </div>

    </div>
  );
}
