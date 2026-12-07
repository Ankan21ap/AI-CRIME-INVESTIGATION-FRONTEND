import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFirs } from "../api/firapi";

export default function Dashboard() {
  const [firs, setFirs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchCases = async () => {
      setLoading(true);
      try {
        const response = await getFirs();
        const list = Array.isArray(response.data) ? response.data : [];
        setFirs(list);
      } catch (err) {
        console.error("Failed to load dashboard threat logs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCases();
  }, []);

  // Compute live statistics or fallback to defaults
  const totalIngested = firs.length > 0 ? firs.length : 24;
  const activeCount =
    firs.length > 0
      ? firs.filter((f) => f.status === "Pending" || f.status === "Investigating")
          .length
      : 18;
  const resolvedCount =
    firs.length > 0 ? firs.filter((f) => f.status === "Closed").length : 6;

  // Fallback demo threats if database is empty
  const defaultThreats = [
    {
      _id: "CR-9204",
      firNumber: "CR-9204",
      title: "Suspected cyber fraud syndicate matching pattern B2",
      type: "Fraud",
      incidentLocation: "Kolkata Zone 4",
      status: "Investigating",
    },
    {
      _id: "CR-9191",
      firNumber: "CR-9191",
      title: "Automated CCTV match: Vehicle registration WB-02-X-9983",
      type: "Theft",
      incidentLocation: "Sector V Bypass",
      status: "Pending",
    },
    {
      _id: "CR-8942",
      firNumber: "CR-8942",
      title: "Assault incident report and witness biometric mapping",
      type: "Assault",
      incidentLocation: "Park Street Crossing",
      status: "Closed",
    },
  ];

  const threatLogs = (firs.length > 0 ? firs : defaultThreats).slice(0, 4);
  const filteredThreatLogs = threatLogs.filter((threat) => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return true;

    const searchableText = [
      threat.firNumber,
      threat._id,
      threat.title,
      threat.type,
      threat.incidentLocation,
      threat.status,
      threat.complainantName,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query);
  });

  return (
    <div className="page">
      <section className="hero">
        <span className="eyebrow">Operations Command</span>
        <h1>Central Intelligence Dashboard</h1>
        <p className="hero-text">
          Real-time incident monitoring, case lifecycle analytics, and AI-assisted investigation workflows.
        </p>
      </section>

      {/* Main Stats Row */}
      <section className="stats">
        <article>
          <h2>{totalIngested.toLocaleString()}</h2>
          <p>Total Recorded Cases</p>
          <div className="stat-bar-wrap">
            <div className="stat-bar-fill" style={{ width: "85%", background: "var(--primary)" }} />
          </div>
        </article>

        <article>
          <h2 style={{ color: "#2563eb" }}>{activeCount.toLocaleString()}</h2>
          <p>Active Investigations</p>
          <div className="stat-bar-wrap">
            <div className="stat-bar-fill" style={{ width: "70%", background: "#2563eb" }} />
          </div>
        </article>

        <article>
          <h2 style={{ color: "#059669" }}>{resolvedCount.toLocaleString()}</h2>
          <p>Successfully Resolved</p>
          <div className="stat-bar-wrap">
            <div className="stat-bar-fill" style={{ width: "30%", background: "#059669" }} />
          </div>
        </article>

        <article>
          <h2 style={{ color: "var(--primary)" }}>94.7%</h2>
          <p>AI Matching Confidence</p>
          <div className="stat-bar-wrap">
            <div className="stat-bar-fill" style={{ width: "94.7%", background: "var(--primary)" }} />
          </div>
        </article>
      </section>

      {/* Main Operations Grid */}
      <section className="ops-panel">
        {/* Left: Active Investigations Console */}
        <div className="case-form">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1rem",
              paddingBottom: "0.75rem",
              borderBottom: "1px solid var(--border-subtle, #e2e8f0)",
            }}
          >
            <h3 style={{ margin: 0 }}>Recent Incident Logs</h3>
            <span
              style={{
                fontSize: "0.8rem",
                color: "var(--primary)",
                fontWeight: 600,
              }}
            >
              {loading ? "Syncing..." : `${filteredThreatLogs.length} Active Records`}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              padding: "0.7rem 0.85rem",
              border: "1px solid var(--border-subtle, #e2e8f0)",
              borderRadius: "var(--radius-sm, 6px)",
              background: "#f8fafc",
              marginBottom: "1rem",
            }}
          >
            <span style={{ fontSize: "1rem" }}>🔎</span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search case or incident"
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                background: "transparent",
                color: "var(--text-primary)",
                fontSize: "0.92rem",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {loading ? (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                Loading recent incident logs...
              </p>
            ) : filteredThreatLogs.length === 0 ? (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                No matching case found.
              </p>
            ) : (
              filteredThreatLogs.map((threat) => (
                <div
                  key={threat._id || threat.id}
                  style={{
                    background: "#f8fafc",
                    border: "1px solid var(--border-subtle, #e2e8f0)",
                    borderRadius: "var(--radius-sm, 6px)",
                    padding: "0.85rem 1rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "1rem",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        marginBottom: "0.2rem",
                      }}
                    >
                      <span
                        style={{
                          color: "var(--primary)",
                          fontSize: "0.85rem",
                          fontWeight: 700,
                        }}
                      >
                        {threat.firNumber || threat._id || "CR-LOG"}
                      </span>
                      <span
                        style={{
                          fontSize: "0.72rem",
                          padding: "0.1rem 0.45rem",
                          background: "var(--soft-bg, #d1f8ef)",
                          color: "var(--primary)",
                          borderRadius: "4px",
                          fontWeight: 600,
                        }}
                      >
                        {threat.type || "Other"}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "0.9rem",
                        color: "var(--text-primary)",
                        fontWeight: 500,
                      }}
                    >
                      {threat.title ||
                        threat.description ||
                        "Active Investigation Payload"}
                    </div>
                    <div
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-secondary)",
                        marginTop: "0.25rem",
                        display: "flex",
                        gap: "0.8rem",
                        flexWrap: "wrap",
                      }}
                    >
                      {threat.incidentLocation && (
                        <span>📍 {threat.incidentLocation}</span>
                      )}
                      {threat.complainantName && (
                        <span>👤 {threat.complainantName}</span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`badge ${(threat.status || "pending").toLowerCase()}`}
                  >
                    {(threat.status || "Pending").charAt(0).toUpperCase() +
                      (threat.status || "Pending").slice(1)}
                  </span>
                </div>
              ))
            )}
          </div>

          <div style={{ marginTop: "1.25rem", textAlign: "right" }}>
            <Link
              to="/case"
              className="btn btn-secondary"
              style={{ textDecoration: "none", fontSize: "0.84rem" }}
            >
              Access full case directory →
            </Link>
          </div>
        </div>

        {/* Right: Quick Action Hub */}
        <div className="search-box">
          <h3 style={{ margin: "0 0 1rem" }}>Quick Actions</h3>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            <Link
              to="/fir"
              className="btn btn-primary"
              style={{
                textDecoration: "none",
                width: "100%",
                justifyContent: "flex-start",
              }}
            >
              📝 File New FIR
            </Link>
            <Link
              to="/case"
              className="btn btn-secondary"
              style={{
                textDecoration: "none",
                width: "100%",
                justifyContent: "flex-start",
              }}
            >
              📂 Evidence Vault
            </Link>
            <Link
              to="/report-summary"
              className="btn btn-secondary"
              style={{
                textDecoration: "none",
                width: "100%",
                justifyContent: "flex-start",
              }}
            >
              📊 AI Report Summarization
            </Link>
            <Link
              to="/emergency-sms"
              className="btn btn-secondary"
              style={{
                textDecoration: "none",
                width: "100%",
                justifyContent: "flex-start",
              }}
            >
              🚨 Emergency SMS Alert
            </Link>
          </div>

          <div
            style={{
              marginTop: "1.5rem",
              padding: "1rem",
              background: "var(--soft-bg, #d1f8ef)",
              border: "1px solid rgba(161, 227, 249, 0.7)",
              borderRadius: "var(--radius-sm, 8px)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                marginBottom: "0.4rem",
              }}
            >
              <span style={{ fontSize: "0.9rem" }}>💡</span>
              <span
                style={{
                  fontSize: "0.82rem",
                  color: "var(--primary, #3674b5)",
                  fontWeight: 700,
                }}
              >
                AI INVESTIGATOR TIP
              </span>
            </div>
            <p
              style={{
                fontSize: "0.82rem",
                color: "var(--text-primary, #1f2937)",
                lineHeight: "1.5",
                margin: 0,
              }}
            >
              Use the AI Report Summarizer to automatically synthesize incident timeline, persons involved, and risk assessment for any filed FIR.
            </p>
          </div>
        </div>
      </section>

      {/* Toolkit Features Summary */}
      <section className="features" style={{ marginTop: "2.5rem" }}>
        <article className="card">
          <h3>📈 Real-time Analytics</h3>
          <p>
            Continuous stream of incoming reports, incident locations, and automatic severity classification.
          </p>
        </article>
        <article className="card">
          <h3>🎯 AI Predictive Insights</h3>
          <p>
            Identifies crime hotspots, cross-references suspect vectors, and prioritizes tactical response.
          </p>
        </article>
        <article className="card">
          <h3>🛡️ Secure Data Ledger</h3>
          <p>
            Verified audit trail maintaining chain of custody integrity for all filed forensic digital evidence.
          </p>
        </article>
      </section>
    </div>
  );
}
