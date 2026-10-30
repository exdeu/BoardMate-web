import { useState } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";

const SAVED_LISTINGS = [
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1633505765486-e404bbbec654?w=400&h=260&fit=crop&auto=format",
    title: "Modern Studio Unit near BGC",
    location: "Taguig, Metro Manila",
    price: 18500,
    rating: 4.97,
    category: "Studio Unit",
  },
  {
    id: 5,
    image: "https://images.unsplash.com/photo-1702014862053-946a122b920d?w=400&h=260&fit=crop&auto=format",
    title: "Spacious 2BR Condo in Ortigas",
    location: "Pasig, Metro Manila",
    price: 32000,
    rating: 4.94,
    category: "Condominium",
  },
  {
    id: 9,
    image: "https://images.unsplash.com/photo-1702014857653-dcea938d51f0?w=400&h=260&fit=crop&auto=format",
    title: "Pet-Friendly Studio near Eastwood",
    location: "Libis, Quezon City",
    price: 15500,
    rating: 4.9,
    category: "Studio Unit",
  },
];

const BOOKINGS = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=400&h=260&fit=crop&auto=format",
    title: "Bright 1BR Apartment, City View",
    location: "Quezon City, Metro Manila",
    price: 14000,
    status: "active",
    from: "Nov 1, 2026",
    to: "Jan 31, 2027",
    host: "Diana",
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=400&h=260&fit=crop&auto=format",
    title: "Private Room in Quiet Boarding House",
    location: "Makati City, Metro Manila",
    price: 8500,
    status: "completed",
    from: "Jun 1, 2026",
    to: "Oct 31, 2026",
    host: "Rosa",
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1785232244548-5cfe6fb60418?w=400&h=260&fit=crop&auto=format",
    title: "Cozy Studio with Blue Accent Decor",
    location: "Mandaluyong, Metro Manila",
    price: 12000,
    status: "cancelled",
    from: "Mar 1, 2026",
    to: "May 31, 2026",
    host: "Kevin",
  },
];

const REVIEWS = [
  {
    id: 1,
    listing: "Private Room in Quiet Boarding House",
    host: "Rosa",
    hostInitial: "R",
    date: "October 2026",
    rating: 5,
    text: "Maria was a wonderful tenant — respectful of house rules, kept the room spotless, and always paid on time. Would gladly host again!",
  },
  {
    id: 2,
    listing: "Cozy Studio with Blue Accent Decor",
    host: "Kevin",
    hostInitial: "K",
    date: "May 2026",
    rating: 4,
    text: "Great renter, very communicative. Left the studio in excellent condition. Minor issue with check-out timing but resolved smoothly.",
  },
];

