import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPublicFirs } from "../api/firapi";
import CrimeMap from "../components/CrimeMap";
import "../styles/home.css";

/* ── Ticker items (duplicated for infinite loop) ── */
const TICKER_ITEMS = [
  { id: "t1", text: "CASE #4821 — HOMICIDE — KOLKATA", sep: "◆" },
  { id: "t2", text: "AI MATCH: 94.7% CONFIDENCE", sep: "◆" },
  { id: "t3", text: "FIR FILED — CONNAUGHT PLACE — DELHI", sep: "◆" },
  { id: "t4", text: "SUSPECT FLAGGED — CCTV ANALYSIS", sep: "◆" },
  { id: "t5", text: "DATABASE SYNC COMPLETE — REALTIME", sep: "◆" },
  { id: "t6", text: "INCIDENT GEOCODED — MUMBAI ZONE", sep: "◆" },
  { id: "t7", text: "NETWORK SECURE — TLS 1.3 ACTIVE", sep: "◆" },
  { id: "t8", text: "PATTERN DETECTED — DISTRICT B", sep: "◆" },
];

export default function Landing() {
  const [firs, setFirs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFirs();
  }, []);

  const fetchFirs = async () => {
    try {
      setLoading(true);
      const res = await getPublicFirs();
      if (Array.isArray(res.data)) {
        setFirs(res.data);
      }
    } catch (err) {
      if (err?.response?.status !== 401) {
        console.error("Failed to load FIRs for Home map:", err);
      }
    } finally {
      setLoading(false);
    }
  };

  // Demo fallback incidents if database is fresh/empty
  const displayFirs =
    firs.length > 0
      ? firs
      : [
          {
            _id: "f1",
            firNumber: "FIR-1001",
            title: "Cyber Fraud Incident",
            type: "Fraud",
            incidentLocation: "Connaught Place, Delhi",
            latitude: 28.6314,
            longitude: 77.2193,
            status: "Investigating",
          },
          {
            _id: "f2",
            firNumber: "FIR-1002",
            title: "Mobile Snatching",
            type: "Theft",
            incidentLocation: "Bandra, Mumbai",
            latitude: 19.0549,
            longitude: 72.8692,
            status: "Pending",
          },
          {
            _id: "f3",
            firNumber: "FIR-1003",
            title: "Vehicle Theft Report",
            type: "Theft",
            incidentLocation: "Park Street, Kolkata",
            latitude: 22.5522,
            longitude: 88.3527,
            status: "Closed",
          },
        ];

  return (
    <div className="home-page">
      {/* ── Hero Section ── */}
      <section className="hero-section">
        {/* Status bar */}
        {/* Headline */}
        <div className="hero-headline">
          <p className="hero-eyebrow">
            Intelligence-Driven Policing & Crime Intelligence
          </p>
          <h1 className="hero-title">
            AI CRIME
            <span className="hero-title-line2">INVESTIGATION</span>
          </h1>
          <p className="hero-subtitle">
            A next-generation command centre for law enforcement — track cases,
            connect digital evidence, and analyze crime hot-spots using
            real-time Google Gemini AI & interactive geospatial mapping.
          </p>
        </div>

        {/* CTAs */}
        <div className="hero-cta">
          <Link to="/dashboard" className="cta-primary" id="hero-cta-start">
            <span className="btn-icon">⚡</span>
            <span>Start Investigation</span>
          </Link>
          <Link to="/case" className="cta-secondary" id="hero-cta-cases">
            <span>📂</span>
            <span>View Case Vault</span>
          </Link>
        </div>

        {/* ── Top HUD Command Bar: CASE METRICS & LIVE ACTIVITY (Front of Map) ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: "1.25rem",
            width: "100%",
            maxWidth: "1280px",
            margin: "2.5rem auto 1.25rem",
            padding: "0 1rem",
          }}
        >
          {/* Left: Case Metrics Panel */}
          <div
            className="hud-panel"
            role="region"
            aria-label="Case statistics"
            // style={{
            //   background: "rgba(6, 14, 30, 0.92)",
            //   border: "1px solid rgba(0, 229, 255, 0.25)",
            //   boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
            // }}
          >
            <div
              // className="panel-label"
              style={{
                fontSize: "0.75rem",
                letterSpacing: "2px",
                fontWeight: "700",
              }}
            >
              📊 CASE METRICS
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "1.25rem",
                marginTop: "0.5rem",
              }}
            >
              <div
                className="stat-block"
                style={{ borderBottom: "none", margin: 0, padding: 0 }}
              >
                <div className="stat-block-num" style={{ fontSize: "2.2rem" }}>
                  {displayFirs.length}
                </div>
                <div
                  className="stat-block-label"
                  style={{ fontWeight: "600", color: "#94a3b8" }}
                >
                  Mapped Incidents
                </div>
                <div className="stat-bar-wrap">
                  <div className="stat-bar-fill" style={{ width: "88%" }} />
                </div>
              </div>

              <div
                className="stat-block magenta"
                style={{ borderBottom: "none", margin: 0, padding: 0 }}
              >
                <div className="stat-block-num" style={{ fontSize: "2.2rem" }}>
                  {
                    displayFirs.filter(
                      (f) =>
                        f.status === "Pending" || f.status === "Investigating",
                    ).length
                  }
                </div>
                <div
                  className="stat-block-label"
                  style={{ fontWeight: "600", color: "#94a3b8" }}
                >
                  Active Investigations
                </div>
                <div className="stat-bar-wrap">
                  <div className="stat-bar-fill" style={{ width: "75%" }} />
                </div>
              </div>

              <div
                className="stat-block pink"
                style={{ borderBottom: "none", margin: 0, padding: 0 }}
              >
                <div className="stat-block-num" style={{ fontSize: "2.2rem" }}>
                  96.8%
                </div>
                <div
                  className="stat-block-label"
                  style={{ fontWeight: "600", color: "#94a3b8" }}
                >
                  Gemini AI Accuracy
                </div>
                <div className="stat-bar-wrap">
                  <div className="stat-bar-fill" style={{ width: "96.8%" }} />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live Activity Panel */}
          <div
            className="hud-panel magenta"
            role="region"
            aria-label="Live activity feed"
            style={{
              background: "rgba(6, 14, 30, 0.92)",
              border: "1px solid rgba(200, 0, 255, 0.25)",
              boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
            }}
          >
            <div
              // className="panel-label magenta"
              style={{
                fontSize: "0.75rem",
                letterSpacing: "2px",
                fontWeight: "700",
              }}
            >
              📡 LIVE ACTIVITY
            </div>

            <div
              className="activity-list"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginTop: "0.2rem",
              }}
            >
              {[
                {
                  icon: "📍",
                  type: "cyan",
                  title: "Geocoded FIR Location Added",
                  time: "JUST NOW",
                },
                {
                  icon: "🤖",
                  type: "magenta",
                  title: "Gemini AI hotspot assessment updated",
                  time: "00:05 AGO",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="activity-item"
                  style={{
                    padding: "8px 12px",
                    background: "rgba(255,255,255,0.03)",
                    borderRadius: "8px",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <div className={`activity-icon ${item.type}`}>
                    {item.icon}
                  </div>
                  <div className="activity-text" style={{ flex: 1 }}>
                    <div
                      className="activity-title"
                      style={{ fontSize: "13px", fontWeight: "600" }}
                    >
                      {item.title}
                    </div>
                    <div
                      className="activity-time"
                      style={{ fontSize: "11px", color: "#94a3b8" }}
                    >
                      {item.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Main Prominent Full-Width Live Incident Surveillance Map Panel ── */}
        <div
          style={{
            width: "100%",
            maxWidth: "1280px",
            margin: "0 auto",
            padding: "0 1rem",
          }}
        >
          <div
            className="map-panel"
            role="region"
            aria-label="Live crime map surveillance"
            style={{
              minHeight: "640px",
              border: "1px solid rgba(0, 229, 255, 0.35)",
              boxShadow:
                "0 20px 60px rgba(0,0,0,0.8), 0 0 30px rgba(0, 229, 255, 0.2)",
            }}
          >
            <div
              className="map-panel-header"
              style={{
                padding: "18px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <span style={{ fontSize: "24px" }}>🗺️</span>
                <div>
                  <span
                    className="map-panel-title"
                    style={{
                      fontSize: "1.25rem",
                      letterSpacing: "1.5px",
                      fontWeight: "700",
                    }}
                  >
                    LIVE INCIDENT SURVEILLANCE MAP
                  </span>
                  <div
                    style={{
                      fontSize: "13px",
                      color: "#94a3b8",
                      marginTop: "2px",
                    }}
                  >
                    Real-time geospatial tracking with OpenStreetMap & Google
                    Gemini AI location intelligence
                  </div>
                </div>
              </div>

              <div
                style={{ display: "flex", alignItems: "center", gap: "16px" }}
              >
                <div
                  className="map-panel-status"
                  style={{
                    fontSize: "12px",
                    background: "rgba(0, 255, 136, 0.1)",
                    padding: "4px 10px",
                    borderRadius: "12px",
                    border: "1px solid rgba(0, 255, 136, 0.2)",
                  }}
                >
                  <div className="pulse-dot" aria-hidden="true" />
                  REAL-TIME SURVEILLANCE FEED
                </div>

                <Link
                  to="/map"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(0, 229, 255, 0.25), rgba(59, 130, 246, 0.35))",
                    border: "1.5px solid #00e5ff",
                    color: "#00e5ff",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: "700",
                    textDecoration: "none",
                    fontFamily: "Orbitron, sans-serif",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 0 20px rgba(0, 229, 255, 0.3)",
                    transition: "all 0.2s",
                  }}
                >
                  <span>EXPAND FULLSCREEN</span>
                  <span>↗</span>
                </Link>
              </div>
            </div>

            <div style={{ padding: "14px" }}>
              <CrimeMap firList={displayFirs} height="540px" />
            </div>

            <div className="map-bottom-bar" style={{ padding: "14px 24px" }}>
              <div className="map-legend-item">
                <span
                  className="legend-dot"
                  style={{ background: "#f97316" }}
                />
                THEFT
              </div>
              <div className="map-legend-item">
                <span
                  className="legend-dot"
                  style={{ background: "#ef4444" }}
                />
                ASSAULT
              </div>
              <div className="map-legend-item">
                <span
                  className="legend-dot"
                  style={{ background: "#a855f7" }}
                />
                FRAUD
              </div>
              <div className="map-legend-item">
                <span
                  className="legend-dot"
                  style={{ background: "#06b6d4" }}
                />
                OTHER
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="features-section">
        <div className="section-header">
          {/* <div className="section-tag">CORE CAPABILITIES</div> */}
          <h2 className="section-title">Investigation Toolkit</h2>
        </div>

        <div className="features-grid">
          {[
            {
              icon: "🗺️",
              iconColor: "cyan",
              cardColor: "",
              title: "Geospatial Incident Mapping",
              desc: "Real-time plot of FIR locations with automated address-to-coordinate geocoding and custom category markers.",
            },
            {
              icon: "🤖",
              iconColor: "magenta",
              cardColor: "magenta",
              title: "Google Gemini AI Engine",
              desc: "Advanced pattern detection and threat analysis powered by Gemini AI — surface tactical recommendations in seconds.",
            },
            {
              icon: "👥",
              iconColor: "blue",
              cardColor: "blue",
              title: "Suspect & Case Linkage",
              desc: "Intelligent risk-based ranking of suspects using behavioural analysis, biometric data, and AI confidence scores.",
            },
            {
              icon: "📡",
              iconColor: "green",
              cardColor: "green",
              title: "Real-Time Monitoring",
              desc: "Live dashboards track all open cases, field units, and incoming FIRs — stay ahead with instant alerts and notifications.",
            },
            {
              icon: "🗂️",
              iconColor: "pink",
              cardColor: "pink",
              title: "Digital FIR Log",
              desc: "Digital FIR filing, auto-geocoding, and case assignment — cutting paperwork and accelerating first response times.",
            },
            {
              icon: "🔐",
              iconColor: "yellow",
              cardColor: "yellow",
              title: "Secure Chain of Custody",
              desc: "Cryptographically verified evidence logs ensure tamper-proof custody chains and maintain court-admissible records.",
            },
          ].map((feat) => (
            <article
              key={feat.title}
              className={`feature-card ${feat.cardColor}`}
            >
              <div className="corner-tl" aria-hidden="true" />
              <div className="corner-br" aria-hidden="true" />
              <div className={`feature-icon-wrap ${feat.iconColor}`}>
                {feat.icon}
              </div>
              <h3 className="feature-title">{feat.title}</h3>
              <p className="feature-desc">{feat.desc}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
