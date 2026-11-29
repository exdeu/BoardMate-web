import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { LeafletEvent, Marker as LeafletMarker } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  PIN_ICON,
  ensureDefaultMarkerIcon,
  formatCoordinates,
  getCoordinates,
  googleMapsUrl,
  METRO_MANILA_CENTER,
  type Coordinates,
  type LatLngTuple,
} from "../lib/map";

ensureDefaultMarkerIcon();

type FocusRequest = Coordinates & { request: number };

type LocationPickerProps = {
  latitude?: number | null;
  longitude?: number | null;
  onChange?: (coords: Coordinates | null) => void;
  center?: LatLngTuple;
  readOnly?: boolean;
  compact?: boolean;
  popupContent?: ReactNode;
  openPopup?: boolean;
  className?: string;
};

function MapController({ coords, center, focus }: { coords: Coordinates | null; center?: LatLngTuple; focus: FocusRequest | null }) {
  const map = useMap();
  const centerLat = center?.[0];
  const centerLng = center?.[1];
  const focusRequest = focus?.request;

  useEffect(() => {
    if (!coords && centerLat !== undefined && centerLng !== undefined) {
      map.flyTo([centerLat, centerLng], 13, { duration: 0.4 });
    }
  }, [centerLat, centerLng, coords === null, map]);

  useEffect(() => {
    if (!focus) return;
    map.flyTo([focus.lat, focus.lng], 16, { duration: 0.6 });
  }, [focusRequest, map]);

  return null;
}

function MapClickHandler({ onPick }: { onPick: (coords: Coordinates) => void }) {
  useMapEvents({
    click(event) {
      onPick({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

export default function LocationPicker({ latitude, longitude, onChange, center, readOnly = false, compact = false, popupContent, openPopup = false, className = "" }: LocationPickerProps) {
  const coords = getCoordinates(latitude, longitude);
  const [focus, setFocus] = useState<FocusRequest | null>(null);
  const [geoError, setGeoError] = useState("");
  const [locating, setLocating] = useState(false);
  const markerRef = useRef<LeafletMarker | null>(null);

  const initialCenter: LatLngTuple = coords ? [coords.lat, coords.lng] : center ?? METRO_MANILA_CENTER;

  useEffect(() => {
    if (!openPopup || !popupContent) return;
    const frame = window.requestAnimationFrame(() => markerRef.current?.openPopup());
    return () => window.cancelAnimationFrame(frame);
  }, [openPopup, !!popupContent, coords?.lat, coords?.lng]);

  function pick(next: Coordinates) {
    onChange?.({ lat: Number(next.lat.toFixed(6)), lng: Number(next.lng.toFixed(6)) });
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setGeoError("Your browser does not support location detection.");
      return;
    }
    setLocating(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next = { lat: position.coords.latitude, lng: position.coords.longitude };
        pick(next);
        setFocus({ ...next, request: Date.now() });
        setLocating(false);
      },
      () => {
        setGeoError("Could not detect your location. Check your browser permissions and try again.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {!readOnly && (
        <p className="text-xs text-gray-500 leading-relaxed">Zoom in to the street, then tap the exact spot or drag the pin to fine-tune it.</p>
      )}

      <div className={`relative z-0 ${compact ? "h-36 sm:h-44" : "h-64 sm:h-72"} rounded-xl overflow-hidden border border-gray-200 ${readOnly ? "" : "cursor-crosshair"}`}>
        <MapContainer
          center={initialCenter}
          zoom={coords ? 17 : 13}
          className="w-full h-full"
          scrollWheelZoom={!readOnly}
          dragging={!readOnly}
          doubleClickZoom={!readOnly}
          attributionControl={!compact}
        >
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapController coords={coords} center={center} focus={focus} />
          {!readOnly && <MapClickHandler onPick={pick} />}
          {coords && (
            <Marker
              ref={markerRef}
              position={[coords.lat, coords.lng]}
              icon={PIN_ICON}
              draggable={!readOnly}
              eventHandlers={
                readOnly
                  ? undefined
                  : {
                      dragend: (event: LeafletEvent) => {
                        const latlng = (event.target as LeafletMarker).getLatLng();
                        pick({ lat: latlng.lat, lng: latlng.lng });
                      },
                    }
              }
            >
              {popupContent && <Popup keepInView>{popupContent}</Popup>}
            </Marker>
          )}
        </MapContainer>
      </div>

      {!compact && (
        coords ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Pin set · {formatCoordinates(coords)}
            </span>
            {readOnly ? (
              <a href={googleMapsUrl(coords)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-blue-600 hover:text-blue-700">Open in Google Maps ↗</a>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={useMyLocation} disabled={locating} className="text-xs font-semibold text-blue-600 border border-blue-200 px-2.5 py-1 rounded-lg hover:bg-blue-50 disabled:opacity-50 transition-colors">
                  {locating ? "Locating…" : "Use my location"}
                </button>
                <button type="button" onClick={() => { setFocus(null); setGeoError(""); onChange?.(null); }} className="text-xs font-semibold text-gray-600 border border-gray-200 px-2.5 py-1 rounded-lg hover:bg-gray-50 transition-colors">
                  Clear pin
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">No pin set yet</span>
            {!readOnly && (
              <button type="button" onClick={useMyLocation} disabled={locating} className="text-xs font-semibold text-blue-600 border border-blue-200 px-2.5 py-1 rounded-lg hover:bg-blue-50 disabled:opacity-50 transition-colors">
                {locating ? "Locating…" : "Use my current location"}
              </button>
            )}
          </div>
        )
      )}

      {geoError && <p className="text-xs text-red-600">{geoError}</p>}
    </div>
  );
}
