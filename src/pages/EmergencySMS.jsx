import { useState, useEffect } from "react";
import { getAuthUser } from "../utils/auth";

const EMERGENCY_CONTACTS = [
  { id: "ec-1", name: "Control Room", number: "100", dept: "West Bengal Police", status: "active" },
  { id: "ec-2", name: "Fire Brigade", number: "101", dept: "Emergency Services", status: "active" },
  { id: "ec-3", name: "Ambulance / Medical", number: "102", dept: "WBMSCL Health", status: "active" },
  { id: "ec-4", name: "Women Helpline", number: "1091", dept: "National Commission", status: "active" },
  { id: "ec-5", name: "Cyber Crime Helpline", number: "1930", dept: "MHA India", status: "active" },
  { id: "ec-6", name: "Child Helpline", number: "1098", dept: "Childline India", status: "active" },
];

const ALERT_TYPES = [
  { id: "at-1", code: "RED", label: "CRITICAL THREAT", description: "Active armed threat or life in danger", color: "#ff2d4e" },
  { id: "at-2", code: "AMBER", label: "URGENT INCIDENT", description: "Active crime in progress, suspect on scene", color: "#ffaa00" },
  { id: "at-3", code: "BLUE", label: "OFFICER DISTRESS", description: "Police officer requesting immediate backup", color: "#1a6fff" },
  { id: "at-4", code: "GREEN", label: "STANDARD ALERT", description: "Non-emergency situation requiring assistance", color: "#00e5a0" },
];

