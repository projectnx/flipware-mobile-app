import { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  Tooltip,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, X } from "lucide-react";

// ✅ Recenter + Auto Zoom to circle
function RecenterMap({ lat, lng, radius }) {
  const map = useMap();

  useEffect(() => {
    if (lat && lng) {
      const center = L.latLng(lat, lng);
      const bounds = center.toBounds(radius * 2); // create bounds around circle
      map.fitBounds(bounds, { padding: [50, 50] }); // zoom & center
    }
  }, [lat, lng, radius, map]);

  return null;
}

function MapRefBinder({ mapRef }) {
  const map = useMap();
  useEffect(() => {
    mapRef.current = map;
  }, [map, mapRef]);
  return null;
}

export default function ViewLocationModal({
  isOpen,
  onClose,
  latitude,
  longitude,
  serviceRadius ,
}) {
  const mapRef = useRef(null);
  const [address, setAddress] = useState("");

  // ✅ Google-like marker
  const customIcon = L.icon({
    iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
    iconSize: [38, 38],
    iconAnchor: [19, 38],
  });

  // ✅ Reverse geocode
  useEffect(() => {
    if (latitude && longitude) {
      const fetchAddress = async () => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          setAddress(data?.display_name || `Lat: ${latitude}, Lng: ${longitude}`);
        } catch (err) {
          setAddress(`Lat: ${latitude}, Lng: ${longitude}`);
        }
      };
      fetchAddress();
    }
  }, [latitude, longitude]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
      <div
        className="relative flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl transition-all dark:bg-gray-950 sm:h-[85vh] sm:rounded-3xl"
      >
        {/* Header */}
        <div className="border-b border-gray-100 bg-white px-4 pb-3 pt-2 dark:border-gray-800 dark:bg-gray-950 sm:p-4">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
          <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-600" /> View Location
          </h2>
          <button
            onClick={onClose}
            aria-label="Close location view"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-200"
          >
            <X className="h-6 w-6" />
          </button>
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 w-full relative z-0 isolate overflow-hidden">
          <MapContainer
            center={[Number(latitude), Number(longitude)]}
            zoom={13} // initial zoom (will auto-adjust anyway)
            style={{ height: "100%", width: "100%" }}

          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapRefBinder mapRef={mapRef} />

            <Marker
              position={[Number(latitude), Number(longitude)]}
              icon={customIcon}
            >
              <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                {address || "Fetching address..."}
              </Tooltip>
            </Marker>

            <Circle
              center={[Number(latitude), Number(longitude)]}
              radius={Number(serviceRadius)}
              pathOptions={{
                color: "#2563EB",
                weight: 1,
                fillColor: "#2563EB",
                fillOpacity: 0.15,
              }}
            />

            {/* ✅ Auto center + zoom to circle */}
            <RecenterMap
              lat={Number(latitude)}
              lng={Number(longitude)}
              radius={Number(serviceRadius)}
            />
          </MapContainer>
        </div>

        {/* Visible Address Bar for Mobile */}
        <div className="border-t border-gray-100 bg-gray-50 px-4 py-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-xs font-medium text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
          {address || "Fetching address..."}
        </div>
      </div>
    </div>
  );
}
