import { useState, useRef, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  useMap,
  useMapEvents,
  Tooltip,
} from "react-leaflet";
import L from "leaflet";
import { OpenStreetMapProvider } from "leaflet-geosearch";
import "leaflet/dist/leaflet.css";
import { Search, MapPin, X, LocateFixed } from "lucide-react";

// ✅ Recenter helper function
function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true });
  }, [lat, lng]);
  return null;
}

// ✅ Clickable map (set marker on click)
function ClickHandler({ setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

function MapRefBinder({ mapRef }) {
  const map = useMap();
  useEffect(() => {
    mapRef.current = map;
  }, [map, mapRef]);
  return null;
}

export default function LocationPickerModal({
  isOpen,
  onClose,
  onSelect,
  defaultCenter = [0, 0],
  serviceRadius = 1000,
}) {
  const [position, setPosition] = useState([0, 0]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [address, setAddress] = useState("");
  const [showLocationConfirm, setShowLocationConfirm] = useState(false);
  const [locationConfirmed, setLocationConfirmed] = useState(false); // ✅ track first confirmation
  const mapRef = useRef(null);
  const searchTimeout = useRef(null);

  // ✅ Google-like marker
  const customIcon = L.icon({
    iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
    iconSize: [38, 38],
    iconAnchor: [19, 38],
  });

  // ✅ Auto-detect location when modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
        },
        () => {
          setPosition(defaultCenter); // fallback if denied
        }
      );
    } else {
      setPosition(defaultCenter);
    }
  }, [isOpen]);

 useEffect(() => {
  if (!query) {
    setResults([]);
    return;
  }

  if (searchTimeout.current) {
    clearTimeout(searchTimeout.current);
  }

  searchTimeout.current = setTimeout(async () => {
    try {
      const res = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}`
      );

      const data = await res.json();

      const formatted = data.features.map((item) => ({
        label: item.properties.name,
        x: item.geometry.coordinates[0], // lon
        y: item.geometry.coordinates[1], // lat
      }));

      setResults(formatted);
    } catch (err) {
      console.error("Search failed", err);
      setResults([]);
    }
  }, 400);

  return () => clearTimeout(searchTimeout.current);
}, [query]);


  // ✅ Reverse geocode function
const fetchAddress = async (lat, lng) => {
  try {
    const response = await fetch(
      `https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}`
    );

    const data = await response.json();

    const place = data?.features?.[0]?.properties;

    if (place) {
      const addressParts = [
        place.name,
        place.city,
        place.state,
        place.country,
      ].filter(Boolean);

      setAddress(addressParts.join(", "));
    } else {
      setAddress(`Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`);
    }
  } catch (err) {
    setAddress(`Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`);
  }
};


  // ✅ Trigger reverse geocode when position changes
  useEffect(() => {
    if (position) {
      fetchAddress(position[0], position[1]);
    }
  }, [position]);

  // ✅ "My Location" button click handler
  const handleMyLocationClick = () => {
    // If already confirmed once OR lat/long available → skip modal
    if (locationConfirmed || (position[0] !== 0 && position[1] !== 0)) {
      confirmMyLocation();
    } else {
      setShowLocationConfirm(true);
    }
  };

  // ✅ Confirm location (fetch current)
  const confirmMyLocation = () => {
    setShowLocationConfirm(false);
    setLocationConfirmed(true); // ✅ only once
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
          if (mapRef.current) {
            mapRef.current.setView([latitude, longitude], 15);
          }
        },
        () => {
          alert("Unable to fetch location. Please enable GPS.");
        }
      );
    } else {
      alert("Geolocation not supported in this browser.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
      <div
        className={`relative flex h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl dark:bg-gray-950 sm:h-[90vh] sm:rounded-3xl
           transform transition-all duration-300
           ${isOpen ? "translate-y-0 opacity-100 scale-100" : "translate-y-full opacity-0 scale-95"}
           md:${isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
      >
        {/* Header */}
        <div className="border-b border-gray-100 bg-white px-4 pb-3 pt-2 dark:border-gray-800 dark:bg-gray-950 sm:p-4">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
          <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-600" /> Select Location
          </h2>
          <button
            onClick={onClose}
            aria-label="Close location picker"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-200"
          >
            <X className="h-6 w-6" />
          </button>
          </div>
        </div>

        {/* Floating Search Bar */}
        <div className="absolute left-3 right-3 top-[76px] z-[1000] sm:left-1/2 sm:right-auto sm:w-[60%] sm:-translate-x-1/2">
          <div className="flex h-12 items-center rounded-2xl bg-white px-3 shadow-lg dark:bg-gray-900">
            <Search className="h-5 w-5 text-gray-500 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a place"
              className="ml-2 flex-1 bg-transparent outline-none text-gray-700 text-sm sm:text-base dark:text-white dark:placeholder:text-gray-400"
            />
          </div>

          {/* Search Results */}
          {results.length > 0 && (
            <ul className="absolute mt-2 w-full bg-white dark:bg-gray-900 dark:text-gray-100 rounded-lg shadow-lg max-h-60 overflow-y-auto text-sm sm:text-base">
              {results.map((r, idx) => (
                <li
                  key={idx}
                  onClick={() => {
                    setPosition([r.y, r.x]);
                    setResults([]);
                    setQuery(r.label);
                    if (mapRef.current) {
                      mapRef.current.setView([r.y, r.x], 15);
                    }
                  }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                >
                  {r.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Map */}
        <div className="flex-1 w-full relative z-0 isolate overflow-hidden">
          <MapContainer
            center={position}
            zoom={11}
            style={{ height: "100%", width: "100%" }}

          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapRefBinder mapRef={mapRef} />

            <Marker
              position={position}
              draggable
              icon={customIcon}
              eventHandlers={{
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng();
                  setPosition([lat, lng]);
                },
              }}
            >
              {/* ✅ Tooltip shows location name or lat/lng */}
              <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                {address || "Fetching address..."}
              </Tooltip>
            </Marker>

            <Circle
              center={position}
              radius={serviceRadius}
              pathOptions={{
                color: "#2563EB",
                weight: 1,
                fillColor: "#2563EB",
                fillOpacity: 0.15,
              }}
            />
            <RecenterMap lat={position[0]} lng={position[1]} />
            <ClickHandler setPosition={setPosition} />
          </MapContainer>

          {/* My Location Button */}
          <button
            onClick={handleMyLocationClick}
            className="absolute bottom-4 right-4 z-[1001] flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md active:scale-95 dark:bg-gray-900"
            title="Use My Location"
          >
            <LocateFixed className="h-5 w-5 text-blue-600" />
          </button>
        </div>

        {/* Visible Address Pill for Touch Devices */}
        {address && (
          <div className="border-t border-gray-100 bg-blue-50/70 px-4 py-2 text-xs font-medium text-blue-900 dark:border-gray-800 dark:bg-blue-950/40 dark:text-blue-200 truncate">
            {address}
          </div>
        )}

        {/* Footer */}
        <div className="flex gap-3 border-t border-gray-100 bg-white p-4 dark:border-gray-800 dark:bg-gray-950 sm:justify-end">
          <button
            onClick={onClose}
            className="h-12 flex-1 rounded-2xl bg-gray-100 px-4 font-semibold text-gray-700 sm:h-11 sm:flex-none dark:bg-gray-800 dark:text-white"
          >
            Cancel
          </button>
          <button
            onClick={() => onSelect(position)}
            className="h-12 flex-1 rounded-2xl bg-blue-600 px-4 font-semibold text-white sm:h-11 sm:flex-none"
          >
            Confirm Location
          </button>
        </div>
      </div>

      {/* ✅ Custom Location Permission Modal */}
      {showLocationConfirm && (
        <div className="fixed inset-0 z-[10000] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-sm rounded-t-[28px] bg-white p-5 shadow-xl sm:rounded-3xl">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-gray-300 sm:hidden" />
            <h3 className="text-lg font-semibold text-gray-900">
              Allow Location Access?
            </h3>
            <p className="text-sm text-gray-600 mt-2">
              We will use your current location to set the marker on the map.
            </p>

            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setShowLocationConfirm(false)}
                className="h-12 flex-1 rounded-2xl bg-gray-100 px-4 font-semibold text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={confirmMyLocation}
                className="h-12 flex-1 rounded-2xl bg-blue-600 px-4 font-semibold text-white"
              >
                Allow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
