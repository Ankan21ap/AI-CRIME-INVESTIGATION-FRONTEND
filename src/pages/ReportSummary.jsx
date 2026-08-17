import { useEffect, useState } from "react";
import { getFirs } from "../api/firapi";
import { summarizeFir, getAllReports, deleteReport } from "../api/reportApi";
import SummaryHistory from "../components/SummaryHistory";
import "../styles/ReportSummary.css";

export default function ReportSummary() {
  const [firs, setFirs] = useState([]);
  const [selectedFirId, setSelectedFirId] = useState("");
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load FIRs and existing reports on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [firRes, reportRes] = await Promise.all([
          getFirs(),
          getAllReports(),
        ]);
        setFirs(Array.isArray(firRes.data) ? firRes.data : []);
        setReports(Array.isArray(reportRes.data) ? reportRes.data : []);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Generate summary
  const handleGenerate = async () => {
    if (!selectedFirId) {
      setError("Please select a FIR to summarize");
      return;
    }

    setGenerating(true);
    setError("");
    setSuccess("");

    try {
      const res = await summarizeFir(selectedFirId);
      setReports((prev) => [res.data.report, ...prev]);
      setSuccess("✅ AI Summary generated successfully!");
      setSelectedFirId("");

      // Auto-clear success message
      setTimeout(() => setSuccess(""), 5000);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to generate summary",
      );
    } finally {
      setGenerating(false);
    }
  };

  // Delete report
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this summary?"))
      return;
    try {
      await deleteReport(id);
      setReports((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to delete report",
      );
    }
  };

  // Get selected FIR details for preview
  const selectedFir = firs.find((f) => f._id === selectedFirId);

  return (
    <div className="page">
      <div className="corner-tl" aria-hidden="true" />
      <div className="corner-br" aria-hidden="true" />

      {/* Hero Section */}
      <section className="hero">
        <span className="eyebrow">AI-POWERED ANALYSIS ENGINE</span>
        <h1>📊 REPORT SUMMARIZATION</h1>
        <p className="hero-text">
          Leverage Gemini AI to generate comprehensive case summaries from FIR
          data. Select a case, generate instant intelligence reports, and
          maintain an audit trail of all AI-generated analyses.
        </p>
      </section>

      {/* Stats Bar */}
      <div className="report-stats">
        <div className="report-stat-item">
          <span className="report-stat-value">{firs.length}</span>
          <span className="report-stat-label">TOTAL FIRs</span>
        </div>
        <div className="report-stat-item">
          <span className="report-stat-value">{reports.length}</span>
          <span className="report-stat-label">SUMMARIES</span>
        </div>
        <div className="report-stat-item">
          <span className="report-stat-value">
            {firs.filter((f) => f.status === "Pending").length}
          </span>
          <span className="report-stat-label">PENDING</span>
        </div>
        <div className="report-stat-item">
          <span className="report-stat-value">
            {firs.filter((f) => f.status === "Investigating").length}
          </span>
          <span className="report-stat-label">ACTIVE</span>
        </div>
      </div>

      {/* Generate Summary Panel */}
      <div className="report-generate-panel">
        <div className="report-panel-glow" aria-hidden="true" />
        <h3 className="report-panel-title">
          <span className="report-panel-icon">🧠</span>
          GENERATE AI SUMMARY
        </h3>

        <div className="report-generate-controls">
          <label className="report-select-label">
            SELECT FIR CASE
            <select
              value={selectedFirId}
              onChange={(e) => {
                setSelectedFirId(e.target.value);
                setError("");
              }}
              className="report-select"
            >
              <option value="">— Select a FIR —</option>
              {firs.map((fir) => (
                <option key={fir._id} value={fir._id}>
                  {fir.firNumber} — {fir.title} ({fir.type}) [{fir.status}]
                </option>
              ))}
            </select>
          </label>

          <button
            className="btn btn-primary report-generate-btn"
            onClick={handleGenerate}
            disabled={generating || !selectedFirId}
          >
            {generating ? (
              <>
                <span className="report-btn-spinner" />
                GENERATING...
              </>
            ) : (
              <>⚡ GENERATE AI SUMMARY</>
            )}
          </button>
        </div>

        {/* Selected FIR Preview */}
        {selectedFir && (
          <div className="report-fir-preview">
            <h4 className="report-preview-title">📋 SELECTED CASE PREVIEW</h4>
            <div className="report-preview-grid">
              <div className="report-preview-item">
                <span className="report-preview-label">FIR NUMBER</span>
                <span className="report-preview-value">
                  {selectedFir.firNumber}
                </span>
              </div>
              <div className="report-preview-item">
                <span className="report-preview-label">TITLE</span>
                <span className="report-preview-value">
                  {selectedFir.title}
                </span>
              </div>
              <div className="report-preview-item">
                <span className="report-preview-label">TYPE</span>
                <span className="report-preview-value">
                  {selectedFir.type}
                </span>
              </div>
              <div className="report-preview-item">
                <span className="report-preview-label">STATUS</span>
                <span className="report-preview-value">
                  {selectedFir.status}
                </span>
              </div>
              <div className="report-preview-item">
                <span className="report-preview-label">LOCATION</span>
                <span className="report-preview-value">
                  {selectedFir.incidentLocation}
                </span>
              </div>
              <div className="report-preview-item">
                <span className="report-preview-label">COMPLAINANT</span>
                <span className="report-preview-value">
                  {selectedFir.complainantName}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Messages */}
        {error && <div className="report-msg report-msg-error">⚠️ {error}</div>}
        {success && (
          <div className="report-msg report-msg-success">{success}</div>
        )}
      </div>

      {/* Summary History */}
      <section style={{ marginTop: "2.5rem" }}>
        <SummaryHistory
          reports={reports}
          onDelete={handleDelete}
          loading={loading}
        />
      </section>
    </div>
  );
}
