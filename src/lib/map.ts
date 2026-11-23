import L from "leaflet";

export type Coordinates = { lat: number; lng: number };
export type LatLngTuple = [number, number];

export const METRO_MANILA_CENTER: LatLngTuple = [14.5995, 120.9842];

/** Rough centers used only to position the picker before a pin is dropped. */
export const CITY_CENTERS: Record<string, LatLngTuple> = {
  Makati: [14.5547, 121.0244],
  "Taguig (BGC)": [14.5456, 121.0508],
  Pasig: [14.5764, 121.0851],
  Mandaluyong: [14.5794, 121.0359],
  "San Juan": [14.6015, 121.0355],
  "Quezon City": [14.676, 121.0437],
  Manila: [14.5995, 120.9842],
  Pasay: [14.5378, 121.0014],
  "Parañaque": [14.427, 121.124],
  "Las Piñas": [14.4329, 120.9822],
  Muntinlupa: [14.3966, 121.039],
  Marikina: [14.6507, 121.1029],
  Caloocan: [14.7561, 120.9402],
  Malabon: [14.664, 120.948],
  Navotas: [14.667, 120.943],
};

export function getCoordinates(latitude?: number | null, longitude?: number | null): Coordinates | null {
  if (typeof latitude !== "number" || typeof longitude !== "number") return null;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;
  return { lat: latitude, lng: longitude };
}

export function formatCoordinates({ lat, lng }: Coordinates): string {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}

export function googleMapsUrl({ lat, lng }: Coordinates): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

let markerIconConfigured = false;

export function ensureDefaultMarkerIcon() {
  if (markerIconConfigured) return;
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
  markerIconConfigured = true;
}

export const PIN_ICON = L.divIcon({
  className: "",
  html: `
    <div style="position:relative;width:34px;height:44px;filter:drop-shadow(0 4px 6px rgba(15,23,42,.35));">
      <div style="position:absolute;left:0;top:0;width:34px;height:34px;box-sizing:border-box;border:3px solid #fff;border-radius:50% 50% 50% 0;background:#2563eb;transform:rotate(-45deg);"></div>
      <div style="position:absolute;left:10px;top:10px;width:14px;height:14px;border-radius:50%;background:#fff;"></div>
    </div>
  `,
  iconSize: [34, 44],
  iconAnchor: [17, 44],
  popupAnchor: [0, -40],
});
