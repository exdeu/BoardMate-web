import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import BottomNav from "../components/BottomNav";

const BOOKING_DETAILS = {
  "1": {
    id: 1,
    reference: "BM-2026-1184",
    status: "active",
    image: "https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=900&h=600&fit=crop&auto=format",
    title: "Bright 1BR Apartment, City View",
    location: "Diliman, Quezon City, Metro Manila",
    listingId: 3,
    host: "Diana Lim",
    hostInitials: "DL",
    hostSince: "Host since 2023",
    from: "November 1, 2026",
    to: "January 31, 2027",
    duration: "3 months",
    monthly: 14000,
    deposit: 28000,
    advance: 14000,
    nextPayment: "December 1, 2026",
    paymentStatus: "Paid through November",
  },
  "2": {
    id: 2,
    reference: "BM-2026-0961",
    status: "completed",
    image: "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=900&h=600&fit=crop&auto=format",
    title: "Private Room in Quiet Boarding House",
    location: "Bel-Air, Makati City, Metro Manila",
    listingId: 1,
    host: "Rosa Mendoza",
    hostInitials: "RM",
    hostSince: "Host since 2024",
    from: "June 1, 2026",
    to: "October 31, 2026",
    duration: "5 months",
    monthly: 8500,
    deposit: 17000,
    advance: 8500,
    nextPayment: null,
    paymentStatus: "All payments completed",
  },
} as const;

function RatingInput({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: number;
  onChange: (rating: number) => void;
}) {
  return (
    <fieldset>
      <legend className="font-semibold text-gray-900 text-sm">{label}</legend>
      <p className="text-xs text-gray-500 mt-0.5">{description}</p>
      <div className="flex items-center gap-1 mt-3">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="p-1 hover:scale-110 transition-transform"
            aria-label={`Rate ${label} ${star} star${star > 1 ? "s" : ""}`}
          >
            <svg viewBox="0 0 32 32" className={`w-8 h-8 transition-colors ${star <= value ? "fill-blue-500" : "fill-gray-200 hover:fill-blue-200"}`} aria-hidden="true">
              <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293 6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0Z" />
            </svg>
          </button>
        ))}
        <span className="text-xs text-gray-400 ml-2">{value > 0 ? `${value}/5` : "Not rated"}</span>
      </div>
    </fieldset>
  );
}

