import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router"
import BottomNav from "../components/BottomNav"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { api, type Listing } from "../lib/api"
import { isPubliclyVerified } from "../lib/verification"
import {
  ensureDefaultMarkerIcon,
  formatCoordinates,
  getCoordinates,
  type Coordinates,
} from "../lib/map"

ensureDefaultMarkerIcon()

type MapListing = {
  id: number
  image: string
  title: string
  location: string
  address: string
  price: number
  rating: number
  reviews: number
  category: string
  verified: boolean
  tags: string[]
  lat: number
  lng: number
}

function toMapListing(l: Listing, coords: Coordinates): MapListing {
  return {
    id: l.id,
    image:
      l.photos?.[0] ??
      "https://images.unsplash.com/photo-1721521906533-7d763cbcd0a4?w=400&h=260&fit=crop&auto=format",
    title: l.title,
    location: l.location.split(",")[0] ?? l.location,
    address: l.location,
    price: Number(l.price ?? 0),
    rating: l.rating ?? 0,
    reviews: l.reviewsCount ?? 0,
    category: l.category,
    verified: isPubliclyVerified(l),
    tags: l.tags ?? [],
    lat: coords.lat,
    lng: coords.lng,
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] as string,
  )
}

function createPriceIcon(
  price: number,
  location: string,
  active: boolean,
  hovered: boolean,
) {
  const priceInThousands = price / 1000
  const label = `₱${
    Number.isInteger(priceInThousands)
      ? priceInThousands
      : priceInThousands.toFixed(1)
  }k`
  const expanded = active || hovered
  const width = expanded ? 154 : 76
  const background = active ? "#2563EB" : "#FFFFFF"
  const foreground = active ? "#FFFFFF" : "#0F172A"
  const secondary = active ? "#DBEAFE" : "#64748B"
  const border = active ? "#2563EB" : hovered ? "#2563EB" : "#E2E8F0"

  return L.divIcon({
    className: "",
    html: `
      <div style="width:${width}px;display:flex;flex-direction:column;align-items:center;font-family:'DM Sans',sans-serif;cursor:pointer;transform:${
        active ? "translateY(-2px) scale(1.04)" : "translateY(0) scale(1)"
      };transition:all 180ms ease;">
        <div style="width:100%;min-height:34px;display:flex;align-items:center;justify-content:center;gap:7px;background:${background};color:${foreground};border:2px solid ${border};border-radius:999px;padding:6px ${
          expanded ? "11px" : "9px"
        };white-space:nowrap;box-shadow:${
          active
            ? "0 0 0 3px rgba(255,255,255,.95),0 10px 24px rgba(37,99,235,.35)"
            : hovered
              ? "0 8px 20px rgba(15,23,42,.2)"
              : "0 3px 10px rgba(15,23,42,.16)"
        };">
          <span style="font-size:13px;font-weight:800;letter-spacing:-.2px;">${label}</span>
          ${
            expanded
              ? `<span style="width:1px;height:14px;background:${
                  active ? "rgba(255,255,255,.3)" : "#E2E8F0"
                };"></span><span style="max-width:88px;overflow:hidden;text-overflow:ellipsis;font-size:11px;font-weight:600;color:${secondary};">${escapeHtml(location)}</span>`
              : ""
          }
        </div>
        <div style="width:10px;height:10px;margin-top:-6px;background:${background};border-right:2px solid ${border};border-bottom:2px solid ${border};transform:rotate(45deg);box-shadow:3px 3px 5px rgba(15,23,42,.04);"></div>
      </div>
    `,
    iconSize: [width, 42],
    iconAnchor: [width / 2, 42],
    popupAnchor: [0, -44],
  })
}

function FocusActiveMarker({
  listing,
  marker,
  request,
}: {
  listing: MapListing
  marker: L.Marker | null
  request: number
}) {
  const map = useMap()
  useEffect(() => {
    if (!marker) return
    map.stop()
    map.closePopup()
    const zoom = 14
    const markerPoint = map.project([listing.lat, listing.lng], zoom)
    const balancedCenter = map.unproject(
      markerPoint.subtract([0, map.getSize().y * 0.18]),
      zoom,
    )
    map.flyTo(balancedCenter, zoom, { duration: 0.7 })
    marker.openPopup()
  }, [listing, map, marker, request])
  return null
}

function ResizeMap({ sidebarVisible }: { sidebarVisible: boolean }) {
  const map = useMap()
  useEffect(() => {
    const frame = window.requestAnimationFrame(() =>
      map.invalidateSize({ pan: false }),
    )
    return () => window.cancelAnimationFrame(frame)
  }, [map, sidebarVisible])
  return null
}

function FitVisibleListings({ listings }: { listings: MapListing[] }) {
  const map = useMap()
  const listingKey = listings.map((listing) => listing.id).join(",")
  useEffect(() => {
    if (listings.length === 0) return
    if (listings.length === 1) {
      map.flyTo([listings[0].lat, listings[0].lng], 14, { duration: 0.6 })
      return
    }
    const bounds = L.latLngBounds(
      listings.map((listing) => [listing.lat, listing.lng] as [number, number]),
    )
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 })
  }, [listingKey, map])
  return null
}

function StarIcon() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="w-3 h-3 fill-current inline-block"
      aria-hidden="true"
    >
      <path d="M15.094 1.579l-4.124 8.885-9.86 1.27a1 1 0 0 0-.542 1.736l7.293 6.565-1.965 9.852a1 1 0 0 0 1.483 1.061L16 25.951l8.625 4.997a1 1 0 0 0 1.483-1.061l-1.965-9.852 7.293-6.565a1 1 0 0 0-.542-1.736l-9.86-1.27-4.124-8.885a1 1 0 0 0-1.814 0z" />
    </svg>
  )
}

export default function MapView({
  embedded = false,
  listingIds,
}: {
  embedded?: boolean
  listingIds?: number[]
}) {
  const navigate = useNavigate()
  const [allListings, setAllListings] = useState<MapListing[]>([])
  const [active, setActive] = useState<number | null>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const [selectionRequest, setSelectionRequest] = useState(0)
  const [sidebarVisible, setSidebarVisible] = useState(true)
  const markerRefs = useRef<Record<number, L.Marker | null>>({})

  useEffect(() => {
    let activeReq = true
    api
      .getListings()
      .then((data) => {
        if (!activeReq) return
        setAllListings(
          data.flatMap((listing) => {
            const coords = getCoordinates(listing.latitude, listing.longitude)
            return coords ? [toMapListing(listing, coords)] : []
          }),
        )
      })
      .catch(() => {
        if (activeReq) setAllListings([])
      })
    return () => {
      activeReq = false
    }
  }, [])

  const visibleListings = listingIds
    ? allListings.filter((listing) => listingIds.includes(listing.id))
    : allListings
  const activeListing = visibleListings.find((l) => l.id === active) ?? null
  const selectListing = (id: number) => {
    setActive(id)
    setSelectionRequest((request) => request + 1)
  }

  return (
    <div
      className={`${
        embedded ? "h-full" : "h-dvh pb-16"
      } w-full min-h-0 flex flex-col overflow-hidden`}
    >
      {!embedded && (
        <header className="shrink-0 bg-white border-b border-gray-200 px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 z-[1000]">
          <button
            onClick={() => navigate("/listings")}
            className="flex items-center gap-2 shrink-0"
          >
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
              <svg
                viewBox="0 0 32 32"
                className="w-4 h-4 fill-white"
                aria-hidden="true"
              >
                <path d="M4 6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4H4V6zm0 6h24v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12zm6 4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2h-8z" />
              </svg>
            </div>
            <span className="font-bold text-lg text-blue-600 tracking-tight">
              BoardMate
            </span>
          </button>
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => navigate("/listings")}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-700 border border-gray-300 p-2 sm:px-4 sm:py-2 rounded-full hover:border-blue-400 hover:bg-blue-50 transition-colors"
            >
              <span className="hidden sm:inline">Show list</span>
              <span className="sm:hidden">List</span>
            </button>
          </div>
        </header>
      )}
      <div className="w-full flex flex-col-reverse md:flex-row flex-1 min-h-0 overflow-hidden">
        {sidebarVisible && (
          <div className="h-[42%] md:h-auto md:w-[360px] lg:w-[400px] shrink-0 overflow-y-auto overscroll-contain bg-white border-t md:border-t-0 md:border-r border-gray-200">
            <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-100 flex items-center justify-between gap-3 sticky top-0 bg-white z-10">
              <p className="text-sm text-gray-500">
                <span className="font-semibold text-gray-900">
                  {visibleListings.length} pinned spaces
                </span>{" "}
                in Metro Manila
              </p>
              <button
                onClick={() => setSidebarVisible(false)}
                className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-gray-500 border border-gray-200 px-2.5 py-1.5 rounded-lg hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                Hide
              </button>
            </div>
            <div className="divide-y divide-gray-100">
              {visibleListings.length === 0 && (
                <div className="px-5 py-10 text-center">
                  <p className="font-semibold text-gray-900 text-sm">
                    No pinned properties found
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Listings without an exact map pin are hidden. Owners can pin
                    their property when editing it.
                  </p>
                </div>
              )}
              {visibleListings.map((listing) => (
                <button
                  key={listing.id}
                  onClick={() => selectListing(listing.id)}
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
                    <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                      {listing.title}
                    </p>
                    <p className="text-xs text-gray-500">{listing.address}</p>
                    <span className="inline-block text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-100 font-medium">
                      {listing.category}
                    </span>
                    <div className="flex items-center justify-between pt-0.5">
                      <p className="text-sm font-bold text-gray-900">
                        ₱{listing.price.toLocaleString()}
                        <span className="text-gray-400 font-normal text-xs">
                          /mo
                        </span>
                      </p>
                      <span className="flex items-center gap-1 text-xs text-gray-600">
                        <StarIcon /> {listing.rating}{" "}
                        <span className="text-gray-400">
                          ({listing.reviews})
                        </span>
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
        <div
          className={`${
            sidebarVisible ? "h-[58%]" : "h-full"
          } w-full min-w-0 md:h-auto md:flex-1 shrink-0 md:shrink relative min-h-0`}
        >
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
            <ResizeMap sidebarVisible={sidebarVisible} />
            {listingIds && <FitVisibleListings listings={visibleListings} />}
            {activeListing && (
              <FocusActiveMarker
                listing={activeListing}
                marker={markerRefs.current[activeListing.id] ?? null}
                request={selectionRequest}
              />
            )}
            {visibleListings.map((listing) => (
              <Marker
                key={listing.id}
                ref={(marker) => {
                  markerRefs.current[listing.id] = marker
                }}
                position={[listing.lat, listing.lng]}
                icon={createPriceIcon(
                  listing.price,
                  listing.location,
                  active === listing.id,
                  hovered === listing.id,
                )}
                eventHandlers={{
                  click: () => selectListing(listing.id),
                  mouseover: () => setHovered(listing.id),
                  mouseout: () => setHovered(null),
                }}
              >
                <Popup autoPan={false}>
                  <div className="w-56 sm:w-64 font-sans">
                    <img
                      src={listing.image}
                      alt={listing.title}
                      className="w-full h-28 sm:h-36 object-cover rounded-lg mb-2"
                    />
                    <p className="font-bold text-gray-900 text-sm leading-tight">
                      {listing.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {listing.address}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1 font-mono">
                      {formatCoordinates({ lat: listing.lat, lng: listing.lng })}
                    </p>
                    <div className="flex items-center justify-between gap-3 mt-3 pt-3 border-t border-gray-100">
                      <p className="text-base font-bold text-blue-600">
                        ₱{listing.price.toLocaleString()}
                        <span className="text-gray-400 font-normal text-xs">
                          /mo
                        </span>
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/listing/${listing.id}`)
                        }}
                        className="bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
                      >
                        View details
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
          {!sidebarVisible && (
            <button
              onClick={() => setSidebarVisible(true)}
              className="absolute top-4 left-4 z-[1000] flex items-center gap-2 bg-white text-gray-800 border border-gray-200 rounded-xl shadow-md px-3 py-2 text-xs font-bold hover:text-blue-600 hover:border-blue-300 transition-colors"
            >
              Show listings
            </button>
          )}
        </div>
      </div>
      {!embedded && <BottomNav />}
    </div>
  )
}
