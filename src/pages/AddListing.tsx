import { useState } from "react"
import { useNavigate } from "react-router"
import BottomNav from "../components/BottomNav"
import LocationPicker from "../components/LocationPicker"
import { api, getStoredUser } from "../lib/api"
import { CITY_CENTERS, formatCoordinates, type Coordinates } from "../lib/map"
import { isOwner } from "../lib/roles"

const PROPERTY_TYPES = [
  { id: "boarding", label: "Boarding House", icon: "🏠" },
  { id: "studio", label: "Studio Unit", icon: "🏢" },
  { id: "apartment", label: "Apartment", icon: "🏗️" },
  { id: "condo", label: "Condominium", icon: "🏙️" },
  { id: "bedspace", label: "Bed Space", icon: "🛏️" },
  { id: "shared", label: "Shared Living", icon: "👥" },
]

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
]

const BILL_OPTIONS = [
  { id: "electricity", label: "Electricity" },
  { id: "water", label: "Water" },
  { id: "internet", label: "Internet / Wi-Fi" },
  { id: "cable", label: "Cable TV" },
  { id: "association", label: "Association Dues" },
]

const SAFETY_CONFIRMATIONS = [
  {
    id: "emergency-exits",
    label: "Emergency exits are clear and accessible.",
  },
  {
    id: "fire-safety",
    label: "Fire-safety equipment (extinguisher, alarm, or sprinklers) is in place.",
  },
  {
    id: "utilities",
    label: "Electrical and water utilities are safe and working.",
  },
  {
    id: "local-rules",
    label: "The property follows local building and safety rules.",
  },
]

const STEPS = [
  "Property type",
  "Details",
  "Amenities",
  "Pricing",
  "Photos",
  "Documents",
  "Review",
]

const CITIES = [
  "Makati",
  "Taguig (BGC)",
  "Pasig",
  "Mandaluyong",
  "San Juan",
  "Quezon City",
  "Manila",
  "Pasay",
  "Parañaque",
  "Las Piñas",
  "Muntinlupa",
  "Marikina",
  "Caloocan",
  "Malabon",
  "Navotas",
]

type PhotoEntry = {
  url: string
  name: string
  id?: number
}