export default function BookingDetail() {
  const navigate = useNavigate();
  const { id = "1" } = useParams();
  const booking = BOOKING_DETAILS[id as keyof typeof BOOKING_DETAILS] ?? BOOKING_DETAILS["1"];
  const completed = booking.status === "completed";
  const [propertyRating, setPropertyRating] = useState(0);
  const [ownerRating, setOwnerRating] = useState(0);
  const [review, setReview] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function submitRatings(event: React.FormEvent) {
    event.preventDefault();
    if (!completed || propertyRating === 0 || ownerRating === 0) return;
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-5xl mx-auto h-16 px-3 sm:px-5 flex items-center justify-between gap-3">
          <button onClick={() => navigate("/profile")} className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414Z" clipRule="evenodd" />
            </svg>
            <span className="hidden sm:inline">Back to profile</span>
          </button>
          <div className="text-center">
            <p className="font-bold text-gray-900">Booking details</p>
            <p className="text-xs text-gray-400">{booking.reference}</p>
          </div>
          <button onClick={() => navigate("/messages")} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
            Message host
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-5 py-5 sm:py-7 space-y-5">
        <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="grid md:grid-cols-[280px_1fr]">
            <img src={booking.image} alt={booking.title} className="w-full h-56 md:h-full object-cover" />
            <div className="p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className={`text-xs font-bold px-3 py-1 rounded-full capitalize ${completed ? "bg-gray-100 text-gray-600" : "bg-emerald-100 text-emerald-700"}`}>
                  {booking.status}
                </span>
                <span className="text-xs text-gray-400">{booking.reference}</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mt-4">{booking.title}</h1>
              <p className="text-sm text-gray-500 mt-1">{booking.location}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100">
                <div>
                  <p className="text-xs text-gray-400">Stay dates</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">{booking.from}<br />to {booking.to}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Duration</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">{booking.duration}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Monthly rent</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">₱{booking.monthly.toLocaleString()}</p>
                </div>
              </div>
              <button onClick={() => navigate(`/listing/${booking.listingId}`)} className="mt-6 text-sm font-semibold text-blue-600 hover:text-blue-700">
                View property details →
              </button>
            </div>
          </div>
        </section>

        <div className="grid lg:grid-cols-[1fr_340px] gap-5 items-start">
          <div className="space-y-5">
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
              <h2 className="font-bold text-gray-900">Booking information</h2>
              <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4 mt-5">
                {[
                  { label: "Booking reference", value: booking.reference },
                  { label: "Payment status", value: booking.paymentStatus },
                  { label: "Security deposit", value: `₱${booking.deposit.toLocaleString()}` },
                  { label: "Advance rent", value: `₱${booking.advance.toLocaleString()}` },
                  { label: "Next payment", value: booking.nextPayment ?? "No payment due" },
                  { label: "Booked tenant", value: "Maria Santos" },
                ].map((item) => (
                  <div key={item.label} className="border-b border-gray-100 pb-3">
                    <p className="text-xs text-gray-400">{item.label}</p>
                    <p className="text-sm font-semibold text-gray-900 mt-1">{item.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
              <h2 className="font-bold text-gray-900">Stay progress</h2>
              <div className="mt-5 space-y-0">
                {[
                  { label: "Booking confirmed", detail: "Payment and documents verified", done: true },
                  { label: "Move-in", detail: booking.from, done: true },
                  { label: completed ? "Stay completed" : "Current stay", detail: completed ? booking.to : "Your booking is active", done: true },
                  { label: "Review", detail: completed ? "Share your property and owner ratings" : "Available after checkout", done: submitted },
                ].map((step, index) => (
                  <div key={step.label} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${step.done ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"}`}>
                        {step.done ? (
                          <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 0 1 0 1.414l-8 8a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 12.586l7.293-7.293a1 1 0 0 1 1.414 0Z" clipRule="evenodd" /></svg>
                        ) : index + 1}
                      </span>
                      {index < 3 && <span className="w-px h-10 bg-gray-200" />}
                    </div>
                    <div className="pb-5">
                      <p className="text-sm font-semibold text-gray-900">{step.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{step.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-5">
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Property owner</p>
              <div className="flex items-center gap-3 mt-4">
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">{booking.hostInitials}</div>
                <div>
                  <p className="font-semibold text-gray-900">{booking.host}</p>
                  <p className="text-xs text-gray-500">{booking.hostSince}</p>
                </div>
              </div>
              <button onClick={() => navigate("/profile")} className="w-full mt-4 border border-blue-200 text-blue-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-blue-50">
                View owner profile
              </button>
            </section>
          </aside>
        </div>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
          {completed ? (
            submitted ? (
              <div className="py-5 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="2.5" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
                </div>
                <h2 className="font-bold text-gray-900 mt-3">Ratings submitted</h2>
                <p className="text-sm text-gray-500 mt-1">Your property and owner ratings have been recorded.</p>
              </div>
            ) : (
              <form onSubmit={submitRatings}>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">Completed booking</p>
                  <h2 className="text-xl font-bold text-gray-900 mt-1">Rate your stay</h2>
                  <p className="text-sm text-gray-500 mt-1">Rate the property and owner separately to help other renters.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-6 mt-6">
                  <RatingInput label="Property" description="Cleanliness, amenities, accuracy, and location" value={propertyRating} onChange={setPropertyRating} />
                  <RatingInput label="Owner" description="Communication, support, and professionalism" value={ownerRating} onChange={setOwnerRating} />
                </div>
                <label className="block mt-6">
                  <span className="block text-sm font-semibold text-gray-900 mb-2">Written review</span>
                  <textarea value={review} onChange={(event) => setReview(event.target.value)} rows={4} placeholder="Share what future renters should know about this property and owner." className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </label>
                <button type="submit" disabled={propertyRating === 0 || ownerRating === 0} className="mt-5 w-full sm:w-auto bg-blue-600 text-white font-semibold px-7 py-3 rounded-xl hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors">
                  Submit ratings
                </button>
              </form>
            )
          ) : (
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" aria-hidden="true"><path d="M12 17v.01M7.5 8.5a4.5 4.5 0 1 1 7.2 3.6c-1.4 1-2.7 1.7-2.7 3.4" /><circle cx="12" cy="12" r="10" /></svg>
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Ratings open after checkout</h2>
                <p className="text-sm text-gray-500 mt-1">You can rate this property and {booking.host} once the booking is completed on {booking.to}.</p>
              </div>
            </div>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
