import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import BottomNav from "../components/BottomNav";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icons broken by Vite bundling
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const LISTINGS = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=400&h=260&fit=crop&auto=format",
    title: "Private Room in Quiet Boarding House",
    location: "Makati City",
    address: "Bel-Air, Makati City, Metro Manila",
    price: 8500,
    rating: 4.91,
    reviews: 84,
    category: "Boarding House",
    verified: true,
    tags: ["Wi-Fi", "AC", "Water incl."],
    lat: 14.5547,
    lng: 121.0244,
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1633505765486-e404bbbec654?w=400&h=260&fit=crop&auto=format",
    title: "Modern Studio Unit near BGC",
    location: "Taguig",
    address: "Bonifacio Global City, Taguig, Metro Manila",
    price: 18500,
    rating: 4.97,
    reviews: 52,
    category: "Studio Unit",
    verified: true,
    tags: ["Fully Furnished", "Gym", "Parking"],
    lat: 14.5456,
    lng: 121.0508,
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=400&h=260&fit=crop&auto=format",
    title: "Bright 1BR Apartment, City View",
    location: "Quezon City",
    address: "Diliman, Quezon City, Metro Manila",
    price: 14000,
    rating: 4.88,
    reviews: 137,
    category: "Apartment",
    verified: false,
    tags: ["Balcony", "Wi-Fi", "Laundry"],
    lat: 14.6515,
    lng: 121.0494,
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1785232244548-5cfe6fb60418?w=400&h=260&fit=crop&auto=format",
    title: "Cozy Studio with Blue Accent Decor",
    location: "Mandaluyong",
    address: "Wack-Wack, Mandaluyong, Metro Manila",
    price: 12000,
    rating: 4.85,
    reviews: 61,
    category: "Studio Unit",
    verified: true,
    tags: ["Smart TV", "AC", "Security"],
    lat: 14.5794,
    lng: 121.0359,
  },
  {
    id: 5,
    image: "https://images.unsplash.com/photo-1702014862053-946a122b920d?w=400&h=260&fit=crop&auto=format",
    title: "Spacious 2BR Condo in Ortigas",
    location: "Pasig",
    address: "Ortigas Center, Pasig, Metro Manila",
    price: 32000,
    rating: 4.94,
    reviews: 29,
    category: "Condominium",
    verified: true,
    tags: ["Pool", "Gym", "Concierge"],
    lat: 14.5876,
    lng: 121.0614,
  },
  {
    id: 6,
    image: "https://images.unsplash.com/photo-1721274505817-e3ccb4fc6390?w=400&h=260&fit=crop&auto=format",
    title: "Clean Single Room — Boarding House",
    location: "Caloocan",
    address: "Grace Park, Caloocan, Metro Manila",
    price: 4500,
    rating: 4.78,
    reviews: 209,
    category: "Boarding House",
    verified: false,
    tags: ["Wi-Fi", "Shared Bath", "Ref"],
    lat: 14.6497,
    lng: 120.9817,
  },
  {
    id: 7,
    image: "https://images.unsplash.com/photo-1774311237295-a65a4c1ff38a?w=400&h=260&fit=crop&auto=format",
    title: "Minimalist Studio with Nature View",
    location: "Antipolo",
    address: "Sumulong Highway, Antipolo, Rizal",
    price: 9800,
    rating: 4.93,
    reviews: 43,
    category: "Studio Unit",
    verified: true,
    tags: ["Mountain View", "AC", "Kitchen"],
    lat: 14.5882,
    lng: 121.1753,
  },
  {
    id: 8,
    image: "https://images.unsplash.com/photo-1636928297647-7575203ae73b?w=400&h=260&fit=crop&auto=format",
    title: "Bed Space in All-Female Dormitory",
    location: "Sampaloc",
    address: "España Blvd, Sampaloc, Manila",
    price: 3200,
    rating: 4.82,
    reviews: 315,
    category: "Bed Space",
    verified: true,
    tags: ["Curfew 10PM", "Meals Available", "CCTV"],
    lat: 14.6042,
    lng: 120.9934,
  },
  {
    id: 9,
    image: "https://images.unsplash.com/photo-1702014857653-dcea938d51f0?w=400&h=260&fit=crop&auto=format",
    title: "Pet-Friendly Studio near Eastwood",
    location: "Libis, Quezon City",
    address: "Eastwood City, Libis, Quezon City",
    price: 15500,
    rating: 4.9,
    reviews: 71,
    category: "Studio Unit",
    verified: true,
    tags: ["Pet OK", "Wi-Fi", "Park Nearby"],
    lat: 14.6071,
    lng: 121.0742,
  },
  {
    id: 10,
    image: "https://images.unsplash.com/photo-1663642956792-f559d1108c2c?w=400&h=260&fit=crop&auto=format",
    title: "Shared Living Space — 3 Roommates",
    location: "Pasay",
    address: "Libertad, Pasay, Metro Manila",
    price: 6000,
    rating: 4.75,
    reviews: 58,
    category: "Shared Living",
    verified: false,
    tags: ["Bills Incl.", "Wi-Fi", "Common Area"],
    lat: 14.5378,
    lng: 121.0014,
  },
  {
    id: 11,
    image: "https://images.unsplash.com/photo-1585128792103-0b591f96512e?w=400&h=260&fit=crop&auto=format",
    title: "Fully Furnished Executive Room",
    location: "Alabang",
    address: "Filinvest, Alabang, Muntinlupa",
    price: 22000,
    rating: 4.96,
    reviews: 18,
    category: "Furnished Room",
    verified: true,
    tags: ["Fully Furnished", "Parking", "Security"],
    lat: 14.4195,
    lng: 121.0409,
  },
  {
    id: 12,
    image: "https://images.unsplash.com/photo-1721739232537-c66523d1c14d?w=400&h=260&fit=crop&auto=format",
    title: "Affordable Room Near UST & DLSU",
    location: "Ermita, Manila",
    address: "Padre Faura St, Ermita, Manila",
    price: 3800,
    rating: 4.71,
    reviews: 422,
    category: "Boarding House",
    verified: false,
    tags: ["Students OK", "Wi-Fi", "Near Transit"],
    lat: 14.5791,
    lng: 120.9822,
  },
];

