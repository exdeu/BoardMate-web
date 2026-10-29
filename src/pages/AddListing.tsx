import { useState } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";

const PROPERTY_TYPES = [
  { id: "boarding", label: "Boarding House", icon: "🏠" },
  { id: "studio", label: "Studio Unit", icon: "🏢" },
  { id: "apartment", label: "Apartment", icon: "🏗️" },
  { id: "condo", label: "Condominium", icon: "🏙️" },
  { id: "bedspace", label: "Bed Space", icon: "🛏️" },
  { id: "shared", label: "Shared Living", icon: "👥" },
];

const AMENITY_OPTIONS = [
  { id: "wifi", label: "Wi-Fi", icon: "📶" },
  { id: "ac", label: "Air Conditioning", icon: "❄️" },
  { id: "privatebath", label: "Private Bathroom", icon: "🛁" },
  { id: "kitchen", label: "Kitchen", icon: "🍳" },
  { id: "laundry", label: "Laundry Area", icon: "🧺" },
  { id: "security", label: "24/7 Security", icon: "🔒" },
  { id: "parking", label: "Parking", icon: "🅿️" },
  { id: "tv", label: "Smart TV", icon: "📺" },
  { id: "electricity", label: "Electricity Incl.", icon: "💡" },
  { id: "water", label: "Water Incl.", icon: "💧" },
  { id: "desk", label: "Study Desk", icon: "🪑" },
  { id: "gym", label: "Gym Access", icon: "🏋️" },
  { id: "pool", label: "Swimming Pool", icon: "🏊" },
  { id: "cctv", label: "CCTV", icon: "📷" },
  { id: "elevator", label: "Elevator", icon: "🛗" },
  { id: "pets", label: "Pet Friendly", icon: "🐾" },
];

const BILL_OPTIONS = [
  { id: "electricity", label: "Electricity" },
  { id: "water", label: "Water" },
  { id: "internet", label: "Internet / Wi-Fi" },
  { id: "cable", label: "Cable TV" },
  { id: "association", label: "Association Dues" },
];

const SAFETY_REQUIREMENTS = [
  {
    id: "emergency-exits",
    label: "Emergency exits are clear and accessible",
    detail: "Exit routes are unobstructed and can be used safely during an emergency.",
  },
  {
    id: "fire-safety",
    label: "Fire safety equipment is available and working",
    detail: "The property has a working smoke alarm and an accessible fire extinguisher.",
  },
  {
    id: "utilities",
    label: "Electrical and gas systems are in safe condition",
    detail: "Wiring, outlets, appliances, and gas connections have no known safety hazards.",
  },
  {
    id: "local-rules",
    label: "The property meets applicable local requirements",
    detail: "Occupancy, building, and fire-safety requirements for the property are satisfied.",
  },
];

const STEPS = ["Property type", "Details", "Amenities", "Pricing", "Photos", "Review"];

const CITIES = [
  "Makati", "Taguig (BGC)", "Pasig", "Mandaluyong", "San Juan",
  "Quezon City", "Manila", "Pasay", "Parañaque", "Las Piñas",
  "Muntinlupa", "Marikina", "Caloocan", "Malabon", "Navotas",
];

type PhotoEntry = { url: string; file: string };
type SafetyProof = { name: string; size: number };

