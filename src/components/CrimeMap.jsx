import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { analyzeFirWithGemini } from "../api/geminiApi";

// Fix Leaflet default icon paths in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom colored SVG markers for Crime Types
const createCustomMarker = (color) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="28" height="38">
    <path fill="${color}" stroke="#ffffff" stroke-width="1.5" d="M12 0C5.37 0 0 5.37 0 12c0 9 12 24 12 24s12-15 12-24c0-6.63-5.37-12-12-12z"/>
    <circle cx="12" cy="12" r="4.5" fill="#0b0f19" />
  </svg>`;
  return L.divIcon({
    className: "custom-leaflet-marker",
    html: svg,
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    popupAnchor: [0, -34],
  });
};

const MARKER_ICONS = {
  Theft: createCustomMarker("#f97316"), // Orange
  Assault: createCustomMarker("#ef4444"), // Red
  Fraud: createCustomMarker("#a855f7"), // Purple
  Other: createCustomMarker("#06b6d4"), // Cyan
  Default: createCustomMarker("#3b82f6"), // Blue
};

export default function CrimeMap({ firList = [], height = "520px" }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);

  const [filterType, setFilterType] = useState("All");
  const [selectedFir, setSelectedFir] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [mapTheme, setMapTheme] = useState("dark"); // "dark" or "street"

  // Initialize Leaflet Map instance
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
      }).setView([22.5726, 88.3639], 11);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      const mapTilerKey = import.meta.env.VITE_MAPTILER_API_KEY?.trim();

      // MapTiler Tiles (with CARTO / OpenStreetMap fallback if no key)
      const darkTiles = mapTilerKey
        ? L.tileLayer(
            `https://api.maptiler.com/maps/streets-v2-dark/256/{z}/{x}/{y}.png?key=${mapTilerKey}`,
            {
              attribution:
                '&copy; <a href="https://www.maptiler.com/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
              maxZoom: 20,
            }
          )
        : L.tileLayer(
            "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
            {
              attribution:
                '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://openstreetmap.org">OSM</a>',
              maxZoom: 19,
            }
          );

      const streetTiles = mapTilerKey
        ? L.tileLayer(
            `https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}.png?key=${mapTilerKey}`,
            {
              attribution:
                '&copy; <a href="https://www.maptiler.com/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
              maxZoom: 20,
            }
          )
        : L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
              attribution: "&copy; OpenStreetMap contributors",
              maxZoom: 19,
            }
          );

      if (mapTheme === "dark") {
        darkTiles.addTo(map);
      } else {
        streetTiles.addTo(map);
      }

      map._darkTiles = darkTiles;
      map._streetTiles = streetTiles;

      markersGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Handle Theme Toggle
  const toggleMapTheme = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const newTheme = mapTheme === "dark" ? "street" : "dark";
    setMapTheme(newTheme);

    if (newTheme === "dark") {
      map.removeLayer(map._streetTiles);
      map._darkTiles.addTo(map);
    } else {
      map.removeLayer(map._darkTiles);
      map._streetTiles.addTo(map);
    }
  };

  // Update Markers based on firList & filterType
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;

    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    const filteredFirs = firList.filter((fir) => {
      if (filterType === "All") return true;
      return fir.type === filterType || fir.status === filterType;
    });

    if (filteredFirs.length === 0) return;

    const bounds = [];

    filteredFirs.forEach((fir) => {
      const lat = fir.latitude || 22.5726;
      const lng = fir.longitude || 88.3639;
      bounds.push([lat, lng]);

      const markerIcon = MARKER_ICONS[fir.type] || MARKER_ICONS.Default;
      const marker = L.marker([lat, lng], { icon: markerIcon });

      const statusBadgeColor =
        fir.status === "Closed"
          ? "#22c55e"
          : fir.status === "Investigating"
          ? "#a855f7"
          : "#f59e0b";

      marker.bindPopup(`
        <div style="font-family: var(--font-main, 'Plus Jakarta Sans', 'Inter', sans-serif); min-width: 220px; color: #0f172a; padding: 4px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span style="font-size:11px; font-weight:700; background:${statusBadgeColor}; color:white; padding:2px 8px; border-radius:10px; text-transform:uppercase;">
              ${fir.status || "Pending"}
            </span>
            <span style="font-size:11px; font-weight:600; color:#64748b; font-family: var(--font-mono-cmd, 'JetBrains Mono', monospace);">
              FIR #${fir.firNumber || "N/A"}
            </span>
          </div>
          <h4 style="margin: 0 0 6px 0; font-size:15px; font-weight:700; color:#0f172a; font-family: var(--font-main, 'Plus Jakarta Sans', sans-serif);">
            ${fir.title || "Incident Report"}
          </h4>
          <p style="margin: 0 0 4px 0; font-size:13px; color:#334155;">📍 <strong>Location:</strong> ${fir.incidentLocation || "Unknown"}</p>
          <p style="margin: 0 0 10px 0; font-size:13px; color:#334155;">🏷️ <strong>Category:</strong> ${fir.type || "Other"}</p>
          <button id="ai-btn-${fir._id}" style="
            background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
            color: white;
            border: none;
            padding: 8px 14px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 12px;
            width: 100%;
            font-weight: 700;
            letter-spacing: 0.5px;
            box-shadow: 0 4px 12px rgba(99, 102, 241, 0.35);
            transition: all 0.2s;
          ">
            🤖 Analyze with Gemini AI
          </button>
        </div>
      `);

      marker.on("popupopen", () => {
        const btn = document.getElementById(`ai-btn-${fir._id}`);
        if (btn) {
          btn.onclick = () => handleAnalyze(fir);
        }
      });

      markersGroup.addLayer(marker);
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [firList, filterType]);

  const handleAnalyze = async (fir) => {
    setSelectedFir(fir);
    setLoadingAi(true);
    setAiAnalysis("");
    try {
      const res = await analyzeFirWithGemini(fir);
      if (res.data && res.data.analysis) {
        setAiAnalysis(res.data.analysis);
      } else {
        setAiAnalysis("No analysis response returned.");
      }
    } catch (err) {
      setAiAnalysis("Error executing Gemini AI analysis: " + err.message);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      {/* Top Controls Toolbar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "10px",
          marginBottom: "12px",
          background: "rgba(6, 14, 30, 0.8)",
          padding: "10px 16px",
          borderRadius: "12px",
          border: "1px solid rgba(0, 229, 255, 0.15)",
          backdropFilter: "blur(10px)",
        }}
      >
        {/* Category Filters */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "12px", fontWeight: "700", color: "#00e5ff", fontFamily: "Orbitron, sans-serif", marginRight: "6px" }}>
            FILTER:
          </span>
          {["All", "Theft", "Assault", "Fraud", "Pending", "Investigating", "Closed"].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterType(cat)}
              style={{
                background: filterType === cat ? "linear-gradient(135deg, #00e5ff, #3b82f6)" : "rgba(255, 255, 255, 0.05)",
                color: filterType === cat ? "#020812" : "#94a3b8",
                border: filterType === cat ? "1px solid #00e5ff" : "1px solid rgba(255, 255, 255, 0.1)",
                padding: "4px 12px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Theme & Total Mapped Info */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "12px", color: "#94a3b8", fontFamily: "Share Tech Mono, monospace" }}>
            MAPPED: <strong style={{ color: "#00e5ff" }}>{firList.length}</strong> INCIDENTS
          </span>
          <button
            onClick={toggleMapTheme}
            style={{
              background: "rgba(0, 229, 255, 0.1)",
              color: "#00e5ff",
              border: "1px solid rgba(0, 229, 255, 0.3)",
              padding: "4px 10px",
              borderRadius: "6px",
              fontSize: "11px",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            {mapTheme === "dark" ? "☀️ Light Map" : "🌙 Dark Map"}
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div
        ref={mapContainerRef}
        style={{
          width: "100%",
          height: height,
          borderRadius: "16px",
          border: "1px solid rgba(0, 229, 255, 0.2)",
          boxShadow: "0 12px 40px rgba(0, 0, 0, 0.5), 0 0 20px rgba(0, 229, 255, 0.1)",
          overflow: "hidden",
          position: "relative",
          zIndex: 1,
        }}
      />

      {/* Gemini AI Floating Insight Panel */}
      {selectedFir && (
        <div
          style={{
            marginTop: "16px",
            background: "rgba(10, 15, 30, 0.95)",
            border: "1px solid rgba(99, 102, 241, 0.4)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.6), 0 0 20px rgba(99, 102, 241, 0.2)",
            borderRadius: "14px",
            padding: "20px",
            backdropFilter: "blur(12px)",
            color: "#e2e8f0",
            animation: "fadeIn 0.3s ease-out",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "20px" }}>🤖</span>
              <div>
                <h4 style={{ margin: 0, fontSize: "16px", color: "#a5b4fc", fontFamily: "Orbitron, sans-serif" }}>
                  GEMINI AI FORENSIC ANALYSIS
                </h4>
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                  Incident: <strong>{selectedFir.title}</strong> | Location: <strong>{selectedFir.incidentLocation}</strong>
                </span>
              </div>
            </div>
            <button
              onClick={() => setSelectedFir(null)}
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "none",
                color: "#94a3b8",
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "14px",
              }}
            >
              ✕
            </button>
          </div>

          {loadingAi ? (
            <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px 0", color: "#818cf8" }}>
              <span style={{ display: "inline-block", animation: "spin 1s linear infinite" }}>🔄</span>
              <span>Running Gemini AI multimodal threat assessment & pattern detection...</span>
            </div>
          ) : (
            <div
              style={{
                background: "rgba(15, 23, 42, 0.8)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                padding: "16px",
                borderRadius: "10px",
                fontSize: "14px",
                lineHeight: "1.7",
                color: "#cbd5e1",
                whiteSpace: "pre-wrap",
              }}
            >
              {aiAnalysis}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