function createPriceIcon(price: number, location: string, active: boolean, hovered: boolean) {
  const priceInThousands = price / 1000;
  const label = `₱${Number.isInteger(priceInThousands) ? priceInThousands : priceInThousands.toFixed(1)}k`;
  const expanded = active || hovered;
  const width = expanded ? 154 : 76;
  const background = active ? "#2563EB" : "#FFFFFF";
  const foreground = active ? "#FFFFFF" : "#0F172A";
  const secondary = active ? "#DBEAFE" : "#64748B";
  const border = active ? "#2563EB" : hovered ? "#2563EB" : "#E2E8F0";

  return L.divIcon({
    className: "",
    html: `
      <div style="
        width:${width}px;
        display:flex;
        flex-direction:column;
        align-items:center;
        font-family:'DM Sans',sans-serif;
        cursor:pointer;
        transform:${active ? "translateY(-2px) scale(1.04)" : "translateY(0) scale(1)"};
        transition:all 180ms ease;
      ">
        <div style="
          width:100%;
          min-height:34px;
          display:flex;
          align-items:center;
          justify-content:center;
          gap:7px;
          background:${background};
          color:${foreground};
          border:2px solid ${border};
          border-radius:999px;
          padding:6px ${expanded ? "11px" : "9px"};
          white-space:nowrap;
          box-shadow:${active ? "0 0 0 3px rgba(255,255,255,.95),0 10px 24px rgba(37,99,235,.35)" : hovered ? "0 8px 20px rgba(15,23,42,.2)" : "0 3px 10px rgba(15,23,42,.16)"};
        ">
          <span style="font-size:13px;font-weight:800;letter-spacing:-.2px;">${label}</span>
          ${expanded ? `<span style="width:1px;height:14px;background:${active ? "rgba(255,255,255,.3)" : "#E2E8F0"};"></span><span style="max-width:88px;overflow:hidden;text-overflow:ellipsis;font-size:11px;font-weight:600;color:${secondary};">${location}</span>` : ""}
        </div>
        <div style="
          width:10px;
          height:10px;
          margin-top:-6px;
          background:${background};
          border-right:2px solid ${border};
          border-bottom:2px solid ${border};
          transform:rotate(45deg);
          box-shadow:3px 3px 5px rgba(15,23,42,.04);
        "></div>
        ${active ? `<div style="width:7px;height:7px;margin-top:3px;border-radius:999px;background:#2563EB;box-shadow:0 0 0 4px rgba(37,99,235,.18);"></div>` : ""}
      </div>
    `,
    iconSize: [width, active ? 52 : 42],
    iconAnchor: [width / 2, active ? 52 : 42],
    popupAnchor: [0, active ? -54 : -44],
  });
}

function FlyToMarker({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 15, { duration: 0.8 });
  }, [lat, lng, map]);
  return null;
}

function StarIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-3 h-3 fill-current inline-block" aria-hidden="true">
      <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0z" />
    </svg>
  );
}

export default function MapView() {
  const navigate = useNavigate();
  const [active, setActive] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  const activeListing = LISTINGS.find((l) => l.id === active) ?? null;

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Navbar */}
      <header className="shrink-0 bg-white border-b border-gray-200 px-6 h-16 flex items-center justify-between gap-4 z-[1000]">
        <button onClick={() => navigate("/listings")} className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
            <svg viewBox="0 0 32 32" className="w-4 h-4 fill-white" aria-hidden="true">
              <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
            </svg>
          </div>
          <span className="font-bold text-lg text-blue-600 tracking-tight">BoardMate</span>
        </button>

        <div className="flex items-center border border-gray-200 rounded-full shadow-sm hover:shadow-md transition-shadow cursor-pointer">
          <button className="px-4 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-100 rounded-full transition-colors whitespace-nowrap">
            Metro Manila
          </button>
          <span className="w-px h-4 bg-gray-300" />
          <button className="px-4 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-100 rounded-full transition-colors whitespace-nowrap">
            Room Type
          </button>
          <span className="w-px h-4 bg-gray-300" />
          <div className="flex items-center gap-2 pl-3 pr-2">
            <span className="text-sm text-gray-400">Budget</span>
            <button className="bg-blue-600 rounded-full p-1.5 hover:bg-blue-700 transition-colors">
              <svg viewBox="0 0 32 32" className="w-3.5 h-3.5 fill-white" aria-hidden="true">
                <path d="M13 24a11 11 0 1 0 0-22 11 11 0 0 0 0 22zm16.071 3.515l-5.656-5.656a13 13 0 1 1 1.414-1.414l5.656 5.656a1 1 0 0 1-1.414 1.414z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/listings")}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-700 border border-gray-300 px-4 py-2 rounded-full hover:border-blue-400 hover:bg-blue-50 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            Show list
          </button>
          <button
            onClick={() => navigate("/login")}
            className="border border-gray-300 rounded-full flex items-center gap-2 px-3 py-2 hover:shadow-md transition-shadow"
          >
            <svg viewBox="0 0 32 32" className="w-4 h-4 fill-gray-500" aria-hidden="true">
              <path d="M2 7h28v2H2zm0 8h28v2H2zm0 8h28v2H2z" />
            </svg>
            <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
              <svg viewBox="0 0 32 32" className="w-3.5 h-3.5 fill-white" aria-hidden="true">
                <path d="M16 .995C7.716.995 1 7.71 1 16c0 8.284 6.716 14.999 15 15 8.285 0 15-6.715 15-15C31 7.71 24.285.995 16 .995zm0 5.005a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 22c-3.624 0-6.837-1.575-9.07-4.082A12.963 12.963 0 0 1 3 17c0-.195.01-.388.017-.58C5.232 16.607 7.74 17 10 17s4.768-.393 6.983-.58c2.214.187 4.721.58 6.983.58s4.768-.393 6.983-.58C31.99 16.612 32 16.805 32 17a12.963 12.963 0 0 1-3.93 5.918A12.964 12.964 0 0 1 16 23z" />
              </svg>
            </div>
          </button>
        </div>
      </header>

      {/* Map + Sidebar */}
      <div className="flex flex-col-reverse md:flex-row flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="md:w-[400px] shrink-0 overflow-y-auto bg-white border-t md:border-t-0 md:border-r border-gray-200 h-[45vh] md:h-auto">
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="text-sm text-gray-500">
              <span className="font-semibold text-gray-900">{LISTINGS.length} spaces</span> in Metro Manila
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {LISTINGS.map((listing) => (
              <button
                key={listing.id}
                onClick={() => setActive(listing.id === active ? null : listing.id)}
                onMouseEnter={() => setHovered(listing.id)}
                onMouseLeave={() => setHovered(null)}
                className={`w-full text-left flex gap-3 p-4 transition-colors ${
                  active === listing.id
                    ? "bg-blue-50 border-l-4 border-blue-600"
                    : hovered === listing.id
                    ? "bg-gray-50"
                    : ""
                }`}
              >
                <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-blue-50">
                  <img
                    src={listing.image}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-start justify-between gap-1">
                    <p className="text-sm font-semibold text-gray-900 line-clamp-1">{listing.title}</p>
                    {listing.verified && (
                      <span className="shrink-0 w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
                        <svg viewBox="0 0 20 20" className="w-2.5 h-2.5 fill-white" aria-hidden="true">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 0 1 0 1.414l-8 8a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 12.586l7.293-7.293a1 1 0 0 1 1.414 0z" clipRule="evenodd" />
                        </svg>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">{listing.address}</p>
                  <span className="inline-block text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-100 font-medium">
                    {listing.category}
                  </span>
                  <div className="flex items-center justify-between pt-0.5">
                    <p className="text-sm font-bold text-gray-900">
                      ₱{listing.price.toLocaleString()}<span className="text-gray-400 font-normal text-xs">/mo</span>
                    </p>
                    <span className="flex items-center gap-1 text-xs text-gray-600">
                      <StarIcon /> {listing.rating} <span className="text-gray-400">({listing.reviews})</span>
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 relative h-[55vh] md:h-auto">
          <MapContainer
            center={[14.5995, 120.9842]}
            zoom={12}
            className="w-full h-full"
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {activeListing && (
              <FlyToMarker lat={activeListing.lat} lng={activeListing.lng} />
            )}

            {LISTINGS.map((listing) => (
              <Marker
                key={listing.id}
                position={[listing.lat, listing.lng]}
                icon={createPriceIcon(listing.price, listing.location, active === listing.id, hovered === listing.id)}
                zIndexOffset={active === listing.id ? 1000 : hovered === listing.id ? 500 : 0}
                eventHandlers={{
                  click: () => setActive(listing.id === active ? null : listing.id),
                  mouseover: () => setHovered(listing.id),
                  mouseout: () => setHovered(null),
                }}
              >
                <Popup>
                  <div className="w-56 font-sans">
                    <img
                      src={listing.image}
                      alt={listing.title}
                      className="w-full h-32 object-cover rounded-lg mb-2"
                    />
                    <p className="font-bold text-gray-900 text-sm leading-tight mb-0.5">{listing.title}</p>
                    <p className="text-xs text-gray-500 mb-1">{listing.address}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-blue-600">₱{listing.price.toLocaleString()}<span className="text-gray-400 font-normal text-xs">/mo</span></p>
                      <span className="text-xs text-gray-600 flex items-center gap-0.5">
                        <StarIcon /> {listing.rating}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {listing.tags.map((t) => (
                        <span key={t} className="text-xs bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-full border border-blue-100">{t}</span>
                      ))}
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          <div className="absolute top-4 left-4 z-[1000] bg-white/95 backdrop-blur border border-gray-200 rounded-xl shadow-md px-3 py-2 pointer-events-none">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Map prices</p>
            <p className="text-xs font-bold text-gray-800 mt-0.5">Monthly rent in Philippine Peso</p>
          </div>

          {/* Zoom controls */}
          <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-1">
            <button
              onClick={() => {
                const map = document.querySelector(".leaflet-container") as any;
                map?._leaflet_map?.zoomIn();
              }}
              className="w-9 h-9 bg-white rounded-lg shadow-md border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50 font-bold text-lg"
            >+</button>
            <button
              onClick={() => {
                const map = document.querySelector(".leaflet-container") as any;
                map?._leaflet_map?.zoomOut();
              }}
              className="w-9 h-9 bg-white rounded-lg shadow-md border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50 font-bold text-lg"
            >−</button>
          </div>

          {/* Active listing card overlay — desktop only */}
          {activeListing && (
            <div className="hidden md:block absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000] w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-[fadeUp_0.2s_ease]">
              <div className="relative">
                <img src={activeListing.image} alt={activeListing.title} className="w-full h-36 object-cover" />
                <button
                  onClick={() => setActive(null)}
                  className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow text-gray-500 hover:text-gray-900"
                >
                  <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 0 1 1.414 0L10 8.586l4.293-4.293a1 1 0 1 1 1.414 1.414L11.414 10l4.293 4.293a1 1 0 0 1-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 0 1-1.414-1.414L8.586 10 4.293 5.707a1 1 0 0 1 0-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
                {activeListing.verified && (
                  <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <svg viewBox="0 0 20 20" className="w-3 h-3 fill-white" aria-hidden="true">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 0 1 0 1.414l-8 8a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 1.414-1.414L8 12.586l7.293-7.293a1 1 0 0 1 1.414 0z" clipRule="evenodd" />
                    </svg>
                    Verified
                  </div>
                )}
              </div>
              <div className="p-4 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-gray-900 text-sm leading-snug">{activeListing.title}</p>
                  <span className="flex items-center gap-0.5 text-sm text-gray-700 shrink-0">
                    <StarIcon /> {activeListing.rating}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{activeListing.address}</p>
                <div className="flex items-center justify-between pt-1">
                  <p className="text-base font-bold text-blue-600">
                    ₱{activeListing.price.toLocaleString()}<span className="text-gray-400 font-normal text-xs">/mo</span>
                  </p>
                  <button className="bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
                    View details
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