export default function EmergencySMS() {
  const user = getAuthUser();
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [sendStatus, setSendStatus] = useState(null); // null | "sending" | "sent" | "error"
  const [sentLog, setSentLog] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleSendSOS = async () => {
    if (!selectedAlert || !location.trim()) return;

    setSendStatus("sending");

    // Simulate dispatch (replace with real SMS API integration)
    await new Promise((res) => setTimeout(res, 1800));

    const entry = {
      id: `sms-${Date.now()}`,
      alertCode: selectedAlert.code,
      alertLabel: selectedAlert.label,
      location: location.trim(),
      description: description.trim(),
      sentBy: user?.name || "Unknown Officer",
      sentAt: new Date().toLocaleTimeString("en-IN", { hour12: false }),
    };

    setSentLog((prev) => [entry, ...prev]);
    setSendStatus("sent");
    setDescription("");
    setTimeout(() => setSendStatus(null), 4000);
  };

  const formatTime = (d) =>
    d.toLocaleTimeString("en-IN", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const formatDate = (d) =>
    d.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });

  return (
    <div className="esms-page">
      {/* ─── Header ─────────────────────────────────────────────── */}
      <header className="esms-header">
        <div className="esms-header-left">
          <span className="esms-badge">EMERGENCY DISPATCH</span>
          <h1 className="esms-title">Emergency SMS Alert System</h1>
          <p className="esms-subtitle">
            Dispatch priority alerts to control rooms and emergency services instantly.
          </p>
        </div>
        <div className="esms-clock">
          <div className="esms-clock-time">{formatTime(currentTime)}</div>
          <div className="esms-clock-date">{formatDate(currentTime)}</div>
          <div className="esms-user-badge">
            <span className="esms-user-dot" />
            {user?.name || "Officer"} · {user?.role?.toUpperCase() || "USER"}
          </div>
        </div>
      </header>

      <div className="esms-grid">
        {/* ─── Alert Composer ─────────────────────────────────────── */}
        <section className="esms-card esms-composer">
          <h2 className="esms-card-title">
            <span className="esms-icon">📡</span> Compose Alert
          </h2>

          {/* Alert Type Selection */}
          <div className="esms-section-label">Select Alert Level</div>
          <div className="esms-alert-grid">
            {ALERT_TYPES.map((type) => (
              <button
                key={type.id}
                type="button"
                className={`esms-alert-card ${selectedAlert?.id === type.id ? "selected" : ""}`}
                style={{ "--alert-color": type.color }}
                onClick={() => setSelectedAlert(type)}
              >
                <span className="esms-alert-dot" />
                <span className="esms-alert-code">{type.code}</span>
                <span className="esms-alert-label">{type.label}</span>
                <span className="esms-alert-desc">{type.description}</span>
              </button>
            ))}
          </div>

          {/* Location */}
          <label className="esms-label" htmlFor="esms-location">
            Location / Incident Address
          </label>
          <input
            id="esms-location"
            className="esms-input"
            type="text"
            placeholder="e.g. Park Street, Kolkata — Gate 3"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          {/* Description */}
          <label className="esms-label" htmlFor="esms-desc">
            Brief Description <span className="esms-optional">(optional)</span>
          </label>
          <textarea
            id="esms-desc"
            className="esms-textarea"
            rows={3}
            placeholder="Additional context for dispatch team..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* SOS Button */}
          <button
            id="esms-sos-btn"
            className={`esms-sos-btn ${sendStatus === "sending" ? "sending" : ""} ${sendStatus === "sent" ? "sent" : ""}`}
            type="button"
            onClick={handleSendSOS}
            disabled={!selectedAlert || !location.trim() || sendStatus === "sending"}
          >
            {sendStatus === "sending" ? (
              <><span className="esms-spinner" /> Dispatching Alert…</>
            ) : sendStatus === "sent" ? (
              <><span>✓</span> Alert Dispatched Successfully</>
            ) : (
              <><span>🚨</span> SEND EMERGENCY ALERT</>
            )}
          </button>

          {sendStatus === "sent" && (
            <div className="esms-confirmation">
              ✅ Alert transmitted to all registered emergency contacts.
            </div>
          )}
        </section>

        {/* ─── Emergency Contacts ─────────────────────────────────── */}
        <aside className="esms-sidebar">
          <section className="esms-card esms-contacts">
            <h2 className="esms-card-title">
              <span className="esms-icon">📋</span> Emergency Contacts
            </h2>
            <ul className="esms-contact-list">
              {EMERGENCY_CONTACTS.map((c) => (
                <li key={c.id} className="esms-contact-item">
                  <div className="esms-contact-info">
                    <span className="esms-contact-name">{c.name}</span>
                    <span className="esms-contact-dept">{c.dept}</span>
                  </div>
                  <div className="esms-contact-right">
                    <a className="esms-contact-number" href={`tel:${c.number}`}>
                      {c.number}
                    </a>
                    <span className="esms-status-dot" title="Active" />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* ─── Dispatch Log ─────────────────────────────────────── */}
          <section className="esms-card esms-log">
            <h2 className="esms-card-title">
              <span className="esms-icon">📟</span> Dispatch Log
            </h2>
            {sentLog.length === 0 ? (
              <p className="esms-log-empty">No alerts dispatched this session.</p>
            ) : (
              <ul className="esms-log-list">
                {sentLog.map((entry) => (
                  <li key={entry.id} className="esms-log-item">
                    <div className="esms-log-header">
                      <span className="esms-log-code">{entry.alertCode}</span>
                      <span className="esms-log-time">{entry.sentAt}</span>
                    </div>
                    <div className="esms-log-label">{entry.alertLabel}</div>
                    <div className="esms-log-loc">📍 {entry.location}</div>
                    {entry.description && (
                      <div className="esms-log-desc">{entry.description}</div>
                    )}
                    <div className="esms-log-by">— {entry.sentBy}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      <style>{`
        .esms-page {
          width: min(1200px, 94vw);
          margin: 2rem auto;
          font-family: var(--font-main, sans-serif);
          color: var(--text-primary, #1f2937);
        }

        .esms-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 2rem;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid var(--border-subtle, #e2e8f0);
          flex-wrap: wrap;
        }

        .esms-badge {
          display: inline-block;
          font-family: var(--font-main);
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          color: #dc2626;
          text-transform: uppercase;
          margin-bottom: 0.35rem;
        }

        .esms-title {
          font-family: var(--font-hud, "Outfit", sans-serif);
          font-size: clamp(1.6rem, 3.5vw, 2.25rem);
          font-weight: 700;
          color: var(--text-primary, #1f2937);
          margin: 0 0 0.5rem;
          line-height: 1.2;
        }

        .esms-subtitle {
          font-size: 1rem;
          color: var(--text-secondary, #64748b);
          margin: 0;
        }

        /* Clock */
        .esms-clock {
          text-align: right;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.25rem;
          background: #ffffff;
          padding: 0.85rem 1.25rem;
          border: 1px solid var(--border-card, #e2e8f0);
          border-radius: var(--radius-md, 10px);
          box-shadow: var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.05));
        }

        .esms-clock-time {
          font-family: var(--font-hud, sans-serif);
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--primary, #3674b5);
          line-height: 1;
        }

        .esms-clock-date {
          font-size: 0.78rem;
          color: var(--text-secondary, #64748b);
          font-weight: 500;
        }

        .esms-user-badge {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.78rem;
          color: #059669;
          font-weight: 600;
          margin-top: 0.25rem;
        }

        .esms-user-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #10b981;
        }

        /* Layout Grid */
        .esms-grid {
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: 1.5rem;
          align-items: start;
        }

        @media (max-width: 900px) {
          .esms-grid { grid-template-columns: 1fr; }
        }

        /* Cards */
        .esms-card {
          background: #ffffff;
          border: 1px solid var(--border-card, #e2e8f0);
          border-radius: var(--radius-md, 10px);
          padding: 1.75rem;
          box-shadow: var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.05));
          margin-bottom: 1.5rem;
        }

        .esms-sidebar .esms-card:last-child { margin-bottom: 0; }

        .esms-card-title {
          font-family: var(--font-hud, sans-serif);
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary, #1f2937);
          margin: 0 0 1.25rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .esms-icon { font-size: 1.1rem; }

        /* Alert Type Grid */
        .esms-section-label {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-primary, #1f2937);
          margin-bottom: 0.65rem;
        }

        .esms-alert-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
          margin-bottom: 1.25rem;
        }

        .esms-alert-card {
          background: #f8fafc;
          border: 1.5px solid var(--border-subtle, #e2e8f0);
          border-radius: var(--radius-sm, 8px);
          padding: 0.85rem;
          cursor: pointer;
          text-align: left;
          transition: var(--transition, all 0.2s ease);
        }

        .esms-alert-card:hover {
          border-color: var(--alert-color);
          background: #ffffff;
          transform: translateY(-1px);
        }

        .esms-alert-card.selected {
          border-color: var(--alert-color);
          background: #fff5f5;
          box-shadow: 0 0 0 2px var(--alert-color);
        }

        .esms-alert-dot {
          display: block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--alert-color);
          margin-bottom: 0.4rem;
        }

        .esms-alert-code {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--alert-color);
          margin-bottom: 0.15rem;
          text-transform: uppercase;
        }

        .esms-alert-label {
          display: block;
          font-weight: 700;
          font-size: 0.88rem;
          color: var(--text-primary, #1f2937);
          margin-bottom: 0.2rem;
        }

        .esms-alert-desc {
          display: block;
          font-size: 0.78rem;
          color: var(--text-secondary, #64748b);
          line-height: 1.35;
        }

        /* Inputs */
        .esms-label {
          display: block;
          font-size: 0.84rem;
          font-weight: 600;
          color: var(--text-primary, #1f2937);
          margin-bottom: 0.4rem;
          margin-top: 1rem;
        }

        .esms-optional {
          font-weight: 400;
          color: var(--text-secondary, #64748b);
          font-size: 0.78rem;
        }

        .esms-input,
        .esms-textarea {
          width: 100%;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: var(--radius-sm, 6px);
          padding: 0.65rem 0.85rem;
          color: var(--text-primary, #1f2937);
          font-family: var(--font-main, sans-serif);
          font-size: 0.92rem;
          outline: none;
          transition: var(--transition-fast, all 0.15s ease);
          box-sizing: border-box;
        }

        .esms-input:focus,
        .esms-textarea:focus {
          border-color: var(--border-focus, #578fca);
          box-shadow: 0 0 0 3px rgba(161, 227, 249, 0.45);
        }

        .esms-input::placeholder,
        .esms-textarea::placeholder {
          color: #94a3b8;
        }

        /* SOS Button */
        .esms-sos-btn {
          width: 100%;
          margin-top: 1.5rem;
          padding: 0.85rem 1.25rem;
          border: none;
          border-radius: var(--radius-sm, 6px);
          font-family: var(--font-main, sans-serif);
          font-size: 0.95rem;
          font-weight: 700;
          cursor: pointer;
          transition: var(--transition, all 0.2s ease);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: #dc2626;
          color: #ffffff;
          box-shadow: var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.1));
        }

        .esms-sos-btn:hover:not(:disabled) {
          background: #b91c1c;
          transform: translateY(-1px);
          box-shadow: var(--shadow-md, 0 4px 6px -1px rgba(0,0,0,0.1));
        }

        .esms-sos-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
          transform: none;
        }

        .esms-sos-btn.sending {
          background: var(--primary, #3674b5);
        }

        .esms-sos-btn.sent {
          background: #059669;
        }

        .esms-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          display: inline-block;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .esms-confirmation {
          margin-top: 0.85rem;
          padding: 0.75rem 1rem;
          background: #d1fae5;
          border: 1px solid #a7f3d0;
          border-radius: var(--radius-sm, 6px);
          font-size: 0.88rem;
          font-weight: 600;
          color: #065f46;
          text-align: center;
        }

        /* Contacts */
        .esms-contact-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }

        .esms-contact-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem 0.85rem;
          background: #f8fafc;
          border: 1px solid var(--border-subtle, #e2e8f0);
          border-radius: var(--radius-sm, 6px);
          transition: var(--transition, all 0.2s ease);
        }

        .esms-contact-item:hover {
          border-color: var(--primary-hover, #578fca);
          background: #ffffff;
        }

        .esms-contact-info {
          display: flex;
          flex-direction: column;
          gap: 0.1rem;
        }

        .esms-contact-name {
          font-weight: 600;
          font-size: 0.88rem;
          color: var(--text-primary, #1f2937);
        }

        .esms-contact-dept {
          font-size: 0.74rem;
          color: var(--text-secondary, #64748b);
        }

        .esms-contact-right {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .esms-contact-number {
          font-family: var(--font-hud, sans-serif);
          font-weight: 700;
          font-size: 0.95rem;
          color: var(--primary, #3674b5);
          text-decoration: none;
        }

        .esms-contact-number:hover {
          color: var(--primary-hover, #578fca);
          text-decoration: underline;
        }

        .esms-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #10b981;
          flex-shrink: 0;
        }

        /* Dispatch Log */
        .esms-log-empty {
          font-size: 0.85rem;
          color: var(--text-secondary, #64748b);
          text-align: center;
          padding: 1.5rem 0;
        }

        .esms-log-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }

        .esms-log-item {
          padding: 0.75rem;
          background: #f8fafc;
          border: 1px solid var(--border-subtle, #e2e8f0);
          border-left: 3px solid #dc2626;
          border-radius: var(--radius-sm, 6px);
        }

        .esms-log-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.2rem;
        }

        .esms-log-code {
          font-size: 0.68rem;
          font-weight: 700;
          color: #dc2626;
          text-transform: uppercase;
        }

        .esms-log-time {
          font-size: 0.74rem;
          color: var(--text-secondary, #64748b);
        }

        .esms-log-label {
          font-weight: 700;
          font-size: 0.88rem;
          color: var(--text-primary, #1f2937);
          margin-bottom: 0.15rem;
        }

        .esms-log-loc {
          font-size: 0.8rem;
          color: var(--primary, #3674b5);
          margin-bottom: 0.15rem;
        }

        .esms-log-desc {
          font-size: 0.8rem;
          margin-bottom: 0.2rem;
        }
        .esms-log-by {
          font-size: 0.72rem;
          color: #3d5a70;
        }
      `}</style>
    </div>
  );
}