type DocumentEntry = {
  url: string
  name: string
  size: number
  id?: number
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function AddListing() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const [propertyType, setPropertyType] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [city, setCity] = useState("")
  const [street, setStreet] = useState("")
  const [barangay, setBarangay] = useState("")
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null)
  const [floorArea, setFloorArea] = useState("")
  const [maxOccupants, setMaxOccupants] = useState(1)
  const [bedrooms, setBedrooms] = useState(1)
  const [bathrooms, setBathrooms] = useState(1)
  const [floor, setFloor] = useState("")
  const [amenities, setAmenities] = useState<string[]>([])
  const [rules, setRules] = useState("No smoking. No pets. Curfew at 11 PM.")
  const [price, setPrice] = useState("")
  const [deposit, setDeposit] = useState("2")
  const [advance, setAdvance] = useState("1")
  const [minLease, setMinLease] = useState("3")
  const [bills, setBills] = useState<string[]>(["electricity", "water"])
  const [photos, setPhotos] = useState<PhotoEntry[]>([])
  const [documents, setDocuments] = useState<DocumentEntry[]>([])
  const [safetyConfirmed, setSafetyConfirmed] = useState<string[]>([])
  const [uploadingPhotos, setUploadingPhotos] = useState(0)
  const [uploadingDocuments, setUploadingDocuments] = useState(0)
  const [photoError, setPhotoError] = useState("")
  const [documentError, setDocumentError] = useState("")

  const SAMPLE_PHOTOS = [
    {
      url: "https://images.unsplash.com/photo-1633505765486-e404bbbec654?w=400&h=280&fit=crop&auto=format",
      name: "living-room.jpg",
    },
    {
      url: "https://images.unsplash.com/photo-1702014857653-dcea938d51f0?w=400&h=280&fit=crop&auto=format",
      name: "bedroom.jpg",
    },
    {
      url: "https://images.unsplash.com/photo-1652882860902-7c6b0f88ef23?w=400&h=280&fit=crop&auto=format",
      name: "desk-area.jpg",
    },
    {
      url: "https://images.unsplash.com/photo-1702014862053-946a122b920d?w=400&h=280&fit=crop&auto=format",
      name: "kitchen.jpg",
    },
  ]

  function toggleAmenity(id: string) {
    setAmenities((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    )
  }
  function toggleBill(id: string) {
    setBills((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id],
    )
  }
  function toggleSafety(id: string) {
    setSafetyConfirmed((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    )
  }
  function addSamplePhoto(p: PhotoEntry) {
    if (!photos.find((x) => x.url === p.url))
      setPhotos((prev) => [...prev, p])
  }
  function removePhoto(url: string) {
    setPhotos((prev) => prev.filter((p) => p.url !== url))
  }
  function makeCover(url: string) {
    setPhotos((prev) => {
      const cover = prev.find((p) => p.url === url)
      if (!cover) return prev
      return [cover, ...prev.filter((p) => p.url !== url)]
    })
  }

  async function handlePhotoFiles(files: FileList | null) {
    if (!files?.length) return
    const selected = Array.from(files)
    setPhotoError("")
    setUploadingPhotos((count) => count + selected.length)
    for (const file of selected) {
      try {
        const uploaded = await api.uploadListingFile(file, "photo")
        setPhotos((prev) => [
          ...prev,
          { url: uploaded.url, name: uploaded.name, id: uploaded.id },
        ])
      } catch (e) {
        setPhotoError(
          e instanceof Error ? e.message : "Could not upload that photo.",
        )
      } finally {
        setUploadingPhotos((count) => Math.max(0, count - 1))
      }
    }
  }

  async function handleDocumentFiles(files: FileList | null) {
    if (!files?.length) return
    const selected = Array.from(files)
    setDocumentError("")
    setUploadingDocuments((count) => count + selected.length)
    for (const file of selected) {
      try {
        const uploaded = await api.uploadListingFile(file, "document")
        setDocuments((prev) => [
          ...prev,
          {
            url: uploaded.url,
            name: uploaded.name,
            size: uploaded.size,
            id: uploaded.id,
          },
        ])
      } catch (e) {
        setDocumentError(
          e instanceof Error ? e.message : "Could not upload that document.",
        )
      } finally {
        setUploadingDocuments((count) => Math.max(0, count - 1))
      }
    }
  }

  function removeDocument(url: string) {
    setDocuments((prev) => prev.filter((d) => d.url !== url))
  }

  function canAdvance() {
    if (step === 0) return !!propertyType
    if (step === 1) return !!(title.trim() && city && street.trim() && coordinates)
    if (step === 2) return amenities.length >= 1
    if (step === 3) return !!price && Number(price) > 0
    if (step === 4) return photos.length >= 1
    if (step === 5)
      return (
        documents.length >= 1 &&
        SAFETY_CONFIRMATIONS.every((c) => safetyConfirmed.includes(c.id))
      )
    return true
  }

  async function handleSubmit() {
    const user = getStoredUser()
    if (!user) {
      navigate("/login")
      return
    }
    if (!isOwner(user)) {
      navigate("/bookings")
      return
    }
    setSubmitting(true)
    setError("")
    try {
      const location = [street, barangay, city].filter(Boolean).join(", ")
      const amenityLabels = AMENITY_OPTIONS.filter((a) =>
        amenities.includes(a.id),
      ).map((a) => a.label)
      const billLabels = BILL_OPTIONS.filter((b) => bills.includes(b.id)).map(
        (b) => b.label,
      )
      await api.createListing({
        title: title.trim(),
        description: description.trim(),
        location,
        latitude: coordinates?.lat,
        longitude: coordinates?.lng,
        category: propertyType,
        price: Number(price),
        availability: "Available now",
        tags: amenityLabels.slice(0, 8),
        photos: photos.map((p) => p.url),
        photoFileIds: photos
          .map((p) => p.id)
          .filter((id): id is number => typeof id === "number"),
        safetyConfirmations: SAFETY_CONFIRMATIONS.filter((c) =>
          safetyConfirmed.includes(c.id),
        ).map((c) => c.id),
        safetyProofs: documents.map((d) => d.url),
        documentFileIds: documents
          .map((d) => d.id)
          .filter((id): id is number => typeof id === "number"),
        amenities: amenityLabels,
        rules: rules
          ? rules
              .split("\n")
              .map((r) => r.trim())
              .filter(Boolean)
          : [],
        currency: "₱",
        period: "mo",
      })
      // bills/min lease/deposit not in API model directly; stored as part of description context not needed - listing created in DB
      void billLabels
      void deposit
      void advance
      void minLease
      void floorArea
      void bedrooms
      void bathrooms
      void maxOccupants
      void floor
      setSubmitted(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create listing")
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-dvh bg-gradient-to-br from-blue-50 to-white flex items-center justify-center px-5 pb-24">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            <svg
              viewBox="0 0 24 24"
              className="w-10 h-10 fill-none stroke-emerald-600"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Listing created
            </h1>
            <p className="text-gray-500 mt-2 text-sm leading-relaxed">
              Your listing was saved and is pending admin review. It will appear
              in public search after approval.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/my-listings")}
              className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors text-sm"
            >
              My listings
            </button>
            <button
              onClick={() => {
                setSubmitted(false)
                setStep(0)
                setPropertyType("")
                setTitle("")
                setDescription("")
                setCity("")
                setStreet("")
                setBarangay("")
                setCoordinates(null)
                setAmenities([])
                setPhotos([])
                setDocuments([])
                setSafetyConfirmed([])
                setPrice("")
              }}
              className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm"
            >
              Add another
            </button>
          </div>
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-gray-50 pb-[calc(9rem_+_env(safe-area-inset-bottom))] md:pb-24">
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-2xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between">
          <button
            onClick={() => (step > 0 ? setStep(step - 1) : navigate(-1 as any))}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            <svg
              viewBox="0 0 20 20"
              className="w-4 h-4 fill-current"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 0 1-1.414 0l-6-6a1 1 0 0 1 0-1.414l6-6a1 1 0 0 1 1.414 1.414L5.414 9H17a1 1 0 1 1 0 2H5.414l4.293 4.293a1 1 0 0 1 0 1.414z"
                clipRule="evenodd"
              />
            </svg>
            {step === 0 ? "Cancel" : "Back"}
          </button>
          <span className="font-semibold text-gray-900 text-sm">
            Add listing
          </span>
          <span className="text-xs text-gray-400">
            {step + 1} / {STEPS.length}
          </span>
        </div>
        <div className="h-1 bg-gray-100">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
        <div
          className="max-w-2xl mx-auto px-3 sm:px-5 py-2 flex gap-2 overflow-x-auto"
          style={{ scrollbarWidth: "none" }}
        >
          {STEPS.map((s, i) => (
            <button
              key={s}
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              className={`shrink-0 text-xs font-medium px-3 py-1 rounded-full transition-colors ${
                i === step
                  ? "bg-blue-600 text-white"
                  : i < step
                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200 cursor-pointer"
                    : "bg-gray-100 text-gray-400 cursor-default"
              }`}
            >
              {i < step ? "✓ " : ""}
              {s}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-3 sm:px-5 py-5 sm:py-6 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                What type of property are you listing?
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Choose the category that best describes your space.
              </p>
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
                  <span
                    className={`text-sm font-semibold ${
                      propertyType === t.id ? "text-blue-700" : "text-gray-800"
                    }`}
                  >
                    {t.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Tell us about your space
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Fill in the basic information about your listing.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden shadow-sm">
              <div className="p-4 space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Listing title *
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Modern Studio Unit near BGC"
                  className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
                />
              </div>
              <div className="p-4 space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the unit, its surroundings, and what makes it special…"
                  rows={4}
                  className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none resize-none"
                />
              </div>
              <div className="p-4 space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  City / Area *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full text-sm text-gray-900 focus:outline-none bg-transparent"
                >
                  <option value="">Select city…</option>
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="p-4 space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Barangay
                </label>
                <input
                  value={barangay}
                  onChange={(e) => setBarangay(e.target.value)}
                  placeholder="e.g. Barangay Poblacion"
                  className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
                />
              </div>
              <div className="p-4 space-y-1.5">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Street address *
                </label>
                <input
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="e.g. 123 Rizal St."
                  className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
                />
              </div>
              <div className="p-4 grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Floor / Unit no.
                  </label>
                  <input
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    placeholder="e.g. 8F-02"
                    className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Floor area (sqm)
                  </label>
                  <input
                    type="number"
                    value={floorArea}
                    onChange={(e) => setFloorArea(e.target.value)}
                    placeholder="e.g. 28"
                    className="w-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
                  />
                </div>
              </div>
              <div className="p-4 grid grid-cols-1 min-[380px]:grid-cols-3 gap-4">
                {[
                  { label: "Bedrooms", value: bedrooms, set: setBedrooms },
                  { label: "Bathrooms", value: bathrooms, set: setBathrooms },
                  {
                    label: "Max tenants",
                    value: maxOccupants,
                    set: setMaxOccupants,
                  },
                ].map((f) => (
                  <div key={f.label} className="space-y-2">
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {f.label}
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => f.set(Math.max(1, f.value - 1))}
                        className="w-7 h-7 rounded-full border border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600 text-lg leading-none flex items-center justify-center transition-colors"
                      >
                        −
                      </button>
                      <span className="text-sm font-semibold text-gray-900 w-4 text-center">
                        {f.value}
                      </span>
                      <button
                        onClick={() => f.set(f.value + 1)}
                        className="w-7 h-7 rounded-full border border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600 text-lg leading-none flex items-center justify-center transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Exact property location *</label>
                  <p className="text-xs text-gray-500 mt-1">Pin the property itself so renters see its real position on the map.</p>
                </div>
                {coordinates && <span className="shrink-0 text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-1 rounded-full">Pinned</span>}
              </div>
              <LocationPicker
                latitude={coordinates?.lat ?? null}
                longitude={coordinates?.lng ?? null}
                onChange={setCoordinates}
                center={city ? CITY_CENTERS[city] : undefined}
              />
              {!coordinates && <p className="text-xs text-amber-600">Drop a pin on the map to continue.</p>}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                What does your space offer?
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Select amenities available in your unit.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {AMENITY_OPTIONS.map((a) => {
                const on = amenities.includes(a.id)
                return (
                  <button
                    key={a.id}
                    onClick={() => toggleAmenity(a.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all ${
                      on
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 bg-white hover:border-blue-300"
                    }`}
                  >
                    <span className="text-xl shrink-0">{a.icon}</span>
                    <span
                      className={`text-sm font-medium ${
                        on ? "text-blue-700" : "text-gray-700"
                      }`}
                    >
                      {a.label}
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2 shadow-sm">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                House rules
              </label>
              <textarea
                value={rules}
                onChange={(e) => setRules(e.target.value)}
                rows={4}
                className="w-full text-sm text-gray-900 focus:outline-none resize-none placeholder-gray-400"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Set your pricing
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                All amounts in Philippine Peso (₱).
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden shadow-sm">
              <div className="p-4 space-y-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Monthly rent *
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-gray-400">₱</span>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0"
                    className="flex-1 text-2xl font-bold text-gray-900 focus:outline-none placeholder-gray-200"
                  />
                </div>
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    label: "Security deposit",
                    sub: "months",
                    value: deposit,
                    set: setDeposit,
                  },
                  {
                    label: "Advance rent",
                    sub: "months",
                    value: advance,
                    set: setAdvance,
                  },
                  {
                    label: "Minimum lease",
                    sub: "months",
                    value: minLease,
                    set: setMinLease,
                  },
                ].map((f) => (
                  <div key={f.label} className="space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide leading-tight">
                      {f.label}
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={f.value}
                        onChange={(e) => f.set(e.target.value)}
                        className="w-12 text-sm font-bold text-gray-900 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-xs text-gray-400">{f.sub}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 shadow-sm">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Bills included in rent
              </label>
              <div className="space-y-2">
                {BILL_OPTIONS.map((b) => (
                  <label
                    key={b.id}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={bills.includes(b.id)}
                      onChange={() => toggleBill(b.id)}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span className="text-sm text-gray-700">{b.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Add photos of your space
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Upload at least 1 clear photo. The first photo becomes your
                cover image.
              </p>
            </div>

            <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-gray-300 bg-white px-6 py-8 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/40">
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => {
                  void handlePhotoFiles(e.target.files)
                  e.target.value = ""
                }}
              />
              <span className="text-3xl" aria-hidden="true">
                📷
              </span>
              <span className="mt-2 block text-sm font-semibold text-gray-800">
                Upload photos
              </span>
              <span className="mt-1 block text-xs text-gray-500">
                JPG, PNG, WEBP, or GIF · up to 10 MB each
              </span>
            </label>

            {photoError && (
              <p className="text-xs text-red-600">{photoError}</p>
            )}
            {uploadingPhotos > 0 && (
              <p className="text-xs font-medium text-blue-600">
                Uploading {uploadingPhotos} photo
                {uploadingPhotos === 1 ? "" : "s"}…
              </p>
            )}

            {photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((p, i) => (
                  <div
                    key={p.url}
                    className="relative group rounded-xl overflow-hidden aspect-video bg-gray-100"
                  >
                    <img
                      src={p.url}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                    {i === 0 ? (
                      <span className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Cover
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => makeCover(p.url)}
                        className="absolute top-2 left-2 bg-black/50 text-white text-[10px] font-semibold px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Make cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removePhoto(p.url)}
                      aria-label={`Remove ${p.name}`}
                      className="absolute top-2 right-2 w-6 h-6 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                No photos handy? Add sample photos
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SAMPLE_PHOTOS.map((p) => {
                  const added = photos.find((x) => x.url === p.url)
                  return (
                    <button
                      type="button"
                      key={p.url}
                      onClick={() =>
                        added ? removePhoto(p.url) : addSamplePhoto(p)
                      }
                      className={`relative rounded-xl overflow-hidden aspect-video border-2 transition-all ${
                        added
                          ? "border-blue-600"
                          : "border-transparent hover:border-blue-300"
                      }`}
                    >
                      <img
                        src={p.url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      {added && (
                        <div className="absolute inset-0 bg-blue-600/30 flex items-center justify-center text-white font-bold">
                          ✓
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Add supporting documents
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Upload at least 1 document for admin compliance review, such as
                a fire-safety inspection, business permit, or lease agreement.
              </p>
            </div>

            <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-gray-300 bg-white px-6 py-8 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/40">
              <input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp"
                multiple
                className="sr-only"
                onChange={(e) => {
                  void handleDocumentFiles(e.target.files)
                  e.target.value = ""
                }}
              />
              <span className="text-3xl" aria-hidden="true">
                📄
              </span>
              <span className="mt-2 block text-sm font-semibold text-gray-800">
                Upload documents
              </span>
              <span className="mt-1 block text-xs text-gray-500">
                PDF, Word, Excel, text, or image files · up to 10 MB each
              </span>
            </label>

            {documentError && (
              <p className="text-xs text-red-600">{documentError}</p>
            )}
            {uploadingDocuments > 0 && (
              <p className="text-xs font-medium text-blue-600">
                Uploading {uploadingDocuments} document
                {uploadingDocuments === 1 ? "" : "s"}…
              </p>
            )}

            {documents.length > 0 && (
              <ul className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 shadow-sm overflow-hidden">
                {documents.map((doc) => (
                  <li
                    key={doc.url}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    <span className="w-9 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 fill-none stroke-current"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6" />
                        <path d="M8 13h8M8 17h6" />
                      </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {doc.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatFileSize(doc.size)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDocument(doc.url)}
                      aria-label={`Remove ${doc.name}`}
                      className="w-7 h-7 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 shadow-sm">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Safety checklist
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Confirm each item before submitting. All are required.
                </p>
              </div>
              <div className="space-y-3">
                {SAFETY_CONFIRMATIONS.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-start gap-3 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={safetyConfirmed.includes(item.id)}
                      onChange={() => toggleSafety(item.id)}
                      className="mt-0.5 w-4 h-4 accent-blue-600 shrink-0"
                    />
                    <span className="text-sm text-gray-700 leading-snug">
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Review your listing
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Double-check everything before submitting to the database.
              </p>
            </div>
            {photos[0] && (
              <div className="rounded-2xl overflow-hidden aspect-video">
                <img
                  src={photos[0].url}
                  alt="Cover"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 shadow-sm overflow-hidden">
              {[
                {
                  label: "Type",
                  value: PROPERTY_TYPES.find((t) => t.id === propertyType)
                    ?.label,
                },
                { label: "Title", value: title },
                {
                  label: "Location",
                  value: [street, barangay, city].filter(Boolean).join(", "),
                },
                {
                  label: "Map pin",
                  value: coordinates ? formatCoordinates(coordinates) : "Not pinned",
                },
                {
                  label: "Monthly rent",
                  value: price ? `₱${Number(price).toLocaleString()}` : "—",
                },
                { label: "Amenities", value: `${amenities.length} selected` },
                { label: "Photos", value: `${photos.length} added` },
                {
                  label: "Documents",
                  value: `${documents.length} uploaded`,
                },
                {
                  label: "Safety checklist",
                  value: `${safetyConfirmed.length} of ${SAFETY_CONFIRMATIONS.length} confirmed`,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between px-4 py-3 text-sm"
                >
                  <span className="text-gray-500">{row.label}</span>
                  <span className="font-semibold text-gray-900 text-right max-w-[60%]">
                    {row.value || "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-[calc(4rem_+_env(safe-area-inset-bottom))] left-0 right-0 z-40 bg-white border-t border-gray-100 px-3 sm:px-5 py-3 md:bottom-0 md:left-24">
        <div className="max-w-2xl mx-auto flex gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm"
            >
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
              disabled={submitting}
              className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 disabled:bg-blue-300 transition-colors text-sm"
            >
              {submitting ? "Saving…" : "Submit listing"}
            </button>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