const TABS = ["Overview", "Bookings", "Saved", "Reviews", "Settings"];

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} viewBox="0 0 32 32" className={`w-3.5 h-3.5 ${s <= rating ? "fill-blue-500" : "fill-gray-200"}`} aria-hidden="true">
          <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0z" />
        </svg>
      ))}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: "bg-green-50 text-green-700 border-green-200",
    completed: "bg-gray-100 text-gray-600 border-gray-200",
    cancelled: "bg-red-50 text-red-600 border-red-200",
  };
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${map[status]}`}>
      {status}
    </span>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Overview");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("Maria Santos");
  const [email, setEmail] = useState("maria.santos@gmail.com");
  const [phone, setPhone] = useState("+63 917 823 4501");
  const [bio, setBio] = useState("Looking for a clean, safe, and affordable space near my workplace in Makati. I'm a working professional, non-smoker, and pet owner (small dog).");
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifSMS, setNotifSMS] = useState(false);
  const [notifApp, setNotifApp] = useState(true);
  const [reviewBooking, setReviewBooking] = useState<(typeof BOOKINGS)[number] | null>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewedBookingIds, setReviewedBookingIds] = useState<number[]>([]);

  function openReview(booking: (typeof BOOKINGS)[number]) {
    setReviewBooking(booking);
    setReviewRating(0);
    setReviewText("");
    setReviewSubmitted(false);
  }

  function submitReview(event: React.FormEvent) {
    event.preventDefault();
    if (!reviewBooking || reviewRating === 0) return;
    setReviewedBookingIds((current) => [...current, reviewBooking.id]);
    setReviewSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <button onClick={() => navigate("/")} className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
              <svg viewBox="0 0 32 32" className="w-4 h-4 fill-white" aria-hidden="true">
                <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
              </svg>
            </div>
            <span className="font-bold text-lg text-blue-600 tracking-tight">BoardMate</span>
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-3 sm:px-5 py-4 sm:py-8 space-y-4 sm:space-y-6">

        {/* Profile hero card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Banner */}
          <div className="h-28 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 relative">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          </div>

          <div className="px-4 sm:px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-12 mb-4">
              {/* Avatar */}
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden ring-4 ring-white shadow-lg shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1699899657680-421c2c2d5064?w=200&h=200&fit=crop&auto=format"
                  alt="Maria Santos"
                  className="w-full h-full object-cover"
                />
                <button className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
                    <path d="M12 15.2A3.2 3.2 0 1 0 12 8.8a3.2 3.2 0 0 0 0 6.4zM9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
                  </svg>
                </button>
              </div>

              <div className="flex gap-2 pb-1">
                <button
                  onClick={() => setEditing(!editing)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${editing ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50"}`}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                  </svg>
                  {editing ? "Save changes" : "Edit profile"}
                </button>
                <button onClick={() => navigate("/login")} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border border-gray-300 text-gray-700 hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-colors">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
                  </svg>
                  Sign out
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-900">{name}</h1>
                <span className="flex items-center gap-1 text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full font-semibold">
                  <svg viewBox="0 0 20 20" className="w-3 h-3 fill-blue-600" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 0 1 0 1.414l-8 8a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 12.586l7.293-7.293a1 1 0 0 1 1.414 0z" clipRule="evenodd" />
                  </svg>
                  Verified Renter
                </span>
              </div>
              <p className="text-sm text-gray-500">Member since March 2025 · Metro Manila</p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-gray-100">
              {[
                { label: "Bookings", value: "3" },
                { label: "Reviews", value: "2" },
                { label: "Saved", value: "3" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-1.5" style={{ scrollbarWidth: "none" }}>
          {TABS.map((tab) => (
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

        {/* Tab content */}

        {/* OVERVIEW */}
        {activeTab === "Overview" && (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Personal info */}
            <div className="md:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
              <h2 className="font-semibold text-gray-900">Personal Information</h2>

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { label: "Full Name", value: name, set: setName, type: "text" },
                  { label: "Email Address", value: email, set: setEmail, type: "email" },
                  { label: "Phone Number", value: phone, set: setPhone, type: "tel" },
                ].map((field) => (
                  <div key={field.label}>
                    <label className="block text-xs font-medium text-gray-400 mb-1">{field.label}</label>
                    {editing ? (
                      <input
                        type={field.type}
                        value={field.value}
                        onChange={(e) => field.set(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900">{field.value}</p>
                    )}
                  </div>
                ))}

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-400 mb-1">About me</label>
                  {editing ? (
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={3}
                      className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  ) : (
                    <p className="text-sm text-gray-700 leading-relaxed">{bio}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Side cards */}
            <div className="space-y-4">
              {/* Preferences */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
                <h2 className="font-semibold text-gray-900 text-sm">Rental Preferences</h2>
                {[
                  { label: "Budget range", value: "₱8,000 – ₱20,000 / mo" },
                  { label: "Room type", value: "Studio, 1BR Apartment" },
                  { label: "Location", value: "Makati, BGC, Ortigas" },
                  { label: "Move-in", value: "Flexible" },
                ].map((p) => (
                  <div key={p.label} className="flex justify-between items-start gap-2 text-sm">
                    <span className="text-gray-400 shrink-0">{p.label}</span>
                    <span className="text-gray-900 font-medium text-right">{p.value}</span>
                  </div>
                ))}
              </div>

              {/* ID Verification */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
                <h2 className="font-semibold text-gray-900 text-sm">Verifications</h2>
                {[
                  { label: "Email address", done: true },
                  { label: "Phone number", done: true },
                  { label: "Government ID", done: true },
                  { label: "Proof of income", done: false },
                ].map((v) => (
                  <div key={v.label} className="flex items-center gap-2 text-sm">
                    {v.done ? (
                      <svg viewBox="0 0 20 20" className="w-4 h-4 fill-blue-600 shrink-0" aria-hidden="true">
                        <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.707-9.293a1 1 0 0 0-1.414-1.414L9 10.586 7.707 9.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 20 20" className="w-4 h-4 fill-gray-300 shrink-0" aria-hidden="true">
                        <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm0-2a6 6 0 1 1 0-12 6 6 0 0 1 0 12z" clipRule="evenodd" />
                      </svg>
                    )}
                    <span className={v.done ? "text-gray-700" : "text-gray-400"}>{v.label}</span>
                    {!v.done && <span className="ml-auto text-xs text-blue-600 font-medium cursor-pointer hover:underline">Add</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BOOKINGS */}
        {activeTab === "Bookings" && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-900">My Bookings</h2>
            {BOOKINGS.map((b) => (
              <div key={b.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col sm:flex-row">
                <div className="sm:w-40 h-40 sm:h-auto shrink-0 bg-blue-50">
                  <img src={b.image} alt={b.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 p-5 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="font-semibold text-gray-900">{b.title}</p>
                      <p className="text-sm text-gray-500 mt-0.5">{b.location}</p>
                      <p className="text-xs text-gray-400 mt-1">Hosted by {b.host}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current text-gray-400" strokeWidth="2" aria-hidden="true">
                          <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        {b.from} — {b.to}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-bold text-gray-900">₱{b.price.toLocaleString()}<span className="text-gray-400 font-normal text-xs">/mo</span></p>
                      {b.status === "active" && (
                        <button onClick={() => navigate(`/booking/${b.id}`)} className="text-xs font-semibold px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
                          View booking
                        </button>
                      )}
                      {b.status === "completed" && (
                        <>
                          <button onClick={() => navigate(`/booking/${b.id}`)} className="text-xs font-semibold px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
                            View booking
                          </button>
                          <button
                            onClick={() => openReview(b)}
                            disabled={reviewedBookingIds.includes(b.id)}
                            className="text-xs font-semibold px-4 py-2 border border-blue-600 text-blue-600 rounded-xl hover:bg-blue-50 disabled:border-gray-200 disabled:text-gray-400 disabled:bg-gray-50 transition-colors"
                          >
                            {reviewedBookingIds.includes(b.id) ? "Review submitted" : "Leave review"}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SAVED */}
        {activeTab === "Saved" && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-900">Saved Listings</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SAVED_LISTINGS.map((l) => (
                <div key={l.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group cursor-pointer hover:shadow-md transition-shadow">
                  <div className="relative h-44 bg-blue-50 overflow-hidden">
                    <img src={l.image} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <button className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow hover:scale-110 transition-transform">
                      <svg viewBox="0 0 32 32" className="w-4 h-4 fill-blue-600" aria-hidden="true">
                        <path d="M16 28c7-4.73 14-10 14-17a6 6 0 0 0-12 0 6 6 0 0 0-12 0c0 7 7 12.24 10 17z" />
                      </svg>
                    </button>
                    <span className="absolute bottom-3 left-3 text-xs bg-white text-blue-700 font-semibold px-2.5 py-1 rounded-full border border-blue-100">
                      {l.category}
                    </span>
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-gray-900 text-sm line-clamp-1">{l.title}</p>
                      <span className="text-sm text-gray-700 shrink-0 flex items-center gap-0.5">
                        <svg viewBox="0 0 32 32" className="w-3 h-3 fill-current" aria-hidden="true">
                          <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0z" />
                        </svg>
                        {l.rating}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{l.location}</p>
                    <p className="text-sm font-bold text-gray-900 pt-1">
                      ₱{l.price.toLocaleString()}<span className="text-gray-400 font-normal text-xs">/mo</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* REVIEWS */}
        {activeTab === "Reviews" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Reviews from Hosts</h2>
              <div className="flex items-center gap-1.5 text-sm text-gray-600">
                <StarRow rating={5} />
                <span className="font-semibold text-gray-900 ml-1">4.5</span>
                <span className="text-gray-400">avg from {REVIEWS.length} reviews</span>
              </div>
            </div>
            {REVIEWS.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-3">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {r.hostInitial}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{r.host}</p>
                      <p className="text-xs text-gray-400">{r.date}</p>
                    </div>
                  </div>
                  <StarRow rating={r.rating} />
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{r.text}</p>
                <p className="text-xs text-gray-400 pt-1 border-t border-gray-100">
                  For: <span className="text-blue-600 font-medium">{r.listing}</span>
                </p>
              </div>
            ))}
          </div>
        )}

        {/* SETTINGS */}
        {activeTab === "Settings" && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Notifications */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
              <h2 className="font-semibold text-gray-900">Notifications</h2>
              {[
                { label: "Email notifications", sub: "Booking updates, new listings", val: notifEmail, set: setNotifEmail },
                { label: "SMS alerts", sub: "Urgent messages from hosts", val: notifSMS, set: setNotifSMS },
                { label: "In-app notifications", sub: "Messages, reminders", val: notifApp, set: setNotifApp },
              ].map((n) => (
                <div key={n.label} className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{n.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{n.sub}</p>
                  </div>
                  <button
                    onClick={() => n.set(!n.val)}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${n.val ? "bg-blue-600" : "bg-gray-300"}`}
                    aria-pressed={n.val}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${n.val ? "translate-x-6" : "translate-x-1"}`} />
                  </button>
                </div>
              ))}
            </div>

            {/* Account */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-3">
              <h2 className="font-semibold text-gray-900">Account</h2>
              {[
                { label: "Change password", icon: "🔒" },
                { label: "Connected accounts", icon: "🔗" },
                { label: "Privacy settings", icon: "🛡️" },
                { label: "Download my data", icon: "📥" },
              ].map((item) => (
                <button key={item.label} className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm text-gray-700 border border-gray-100">
                  <span className="flex items-center gap-2">
                    <span>{item.icon}</span>
                    {item.label}
                  </span>
                  <svg viewBox="0 0 20 20" className="w-4 h-4 fill-gray-400" aria-hidden="true">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 0 1 0-1.414L10.586 10 7.293 6.707a1 1 0 0 1 1.414-1.414l4 4a1 1 0 0 1 0 1.414l-4 4a1 1 0 0 1-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
              ))}

              <div className="pt-3 border-t border-gray-100">
                <button className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-red-50 transition-colors text-sm text-red-500 border border-red-100">
                  <span className="flex items-center gap-2">
                    <span>🗑️</span>
                    Delete account
                  </span>
                  <svg viewBox="0 0 20 20" className="w-4 h-4 fill-red-400" aria-hidden="true">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 0 1 0-1.414L10.586 10 7.293 6.707a1 1 0 0 1 1.414-1.414l4 4a1 1 0 0 1 0 1.414l-4 4a1 1 0 0 1-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
      {reviewBooking && (
        <div
          className="fixed inset-0 z-[3000] bg-gray-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-dialog-title"
          onClick={() => setReviewBooking(null)}
        >
          <div
            className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-gray-100"
            onClick={(event) => event.stopPropagation()}
          >
            {reviewSubmitted ? (
              <div className="p-7 text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-7 h-7 fill-none stroke-current" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                </div>
                <h2 id="review-dialog-title" className="text-xl font-bold text-gray-900 mt-4">Review submitted</h2>
                <p className="text-sm text-gray-500 leading-relaxed mt-2">
                  Thanks for sharing your experience. Your review will help future renters make informed decisions.
                </p>
                <button
                  onClick={() => setReviewBooking(null)}
                  className="w-full mt-6 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={submitReview}>
                <div className="p-5 sm:p-6 border-b border-gray-100 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Completed stay</p>
                    <h2 id="review-dialog-title" className="text-xl font-bold text-gray-900 mt-1">Leave a review</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReviewBooking(null)}
                    className="w-9 h-9 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center hover:bg-gray-200 hover:text-gray-800 transition-colors"
                    aria-label="Close review dialog"
                  >
                    <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 0 1 1.414 0L10 8.586l4.293-4.293a1 1 0 1 1 1.414 1.414L11.414 10l4.293 4.293a1 1 0 0 1-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 0 1-1.414-1.414L8.586 10 4.293 5.707a1 1 0 0 1 0-1.414Z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                  <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
                    <img src={reviewBooking.image} alt="" className="w-16 h-14 rounded-xl object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">{reviewBooking.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Hosted by {reviewBooking.host}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{reviewBooking.from} — {reviewBooking.to}</p>
                    </div>
                  </div>

                  <fieldset className="text-center">
                    <legend className="text-sm font-semibold text-gray-900 w-full">How was your stay?</legend>
                    <div className="flex items-center justify-center gap-2 mt-3">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 hover:scale-110 transition-transform"
                          aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                        >
                          <svg viewBox="0 0 32 32" className={`w-9 h-9 transition-colors ${star <= reviewRating ? "fill-blue-500" : "fill-gray-200 hover:fill-blue-200"}`} aria-hidden="true">
                            <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0Z" />
                          </svg>
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      {reviewRating === 0 ? "Select a rating to continue" : `${reviewRating} out of 5 stars`}
                    </p>
                  </fieldset>

                  <label className="block">
                    <span className="block text-sm font-semibold text-gray-900 mb-2">Share your experience</span>
                    <textarea
                      value={reviewText}
                      onChange={(event) => setReviewText(event.target.value)}
                      rows={4}
                      placeholder="What did you like about the property, location, and host?"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={reviewRating === 0}
                    className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    Submit review
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      <BottomNav />
    </div>
  );
}
