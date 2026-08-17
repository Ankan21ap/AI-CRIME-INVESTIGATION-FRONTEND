import SummaryCard from "./SummaryCard";

export default function SummaryHistory({ reports, onDelete, loading }) {
  if (loading) {
    return (
      <div className="summary-history-loading">
        <div className="summary-spinner" />
        <p>Loading past summaries...</p>
      </div>
    );
  }

  if (!reports || reports.length === 0) {
    return (
      <div className="summary-history-empty">
        <span className="summary-empty-icon">📂</span>
        <p>NO AI SUMMARIES GENERATED YET</p>
        <span className="summary-empty-sub">
          Select a FIR above and click &quot;Generate AI Summary&quot; to create your first
          report.
        </span>
      </div>
    );
  }

  return (
    <div className="summary-history">
      <div className="summary-history-header">
        <h3>📑 GENERATED SUMMARIES</h3>
        <span className="summary-count">{reports.length} report(s)</span>
      </div>
      <div className="summary-history-grid">
        {reports.map((report) => (
          <SummaryCard key={report._id} report={report} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}
