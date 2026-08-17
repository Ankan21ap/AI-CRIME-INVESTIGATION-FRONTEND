import { useEffect, useState } from "react";
import { getFirs, updateFir, deleteFir } from "../api/firapi";

export default function Case() {
  const [cases, setCases] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const normalizeStatus = (status) => {
    switch (status) {
      case "Pending":
      case "pending":
        return "pending";
      case "Investigating":
      case "investigating":
        return "investigating";
      case "Closed":
      case "closed":
        return "closed";
      default:
        return "pending";
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const apiStatus = newStatus.charAt(0).toUpperCase() + newStatus.slice(1);
      await updateFir(id, { status: apiStatus });
      setCases((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, status: normalizeStatus(newStatus) } : c,
        ),
      );
    } catch (err) {
      alert(
        "Failed to update case status: " +
          (err?.response?.data?.message || err.message),
      );
    }
  };

  const handleDeleteCase = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this case record permanently?",
      )
    )
      return;
    try {
      await deleteFir(id);
      setCases((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert(
        "Failed to delete case: " +
          (err?.response?.data?.message || err.message),
      );
    }
  };

  useEffect(() => {
    const loadCases = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await getFirs();
        const list = Array.isArray(response.data) ? response.data : [];
        const mapped = list.map((fir) => ({
          id: fir._id,
          name: fir.complainantName,
          title: fir.title,
          phone: fir.complainantPhone,
          address: fir.incidentLocation,
          cliffication: fir.type,
          caseId: fir.firNumber || fir._id,
          evidenceType: fir.evidence?.[0]?.fileType || "other",
          description: fir.description || "No description provided",
          image: fir.evidence?.[0]?.url || null,
          uploadedBy:
            fir.reports?.[fir.reports.length - 1]?.generatedBy ||
            fir.complainantName ||
            "Unknown",
          status: normalizeStatus(fir.status),
          createdAt:
            fir.createdAt || fir.incidentDate || new Date().toISOString(),
        }));
        setCases(mapped);
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to fetch case data");
        setCases([]);
      } finally {
        setLoading(false);
      }
    };

    loadCases();
  }, []);

  const filteredCases =
    filterStatus === "all"
      ? cases
      : cases.filter((c) => c.status === filterStatus);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "closed":
        return "badge verified";
      case "pending":
        return "badge pending";
      case "investigating":
        return "badge open";
      default:
        return "badge";
    }
  };

  const getEvidenceIcon = (type) => {
    const icons = {
      image: "🖼️",
      video: "🎥",
      document: "📄",
      audio: "🎵",
      other: "📎",
    };
    return icons[type] || "📎";
  };

  return (
    <div className="page">
      <section className="hero">
        <span className="eyebrow">DIGITAL FORENSIC ARCHIVE</span>
        <h1>Case Directory & Evidence Vault</h1>
        <p className="hero-text">
          Access verified digital forensic records, manage investigation statuses, and review evidentiary files.
        </p>
      </section>

      {/* Filter Toolbar */}
      <div
        style={{
          marginTop: "1.5rem",
          padding: "1.25rem",
          borderRadius: "var(--radius-md, 10px)",
          background: "#f8fafc",
          border: "1px solid var(--border-subtle, #e2e8f0)",
        }}
      >
        <h4
          style={{
            margin: "0 0 0.85rem 0",
            fontFamily: "var(--font-hud)",
            fontSize: "0.82rem",
            color: "var(--primary, #3674b5)",
            letterSpacing: "0.04em",
            fontWeight: 700,
            textTransform: "uppercase",
          }}
        >
          Filter Records by Status
        </h4>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            onClick={() => setFilterStatus("all")}
            className={`btn ${filterStatus === "all" ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1, minWidth: "120px" }}
          >
            All Cases ({cases.length})
          </button>
          <button
            onClick={() => setFilterStatus("pending")}
            className={`btn ${filterStatus === "pending" ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1, minWidth: "120px" }}
          >
            Pending ({cases.filter((c) => c.status === "pending").length})
          </button>
          <button
            onClick={() => setFilterStatus("investigating")}
            className={`btn ${filterStatus === "investigating" ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1, minWidth: "120px" }}
          >
            Investigating ({cases.filter((c) => c.status === "investigating").length})
          </button>
          <button
            onClick={() => setFilterStatus("closed")}
            className={`btn ${filterStatus === "closed" ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1, minWidth: "120px" }}
          >
            Closed ({cases.filter((c) => c.status === "closed").length})
          </button>
        </div>
      </div>

      {loading && (
        <p style={{ marginTop: "1.5rem", color: "var(--text-secondary)" }}>
          Loading case records...
        </p>
      )}
      {error && (
        <div className="report-msg report-msg-error" style={{ marginTop: "1rem" }}>
          {error}
        </div>
      )}

      {/* Cases List */}
      <section className="features" style={{ marginTop: "2rem" }}>
        {!loading && filteredCases.length === 0 ? (
          <div
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: "3.5rem 1.5rem",
              background: "var(--soft-bg, #d1f8ef)",
              border: "1px dashed rgba(54, 116, 181, 0.35)",
              borderRadius: "var(--radius-md, 10px)",
              color: "var(--primary, #3674b5)",
              fontWeight: 600,
              fontSize: "0.95rem",
            }}
          >
            No case records found for the selected filter.
          </div>
        ) : (
          filteredCases.map((caseItem) => (
            <article className="card" key={caseItem.id}>
              <div>
                <div className="case-head">
                  {caseItem.image && (
                    <img
                      src={caseItem.image}
                      alt="Evidence"
                      style={{
                        width: "100%",
                        height: "180px",
                        objectFit: "cover",
                        borderRadius: "var(--radius-sm, 6px)",
                        marginBottom: "0.5rem",
                      }}
                    />
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "1rem" }}>
                        {getEvidenceIcon(caseItem.evidenceType)} {caseItem.caseId}
                      </h3>
                      {caseItem.title && (
                        <p style={{ margin: "0.2rem 0 0", color: "var(--primary, #3674b5)", fontWeight: 600, fontSize: "0.85rem" }}>
                          {caseItem.title}
                        </p>
                      )}
                    </div>
                    <span className={getStatusBadgeClass(caseItem.status)}>
                      {caseItem.status}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <div style={{ marginTop: "0.65rem" }}>
                  <p className="meta" style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
                    <strong style={{ color: "var(--text-primary)", display: "block", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "0.15rem" }}>
                      Description
                    </strong>
                    {caseItem.description}
                  </p>
                </div>

                {/* Other Details */}
                <div
                  style={{
                    marginTop: "0.85rem",
                    borderTop: "1px solid var(--border-subtle, #e2e8f0)",
                    paddingTop: "0.75rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.35rem",
                  }}
                >
                  {caseItem.name && (
                    <p className="meta" style={{ fontSize: "0.82rem", margin: 0 }}>
                      <strong style={{ color: "var(--text-primary)" }}>Complainant: </strong> {caseItem.name}
                    </p>
                  )}
                  {caseItem.phone && (
                    <p className="meta" style={{ fontSize: "0.82rem", margin: 0 }}>
                      <strong style={{ color: "var(--text-primary)" }}>Phone: </strong> {caseItem.phone}
                    </p>
                  )}
                  {caseItem.address && (
                    <p className="meta" style={{ fontSize: "0.82rem", margin: 0 }}>
                      <strong style={{ color: "var(--text-primary)" }}>Location: </strong> {caseItem.address}
                    </p>
                  )}
                  {caseItem.cliffication && (
                    <p className="meta" style={{ fontSize: "0.82rem", margin: 0 }}>
                      <strong style={{ color: "var(--text-primary)" }}>Type: </strong> {caseItem.cliffication}
                    </p>
                  )}
                  <p className="meta" style={{ fontSize: "0.82rem", margin: 0 }}>
                    <strong style={{ color: "var(--text-primary)" }}>Recorded: </strong> {new Date(caseItem.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div
                style={{
                  marginTop: "1.25rem",
                  paddingTop: "0.85rem",
                  borderTop: "1px solid var(--border-subtle, #e2e8f0)",
                  display: "flex",
                  gap: "0.5rem",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "flex-end",
                }}
              >
                {caseItem.status === "pending" && (
                  <button
                    onClick={() => handleUpdateStatus(caseItem.id, "Investigating")}
                    className="btn btn-primary"
                    style={{ fontSize: "0.78rem", padding: "0.35rem 0.75rem" }}
                  >
                    Start Investigation
                  </button>
                )}

                {caseItem.status === "investigating" && (
                  <>
                    <button
                      onClick={() => handleUpdateStatus(caseItem.id, "Pending")}
                      className="btn btn-secondary"
                      style={{ fontSize: "0.78rem", padding: "0.35rem 0.75rem" }}
                    >
                      Back to Pending
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(caseItem.id, "Closed")}
                      className="btn btn-primary"
                      style={{ fontSize: "0.78rem", padding: "0.35rem 0.75rem" }}
                    >
                      Close Case
                    </button>
                  </>
                )}

                {caseItem.status === "closed" && (
                  <button
                    onClick={() => handleDeleteCase(caseItem.id)}
                    className="btn btn-danger"
                    style={{ fontSize: "0.78rem", padding: "0.35rem 0.75rem" }}
                  >
                    Delete Record
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