export default function AddListing() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  // Step 0 — type
  const [propertyType, setPropertyType] = useState("");

  // Step 1 — details
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [street, setStreet] = useState("");
  const [barangay, setBarangay] = useState("");
  const [floorArea, setFloorArea] = useState("");
  const [maxOccupants, setMaxOccupants] = useState(1);
  const [bedrooms, setBedrooms] = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [floor, setFloor] = useState("");

  // Step 2 — amenities
  const [amenities, setAmenities] = useState<string[]>([]);
  const [rules, setRules] = useState("No smoking. No pets. Curfew at 11 PM.");

  // Step 3 — pricing
  const [price, setPrice] = useState("");
  const [deposit, setDeposit] = useState("2");
  const [advance, setAdvance] = useState("1");
  const [minLease, setMinLease] = useState("3");
  const [bills, setBills] = useState<string[]>(["electricity", "water"]);

  // Step 4 — photos
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [safetyConfirmations, setSafetyConfirmations] = useState<string[]>([]);
  const [safetyProofs, setSafetyProofs] = useState<SafetyProof[]>([]);
  const SAMPLE_PHOTOS = [
    { url: "https://images.unsplash.com/photo-1633505765486-e404bbbec654?w=400&h=280&fit=crop&auto=format", file: "living-room.jpg" },
    { url: "https://images.unsplash.com/photo-1702014857653-dcea938d51f0?w=400&h=280&fit=crop&auto=format", file: "bedroom.jpg" },
    { url: "https://images.unsplash.com/photo-1652882860902-7c6b0f88ef23?w=400&h=280&fit=crop&auto=format", file: "desk-area.jpg" },
    { url: "https://images.unsplash.com/photo-1702014862053-946a122b920d?w=400&h=280&fit=crop&auto=format", file: "kitchen.jpg" },
  ];

  function toggleAmenity(id: string) {
    setAmenities((prev) => prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]);
  }
  function toggleBill(id: string) {
    setBills((prev) => prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]);
  }
  function addSamplePhoto(p: PhotoEntry) {
    if (!photos.find((x) => x.file === p.file)) setPhotos((prev) => [...prev, p]);
  }
  function removePhoto(file: string) {
    setPhotos((prev) => prev.filter((p) => p.file !== file));
  }
  function toggleSafetyRequirement(id: string) {
    setSafetyConfirmations((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  }
  function addSafetyProofs(files: FileList | null) {
    if (!files) return;
    const accepted = Array.from(files)
      .filter((file) => file.size <= 10 * 1024 * 1024)
      .map((file) => ({ name: file.name, size: file.size }));
    setSafetyProofs((prev) => [
      ...prev,
      ...accepted.filter((file) => !prev.some((proof) => proof.name === file.name && proof.size === file.size)),
    ].slice(0, 5));
  }
  function removeSafetyProof(name: string) {
    setSafetyProofs((prev) => prev.filter((proof) => proof.name !== name));
  }
  function formatFileSize(size: number) {
    return size < 1024 * 1024
      ? `${Math.max(1, Math.round(size / 1024))} KB`
      : `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  function canAdvance() {
    if (step === 0) return !!propertyType;
    if (step === 1) return title.trim() && city && street.trim();
    if (step === 2) return amenities.length >= 3;
    if (step === 3) return !!price && Number(price) > 0;
    if (step === 4) return photos.length >= 1;
    return true;
  }

  function handleSubmit() {
    if (safetyConfirmations.length !== SAFETY_REQUIREMENTS.length || safetyProofs.length === 0) return;
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center px-5 pb-24">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
            <svg viewBox="0 0 24 24" className="w-10 h-10 fill-none stroke-amber-600" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </div>
          <div>
            <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 mb-3">Pending review</span>
            <h1 className="text-2xl font-bold text-gray-900">Submitted for safety review</h1>
            <p className="text-gray-500 mt-2 text-sm leading-relaxed">
              We received your listing and {safetyProofs.length} safety proof {safetyProofs.length === 1 ? "document" : "documents"}. BoardMate will confirm the evidence before the listing can go live.
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-5 text-left space-y-3 shadow-sm">
            <p className="font-semibold text-gray-900 text-sm">What happens next?</p>
            {["Our team reviews your safety declarations and uploaded proof", "You may be asked for clearer or additional documents", "Your safety status is confirmed after approval", "Once approved, your listing goes live on BoardMate"].map((s, i) => (
              <div key={i} className="flex items-start gap-3 text-sm text-gray-600">
                <span className="w-5 h-5 bg-blue-100 text-blue-600 text-xs font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                {s}
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate("/dashboard")} className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors text-sm">
              Go to Dashboard
            </button>
            <button onClick={() => { setSubmitted(false); setStep(0); setPropertyType(""); setTitle(""); setDescription(""); setCity(""); setStreet(""); setAmenities([]); setPhotos([]); setPrice(""); setSafetyConfirmations([]); setSafetyProofs([]); }} className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm">
              Add another
            </button>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32">

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-2xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between">
          <button onClick={() => step > 0 ? setStep(step - 1) : navigate(-1 as any)} className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
            <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414z" clipRule="evenodd" />
            </svg>
            {step === 0 ? "Cancel" : "Back"}
          </button>
          <span className="font-semibold text-gray-900 text-sm">Add listing</span>
          <span className="text-xs text-gray-400">{step + 1} / {STEPS.length}</span>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-gray-100">
          <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>

        {/* Step pills */}
        <div className="max-w-2xl mx-auto px-3 sm:px-5 py-2 flex gap-2 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
          {STEPS.map((s, i) => (
            <button
              key={s}
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              className={`shrink-0 text-xs font-medium px-3 py-1 rounded-full transition-colors ${
                i === step ? "bg-blue-600 text-white" :
                i < step ? "bg-blue-100 text-blue-700 hover:bg-blue-200 cursor-pointer" :
                "bg-gray-100 text-gray-400 cursor-default"
              }`}
            >
              {i < step ? "✓ " : ""}{s}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-3 sm:px-5 py-5 sm:py-6 space-y-6">

        {/* ── Step 0: Property type ── */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">What type of property are you listing?</h1>
              <p className="text-gray-500 text-sm mt-1">Choose the category that best describes your space.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PROPERTY_TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setPropertyType(t.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    propertyType === t.id
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-200 bg-white hover:border-blue-300"
                  }`}
                >
                  <span className="text-3xl block mb-2">{t.icon}</span>
                  <span className={`text-sm font-semibold ${propertyType === t.id ? "text-blue-700" : "text-gray-800"}`}>{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Step 1: Details ── */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Tell us about your space</h1>
              <p className="text-gray-500 text-sm mt-1">Fill in the basic information about your listing.</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden shadow-sm">

              <div className="p-4 space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Listing title *</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Modern Studio Unit near BGC" className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none" />
              </div>

              <div className="p-4 space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the unit, its surroundings, and what makes it special…" rows={4} className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none resize-none" />
              </div>

              <div className="p-4 space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">City / Area *</label>
                <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full text-sm text-gray-900 focus:outline-none bg-transparent">
                  <option value="">Select city…</option>
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="p-4 space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Barangay</label>
                <input value={barangay} onChange={(e) => setBarangay(e.target.value)} placeholder="e.g. Barangay Poblacion" className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none" />
              </div>

              <div className="p-4 space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Street address *</label>
                <input value={street} onChange={(e) => setStreet(e.target.value)} placeholder="e.g. 123 Rizal St." className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none" />
              </div>

              <div className="p-4 grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Floor / Unit no.</label>
                  <input value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="e.g. 8F-02" className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Floor area (sqm)</label>
                  <input type="number" value={floorArea} onChange={(e) => setFloorArea(e.target.value)} placeholder="e.g. 28" className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none" />
                </div>
              </div>

              <div className="p-4 grid grid-cols-1 min-[380px]:grid-cols-3 gap-4">
                {[
                  { label: "Bedrooms", value: bedrooms, set: setBedrooms },
                  { label: "Bathrooms", value: bathrooms, set: setBathrooms },
                  { label: "Max tenants", value: maxOccupants, set: setMaxOccupants },
                ].map((f) => (
                  <div key={f.label} className="space-y-2">
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">{f.label}</label>
                    <div className="flex items-center gap-2">
                      <button onClick={() => f.set(Math.max(1, f.value - 1))} className="w-7 h-7 rounded-full border border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600 text-lg leading-none flex items-center justify-center transition-colors">−</button>
                      <span className="text-sm font-semibold text-gray-900 w-4 text-center">{f.value}</span>
                      <button onClick={() => f.set(f.value + 1)} className="w-7 h-7 rounded-full border border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600 text-lg leading-none flex items-center justify-center transition-colors">+</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Step 2: Amenities ── */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">What does your space offer?</h1>
              <p className="text-gray-500 text-sm mt-1">Select at least 3 amenities available in your unit.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {AMENITY_OPTIONS.map((a) => {
                const on = amenities.includes(a.id);
                return (
                  <button key={a.id} onClick={() => toggleAmenity(a.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all ${on ? "border-blue-600 bg-blue-50" : "border-gray-200 bg-white hover:border-blue-300"}`}
                  >
                    <span className="text-xl shrink-0">{a.icon}</span>
                    <span className={`text-sm font-medium ${on ? "text-blue-700" : "text-gray-700"}`}>{a.label}</span>
                    {on && <svg viewBox="0 0 20 20" className="w-4 h-4 fill-blue-600 ml-auto shrink-0" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.707-9.293a1 1 0 0 0-1.414-1.414L9 10.586 7.707 9.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4z" clipRule="evenodd" /></svg>}
                  </button>
                );
              })}
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2 shadow-sm">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">House rules</label>
              <textarea value={rules} onChange={(e) => setRules(e.target.value)} rows={4} className="w-full text-sm text-gray-900 focus:outline-none resize-none placeholder-gray-400" />
            </div>
            {amenities.length > 0 && (
              <p className="text-xs text-blue-600 font-medium">{amenities.length} amenit{amenities.length === 1 ? "y" : "ies"} selected</p>
            )}
          </div>
        )}

        {/* ── Step 3: Pricing ── */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Set your pricing</h1>
              <p className="text-gray-500 text-sm mt-1">All amounts in Philippine Peso (₱).</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden shadow-sm">
              <div className="p-4 space-y-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Monthly rent *</label>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-gray-400">₱</span>
                  <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" className="flex-1 text-2xl font-bold text-gray-900 focus:outline-none placeholder-gray-200" />
                </div>
              </div>

              <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: "Security deposit", sub: "months", value: deposit, set: setDeposit },
                  { label: "Advance rent", sub: "months", value: advance, set: setAdvance },
                  { label: "Minimum lease", sub: "months", value: minLease, set: setMinLease },
                ].map((f) => (
                  <div key={f.label} className="space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide leading-tight">{f.label}</label>
                    <div className="flex items-center gap-1">
                      <input type="number" value={f.value} onChange={(e) => f.set(e.target.value)} className="w-12 text-sm font-bold text-gray-900 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      <span className="text-xs text-gray-400">{f.sub}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bills included */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 shadow-sm">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Bills included in rent</label>
              <div className="space-y-2">
                {BILL_OPTIONS.map((b) => (
                  <label key={b.id} className="flex items-center gap-3 cursor-pointer group">
                    <div onClick={() => toggleBill(b.id)} className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors shrink-0 ${bills.includes(b.id) ? "bg-blue-600 border-blue-600" : "border-gray-300 group-hover:border-blue-400"}`}>
                      {bills.includes(b.id) && <svg viewBox="0 0 12 12" className="w-3 h-3 fill-white" aria-hidden="true"><path d="M10 3L5 8.5 2 5.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                    </div>
                    <span className="text-sm text-gray-700">{b.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price preview */}
            {price && (
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 space-y-2 text-sm">
                <p className="font-semibold text-blue-900">Move-in cost preview</p>
                <div className="flex justify-between text-blue-800">
                  <span>Security deposit ({deposit} mo)</span>
                  <span className="font-medium">₱{(Number(price) * Number(deposit)).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-blue-800">
                  <span>Advance rent ({advance} mo)</span>
                  <span className="font-medium">₱{(Number(price) * Number(advance)).toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-blue-900 border-t border-blue-200 pt-2">
                  <span>Total due on move-in</span>
                  <span>₱{(Number(price) * (Number(deposit) + Number(advance))).toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Step 4: Photos ── */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Add photos of your space</h1>
              <p className="text-gray-500 text-sm mt-1">At least 1 photo required. Great photos attract more tenants.</p>
            </div>

            {photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((p, i) => (
                  <div key={p.file} className="relative group rounded-xl overflow-hidden aspect-video bg-gray-100">
                    <img src={p.url} alt={p.file} className="w-full h-full object-cover" />
                    {i === 0 && <span className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Cover</span>}
                    <button onClick={() => removePhoto(p.file)} className="absolute top-2 right-2 w-6 h-6 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs">✕</button>
                  </div>
                ))}
                <button className="aspect-video rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors text-xs font-medium">
                  <span className="text-2xl">+</span>
                  Upload photo
                </button>
              </div>
            )}

            {photos.length === 0 && (
              <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 flex flex-col items-center gap-3 text-gray-400 hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer">
                <svg viewBox="0 0 48 48" className="w-12 h-12 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                  <rect x="6" y="12" width="36" height="28" rx="4" /><circle cx="17" cy="22" r="3" />
                  <path d="M6 32l10-10 8 8 6-6 12 12" />
                </svg>
                <div className="text-center">
                  <p className="font-semibold text-gray-600">Upload photos</p>
                  <p className="text-sm">JPG, PNG up to 10MB each</p>
                </div>
                <button className="bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors">
                  Choose files
                </button>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Or use sample photos</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SAMPLE_PHOTOS.map((p) => {
                  const added = photos.find((x) => x.file === p.file);
                  return (
                    <button key={p.file} onClick={() => added ? removePhoto(p.file) : addSamplePhoto(p)}
                      className={`relative rounded-xl overflow-hidden aspect-video border-2 transition-all ${added ? "border-blue-600" : "border-transparent hover:border-blue-300"}`}
                    >
                      <img src={p.url} alt="" className="w-full h-full object-cover" />
                      {added && <div className="absolute inset-0 bg-blue-600/30 flex items-center justify-center"><svg viewBox="0 0 20 20" className="w-6 h-6 fill-white" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.707-9.293a1 1 0 0 0-1.414-1.414L9 10.586 7.707 9.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4z" clipRule="evenodd" /></svg></div>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── Step 5: Review ── */}
        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Review your listing</h1>
              <p className="text-gray-500 text-sm mt-1">Double-check everything before submitting.</p>
            </div>

            {photos[0] && (
              <div className="rounded-2xl overflow-hidden aspect-video">
                <img src={photos[0].url} alt="Cover" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 shadow-sm overflow-hidden">
              {[
                { label: "Type", value: PROPERTY_TYPES.find((t) => t.id === propertyType)?.label },
                { label: "Title", value: title },
                { label: "Location", value: [street, barangay, city].filter(Boolean).join(", ") },
                { label: "Floor area", value: floorArea ? `${floorArea} sqm` : "—" },
                { label: "Bedrooms", value: bedrooms },
                { label: "Bathrooms", value: bathrooms },
                { label: "Max tenants", value: maxOccupants },
                { label: "Monthly rent", value: price ? `₱${Number(price).toLocaleString()}` : "—" },
                { label: "Deposit", value: `${deposit} month(s)` },
                { label: "Advance rent", value: `${advance} month(s)` },
                { label: "Min. lease", value: `${minLease} month(s)` },
                { label: "Amenities", value: `${amenities.length} selected` },
                { label: "Photos", value: `${photos.length} uploaded` },
                { label: "Safety compliance", value: `${safetyConfirmations.length} of ${SAFETY_REQUIREMENTS.length} confirmed` },
                { label: "Safety proof", value: safetyProofs.length ? `${safetyProofs.length} file(s) ready for review` : "Required" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="text-gray-500">{row.label}</span>
                  <span className="font-semibold text-gray-900 text-right max-w-[60%]">{row.value}</span>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">Safety compliance</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Confirm each requirement before submitting your listing.</p>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {SAFETY_REQUIREMENTS.map((requirement) => {
                  const confirmed = safetyConfirmations.includes(requirement.id);
                  return (
                    <label key={requirement.id} className="flex items-start gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="checkbox"
                        checked={confirmed}
                        onChange={() => toggleSafetyRequirement(requirement.id)}
                        className="sr-only"
                      />
                      <span className={`w-5 h-5 mt-0.5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${confirmed ? "bg-blue-600 border-blue-600" : "border-gray-300"}`}>
                        {confirmed && (
                          <svg viewBox="0 0 12 12" className="w-3 h-3 fill-none stroke-white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="m2 6 2.5 2.5L10 3" />
                          </svg>
                        )}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-gray-800">{requirement.label}</span>
                        <span className="block text-xs text-gray-500 mt-0.5 leading-relaxed">{requirement.detail}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {safetyConfirmations.length < SAFETY_REQUIREMENTS.length && (
                <p className="px-4 py-3 bg-amber-50 border-t border-amber-100 text-xs font-medium text-amber-700">
                  Confirm all {SAFETY_REQUIREMENTS.length} safety requirements to submit this listing.
                </p>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Proof of safety compliance</h2>
                <p className="text-sm text-gray-500 mt-0.5">Upload at least one permit, inspection certificate, or clear photo of installed safety equipment.</p>
              </div>

              {safetyProofs.length > 0 && (
                <div className="divide-y divide-gray-100">
                  {safetyProofs.map((proof) => (
                    <div key={`${proof.name}-${proof.size}`} className="px-4 py-3 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <path d="M14 2v6h6" />
                          <path d="m9 15 2 2 4-4" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{proof.name}</p>
                        <p className="text-xs text-gray-400">{formatFileSize(proof.size)} · Pending review</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSafetyProof(proof.name)}
                        className="text-xs font-semibold text-gray-400 hover:text-red-600 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-4 bg-gray-50 border-t border-gray-100">
                <label className="flex items-center justify-center gap-2 w-full border-2 border-dashed border-gray-300 rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer transition-colors">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3v12" />
                    <path d="m7 8 5-5 5 5" />
                    <path d="M5 21h14" />
                  </svg>
                  {safetyProofs.length ? "Add more proof" : "Upload safety proof"}
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(event) => {
                      addSafetyProofs(event.target.files);
                      event.target.value = "";
                    }}
                    className="sr-only"
                  />
                </label>
                <p className="text-xs text-gray-400 text-center mt-2">JPG, PNG, WebP, or PDF · Up to 10 MB each · Maximum 5 files</p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-sm text-amber-800">
              <svg viewBox="0 0 20 20" className="w-5 h-5 fill-amber-500 shrink-0 mt-0.5" aria-hidden="true">
                <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-1 9a1 1 0 1 0 0-2v-3a1 1 0 0 0-1-1H9a1 1 0 1 0 0 2v3a1 1 0 0 0 1 1h1z" clipRule="evenodd" />
              </svg>
              <p>By submitting, you confirm that all information is accurate and that you have the right to list this property on BoardMate.</p>
            </div>
          </div>
        )}

      </div>

      {/* Footer nav */}
      <div className="fixed bottom-16 left-0 right-0 z-40 bg-white border-t border-gray-100 px-5 py-3">
        <div className="max-w-2xl mx-auto flex gap-3">
          {step > 0 && (
            <button onClick={() => setStep(step - 1)} className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm">
              Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button
              onClick={() => canAdvance() && setStep(step + 1)}
              disabled={!canAdvance()}
              className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors text-sm"
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={safetyConfirmations.length !== SAFETY_REQUIREMENTS.length || safetyProofs.length === 0}
              className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors text-sm"
            >
              Submit listing
            </button>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
