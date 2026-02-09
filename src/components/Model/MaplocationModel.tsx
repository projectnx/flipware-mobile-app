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
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-[9999]">
      <div
        className={`bg-white rounded-2xl shadow-2xl w-full max-w-5xl
           h-screen md:h-[90%] relative flex flex-col overflow-hidden
           transform transition-all duration-300
           ${isOpen ? "translate-y-0 opacity-100 scale-100" : "translate-y-full opacity-0 scale-95"}
           md:${isOpen ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-600" /> Select Location
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Floating Search Bar */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[1000] w-[60%] md:w-[60%]">
          <div className="bg-white flex items-center shadow-lg rounded-full px-3 py-2">
            <Search className="h-5 w-5 text-gray-500 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a place"
              className="ml-2 flex-1 outline-none text-gray-700 text-sm sm:text-base dark:bg-gray-800"
            />
          </div>

          {/* Search Results */}
          {results.length > 0 && (
            <ul className="absolute mt-2 w-full bg-white rounded-lg shadow-lg max-h-60 overflow-y-auto text-sm sm:text-base">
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
        <div className="flex-1 w-full relative">
          <MapContainer
            center={position}
            zoom={11}
            style={{ height: "100%", width: "100%" }}
            whenCreated={(map) => (mapRef.current = map)}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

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
            className="absolute top-4 right-4 z-[1001] bg-white p-2 rounded-full shadow-md hover:bg-gray-100"
            title="Use My Location"
          >
            <LocateFixed className="h-5 w-5 text-blue-600" />
          </button>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 p-4 border-t bg-white">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 w-full sm:w-auto dark:bg-gray-600 dark:hover:bg-gray-700 dark:text-white"
          >
            Cancel
          </button>
          <button
            onClick={() => onSelect(position)}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 w-full sm:w-auto"
          >
            Confirm Location
          </button>
        </div>
      </div>

      {/* ✅ Custom Location Permission Modal */}
      {showLocationConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[10000]">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900">
              Allow Location Access?
            </h3>
            <p className="text-sm text-gray-600 mt-2">
              We will use your current location to set the marker on the map.
            </p>

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setShowLocationConfirm(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={confirmMyLocation}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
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
