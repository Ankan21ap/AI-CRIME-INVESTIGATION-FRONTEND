import "../styles/ReportSummary.css";

export default function SummaryCard({ report, onDelete }) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Determine risk level from summary text for badge coloring
  const getRiskLevel = (text) => {
    const lower = (text || "").toLowerCase();
    if (lower.includes("critical")) return "critical";
    if (lower.includes("high")) return "high";
    if (lower.includes("medium")) return "medium";
    return "low";
  };

  const riskLevel = getRiskLevel(report.summaryText);

  const riskColors = {
    critical: { bg: "rgba(255, 45, 85, 0.12)", border: "#ff2d55", text: "#ff2d55" },
    high: { bg: "rgba(255, 68, 68, 0.12)", border: "#ff4444", text: "#ff4444" },
    medium: { bg: "rgba(255, 204, 0, 0.12)", border: "#ffcc00", text: "#ffcc00" },
    low: { bg: "rgba(0, 255, 136, 0.12)", border: "#00ff88", text: "#00ff88" },
  };

  const risk = riskColors[riskLevel];

  // Convert markdown-style bold (**text**) to JSX
  const renderSummary = (text) => {
    if (!text) return null;
    return text.split("\n").map((line, i) => {
      // Replace **bold** with <strong>
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <p key={i} className="summary-line">
          {parts.map((part, j) =>
            j % 2 === 1 ? (
              <strong key={j} className="summary-bold">
                {part}
              </strong>
            ) : (
              part
            ),
          )}
        </p>
      );
    });
  };

  return (
    <article className="summary-card">
      <div className="summary-card-corner-tl" aria-hidden="true" />
      <div className="summary-card-corner-br" aria-hidden="true" />

      {/* Card Header */}
      <div className="summary-card-header">
        <div className="summary-card-title-group">
          <span className="summary-card-icon">📋</span>
          <div>
            <h3 className="summary-card-fir">
              {report.firNumber || "N/A"}
            </h3>
            <span className="summary-card-meta">
              {report.firId?.title || "Untitled FIR"}
            </span>
          </div>
        </div>
        <span
          className="summary-risk-badge"
          style={{
            background: risk.bg,
            borderColor: risk.border,
            color: risk.text,
          }}
        >
          {riskLevel.toUpperCase()} RISK
        </span>
      </div>

      {/* FIR Quick Info */}
      {report.firId && (
        <div className="summary-fir-info">
          {report.firId.type && (
            <span className="summary-fir-tag">🏷️ {report.firId.type}</span>
          )}
          {report.firId.status && (
            <span className="summary-fir-tag">📊 {report.firId.status}</span>
          )}
          {report.firId.incidentLocation && (
            <span className="summary-fir-tag">📍 {report.firId.incidentLocation}</span>
          )}
        </div>
      )}

      {/* AI Summary Body */}
      <div className="summary-card-body">{renderSummary(report.summaryText)}</div>

      {/* Card Footer */}
      <div className="summary-card-footer">
        <div className="summary-card-footer-info">
          <span>🤖 {report.generatedBy}</span>
          <span>🕒 {formatDate(report.generatedAt || report.createdAt)}</span>
        </div>
        {onDelete && (
          <button
            className="btn btn-danger summary-delete-btn"
            onClick={() => onDelete(report._id)}
          >
            🗑️ Delete
          </button>
        )}
      </div>
    </article>
  );
}
