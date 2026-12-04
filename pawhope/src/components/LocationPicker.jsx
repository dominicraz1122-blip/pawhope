import { useCallback, useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [14.5995, 120.9842];
const DEFAULT_ZOOM = 12;
const PIN_ZOOM = 16;

const pinIcon = L.divIcon({
  className: "map-pin-wrapper",
  html: `<svg width="34" height="44" viewBox="0 0 34 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M17 2C8.716 2 2 8.716 2 17c0 11.25 15 25 15 25s15-13.75 15-25c0-8.284-6.716-15-15-15z" fill="#2e7d32" stroke="#ffffff" stroke-width="2.5"/>
    <circle cx="17" cy="17" r="6" fill="#ffffff"/>
  </svg>`,
  iconSize: [34, 44],
  iconAnchor: [17, 44],
  popupAnchor: [0, -40],
});

function formatCoordinates(lat, lng) {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

/** Interactive Leaflet map allowing users to click, drag, search, or use GPS to pin a location. */
function LocationPicker({ coordinates, locationText, onCoordinatesChange, onLocationTextChange }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const geocodeAbortRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const reverseGeocode = useCallback(
    async (lat, lng) => {
      geocodeAbortRef.current?.abort();
      const controller = new AbortController();
      geocodeAbortRef.current = controller;

      try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
          lat
        )}&lon=${encodeURIComponent(lng)}`;
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!response.ok) return;
        const data = await response.json();
        if (data?.display_name) {
          onLocationTextChange(data.display_name);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          onLocationTextChange(formatCoordinates(lat, lng));
        }
      }
    },
    [onLocationTextChange]
  );

  const placePin = useCallback(
    (lat, lng, options = {}) => {
      const { panToPin = false, zoom = null, shouldReverseGeocode = true } = options;
      const map = mapRef.current;
      if (!map) return;

      const roundedLat = Number(lat.toFixed(6));
      const roundedLng = Number(lng.toFixed(6));

      if (!markerRef.current) {
        const marker = L.marker([roundedLat, roundedLng], {
          icon: pinIcon,
          draggable: true,
        }).addTo(map);

        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          const dragLat = Number(pos.lat.toFixed(6));
          const dragLng = Number(pos.lng.toFixed(6));
          onCoordinatesChange({ lat: dragLat, lng: dragLng });
          setStatusMessage("");
          reverseGeocode(dragLat, dragLng);
        });

        markerRef.current = marker;
      } else {
        markerRef.current.setLatLng([roundedLat, roundedLng]);
      }

      if (panToPin) {
        map.setView([roundedLat, roundedLng], zoom ?? Math.max(map.getZoom(), PIN_ZOOM));
      }

      onCoordinatesChange({ lat: roundedLat, lng: roundedLng });
      setStatusMessage("");

      if (shouldReverseGeocode) {
        reverseGeocode(roundedLat, roundedLng);
      }
    },
    [onCoordinatesChange, reverseGeocode]
  );

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return undefined;

    const initialCenter = coordinates
      ? [coordinates.lat, coordinates.lng]
      : DEFAULT_CENTER;
    const initialZoom = coordinates ? PIN_ZOOM : DEFAULT_ZOOM;

    const map = L.map(mapContainerRef.current).setView(initialCenter, initialZoom);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    map.on("click", (event) => {
      placePin(event.latlng.lat, event.latlng.lng);
    });

    mapRef.current = map;

    if (coordinates) {
      placePin(coordinates.lat, coordinates.lng, { shouldReverseGeocode: false });
    }

    return () => {
      geocodeAbortRef.current?.abort();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Initialize the Leaflet instance once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async () => {
    const query = searchQuery.trim();
    if (!query) return;

    setSearching(true);
    setStatusMessage("");

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(
        query
      )}`;
      const response = await fetch(url, { headers: { Accept: "application/json" } });
      if (!response.ok) {
        throw new Error("Search failed.");
      }

      const results = await response.json();
      if (!Array.isArray(results) || results.length === 0) {
        setStatusMessage("No matching place found. Try clicking directly on the map.");
        return;
      }

      const match = results[0];
      const lat = Number(match.lat);
      const lng = Number(match.lon);
      placePin(lat, lng, { panToPin: true, zoom: PIN_ZOOM, shouldReverseGeocode: false });
      if (match.display_name) {
        onLocationTextChange(match.display_name);
      }
    } catch {
      setStatusMessage("Unable to search right now. You can still click on the map to pin.");
    } finally {
      setSearching(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setStatusMessage("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    setStatusMessage("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        placePin(position.coords.latitude, position.coords.longitude, {
          panToPin: true,
          zoom: PIN_ZOOM,
        });
      },
      (error) => {
        setLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setStatusMessage("Location permission denied. Click on the map to drop a pin manually.");
        } else {
          setStatusMessage("Could not get your GPS location. Click on the map to drop a pin.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleClearPin = () => {
    geocodeAbortRef.current?.abort();
    if (markerRef.current && mapRef.current) {
      mapRef.current.removeLayer(markerRef.current);
      markerRef.current = null;
    }
    onCoordinatesChange(null);
    setStatusMessage("");
  };

  return (
    <div className="location-picker">
      <div className="map-toolbar">
        <div className="map-search-row">
          <input
            type="text"
            value={searchQuery}
            placeholder="Search street, barangay, or city..."
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
          />
          <button
            type="button"
            className="btn secondary"
            onClick={handleSearch}
            disabled={searching}
          >
            {searching ? "Searching..." : "Search"}
          </button>
        </div>

        <div className="map-actions">
          <button
            type="button"
            className="btn map-action-btn"
            onClick={handleUseCurrentLocation}
            disabled={locating}
          >
            {locating ? "Locating..." : "📍 Use My Location"}
          </button>

          {coordinates && (
            <button
              type="button"
              className="btn secondary map-action-btn"
              onClick={handleClearPin}
            >
              Clear Pin
            </button>
          )}
        </div>
      </div>

      <p className="map-hint">
        Click anywhere on the map to drop a pin, or drag the pin to adjust the exact spot.
      </p>

      <div
        ref={mapContainerRef}
        className="map-container"
        aria-label="Pin animal location on map"
      />

      {statusMessage && (
        <p className="map-status" role="status">
          {statusMessage}
        </p>
      )}

      {coordinates && (
        <div className="map-coords">
          <span>
            📌 Pinned: <strong>{formatCoordinates(coordinates.lat, coordinates.lng)}</strong>
          </span>
          <a
            href={`https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}`}
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps
          </a>
        </div>
      )}

      <label htmlFor="location-address">Address / Landmark Details</label>
      <input
        id="location-address"
        type="text"
        placeholder="Pin on map or type address / nearby landmark..."
        value={locationText}
        onChange={(e) => onLocationTextChange(e.target.value)}
      />
    </div>
  );
}

export default LocationPicker;
