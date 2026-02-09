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
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-[9999]">
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-screen md:h-[85%] 
        relative flex flex-col overflow-hidden transition-all"
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-600" /> View Location
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Map */}
        <div className="flex-1 w-full relative">
          <MapContainer
            center={[Number(latitude), Number(longitude)]}
            zoom={13} // initial zoom (will auto-adjust anyway)
            style={{ height: "100%", width: "100%" }}
            whenCreated={(map) => (mapRef.current = map)}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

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
      </div>
    </div>
  );
}
