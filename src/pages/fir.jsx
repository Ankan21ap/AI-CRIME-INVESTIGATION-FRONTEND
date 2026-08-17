import { useState } from "react";
import { createFir } from "../api/firapi";

export default function Fir() {
  const [formData, setFormData] = useState({
    firNumber: "",
    title: "",
    description: "",
    complainantName: "",
    complainantPhone: "",
    incidentDate: "",
    incidentLocation: "",
    type: "Other",
    status: "Pending",
    attachedFiles: [],
    reports: [],
  });

  const [reportContent, setReportContent] = useState("");
  const [officerName, setOfficerName] = useState("");
  const [loading, setLoading] = useState(false);

  // handle change for form fields
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // handle file input change
  const handleFileChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      attachedFiles: Array.from(e.target.files),
    }));
  };

  // add report to the reports array
  const handleAddReport = () => {
    if (!officerName.trim()) {
      alert("Please specify the Officer Name logging this update.");
      return;
    }
    if (reportContent.trim()) {
      setFormData((prev) => ({
        ...prev,
        reports: [
          ...prev.reports,
          {
            reportContent: reportContent.trim(),
            generatedBy: officerName.trim(),
            reportDate: new Date().toISOString(),
          },
        ],
      }));
      setReportContent("");
      setOfficerName("");
    }
  };
  // remove report from the reports array
  const handleRemoveReport = (index) => {
    setFormData((prev) => ({
      ...prev,
      reports: prev.reports.filter((_, i) => i !== index),
    }));
  };

  // handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();

      data.append("firNumber", formData.firNumber);
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("complainantName", formData.complainantName);
      data.append("complainantPhone", formData.complainantPhone);
      data.append("incidentDate", formData.incidentDate);
      data.append("incidentLocation", formData.incidentLocation);
      data.append("type", formData.type);
      data.append("status", formData.status);

      // reports array
      data.append("reports", JSON.stringify(formData.reports));

      // Cloudinary files
      formData.attachedFiles.forEach((file) => {
        data.append("evidence", file);
      });

      const response = await createFir(data);

      console.log(response.data);

      alert("FIR logged successfully");

      setFormData({
        firNumber: "",
        title: "",
        description: "",
        complainantName: "",
        complainantPhone: "",
        incidentDate: "",
        incidentLocation: "",
        type: "Other",
        status: "Pending",
        attachedFiles: [],
        reports: [],
      });
    } catch (err) {
      console.error(err);
      alert(`Error: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <section className="hero">
        <span className="eyebrow">E-POLICING REGISTRY</span>
        <h1>File First Information Report</h1>
        <p className="hero-text">
          Log incident profiles, compile official descriptions, and attach
          preliminary reports securely.
        </p>
      </section>

      <section className="ops-panel" style={{ gridTemplateColumns: "1fr" }}>
        <form className="case-form" onSubmit={handleSubmit}>
          <h3>FIR Logging Form</h3>

          {/* Row 1: FIR Number & Title */}
          <div className="grid">
            <label>
              FIR Registry Number *
              <input
                type="text"
                name="firNumber"
                value={formData.firNumber}
                onChange={handleChange}
                placeholder="e.g., FIR-2026-0891"
                required
              />
            </label>
            <label>
              Incident Title *
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Cyber intrusion attempt / physical theft"
                required
              />
            </label>
          </div>

          {/* Row 2: Complainant Info */}
          <div className="grid">
            <label>
              Complainant Full Name *
              <input
                type="text"
                name="complainantName"
                value={formData.complainantName}
                onChange={handleChange}
                placeholder="Full legal name of the filer"
                required
              />
            </label>
            <label>
              Contact Phone
              <input
                type="tel"
                name="complainantPhone"
                value={formData.complainantPhone}
                onChange={handleChange}
                placeholder="e.g., +91 XXXXX XXXXX"
                required
              />
            </label>
          </div>

          {/* Row 3: Crime Type & File Upload */}
          <div className="grid">
            <label>
              Incident Classification *
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="Theft">Theft / Larceny</option>
                <option value="Assault">Physical Assault</option>
                <option value="Fraud">Financial Fraud / Scam</option>
                <option value="Other">Other Category</option>
              </select>
            </label>
            <div>
              <label htmlFor="fir-file-upload">Evidence Files (Video / Photo)</label>
              <input
                type="file"
                name="evidence"
                accept="image/*,video/*"
                multiple
                onChange={handleFileChange}
                style={{ display: "none" }}
                id="fir-file-upload"
              />
              <label
                htmlFor="fir-file-upload"
                style={{
                  border: "1.5px dashed #cbd5e1",
                  background: "#f8fafc",
                  borderRadius: "var(--radius-sm, 6px)",
                  padding: "0.6rem 0.9rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                  transition: "all 200ms ease",
                  color:
                    formData.attachedFiles.length > 0
                      ? "var(--primary, #3674b5)"
                      : "var(--text-secondary, #64748b)",
                  borderColor:
                    formData.attachedFiles.length > 0
                      ? "var(--primary, #3674b5)"
                      : "#cbd5e1",
                  minHeight: "41.5px",
                }}
              >
                <span
                  style={{
                    textOverflow: "ellipsis",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    maxWidth: "200px",
                  }}
                >
                  {formData.attachedFiles.length > 0
                    ? `${formData.attachedFiles.length} file(s) selected`
                    : "Choose image / video"}
                </span>
                <span>📤</span>
              </label>
            </div>
          </div>

          {/* Row 4: Incident Date & Location */}
          <div className="grid">
            <label>
              Incident Date & Time *
              <input
                type="datetime-local"
                name="incidentDate"
                value={formData.incidentDate}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Location Address *
              <input
                type="text"
                name="incidentLocation"
                value={formData.incidentLocation}
                onChange={handleChange}
                placeholder="Street address or landmark"
                required
              />
            </label>
          </div>

          {/* Full Width: Description */}
          <label style={{ gridColumn: "1 / -1", marginBottom: "1.5rem" }}>
            Comprehensive Incident Description *
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Provide a detailed timeline of events, items involved, and witness details..."
              required
            ></textarea>
          </label>

          {/* Reports Section */}
          <div
            style={{
              gridColumn: "1 / -1",
              marginTop: "1rem",
              borderTop: "1px solid var(--border-subtle, #e2e8f0)",
              paddingTop: "1.5rem",
            }}
          >
            <h4
              style={{
                margin: "0 0 1rem 0",
                color: "var(--primary, #3674b5)",
                fontFamily: "var(--font-hud)",
                fontSize: "0.88rem",
                fontWeight: 700,
              }}
            >
              📝 Officer Update Notes
            </h4>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
                marginBottom: "1rem",
              }}
            >
              <input
                type="text"
                value={officerName}
                onChange={(e) => setOfficerName(e.target.value)}
                placeholder="Officer Name (Required for updates) *"
              />
              <div
                style={{
                  display: "flex",
                  gap: "0.75rem",
                  alignItems: "stretch",
                }}
              >
                <textarea
                  value={reportContent}
                  onChange={(e) => setReportContent(e.target.value)}
                  rows="2"
                  placeholder="Log secondary officer reports, evidence notes, or field details..."
                  style={{ flex: 1 }}
                ></textarea>
                <button
                  type="button"
                  onClick={handleAddReport}
                  className="btn btn-secondary"
                  style={{ alignSelf: "flex-end", height: "fit-content" }}
                >
                  Attach Update
                </button>
              </div>
            </div>

            {/* Reports List */}
            {formData.reports.length > 0 && (
              <div
                style={{
                  background: "#f8fafc",
                  border: "1px solid var(--border-subtle, #e2e8f0)",
                  borderRadius: "var(--radius-sm, 6px)",
                  padding: "1rem",
                  marginTop: "1.5rem",
                }}
              >
                <h5
                  style={{
                    margin: "0 0 0.8rem 0",
                    color: "var(--primary, #3674b5)",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                  }}
                >
                  Attached Reports ({formData.reports.length})
                </h5>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  {formData.reports.map((report, index) => (
                    <div
                      key={index}
                      style={{
                        background: "#ffffff",
                        border: "1px solid var(--border-subtle, #e2e8f0)",
                        borderRadius: "var(--radius-sm, 6px)",
                        padding: "0.75rem",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <p
                          style={{
                            margin: "0 0 0.25rem 0",
                            fontSize: "0.9rem",
                            color: "var(--text-primary, #1f2937)",
                          }}
                        >
                          {report.reportContent}
                        </p>
                        <small
                          style={{
                            color: "var(--text-secondary, #64748b)",
                            fontSize: "0.72rem",
                          }}
                        >
                          By: {report.generatedBy} |{" "}
                          {new Date(report.reportDate).toLocaleString()}
                        </small>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveReport(index)}
                        className="btn btn-danger"
                        style={{
                          padding: "0.3rem 0.6rem",
                          fontSize: "0.7rem",
                          marginLeft: "0.75rem",
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary full"
            style={{ marginTop: "2rem" }}
            disabled={loading}
          >
            {loading
              ? "Uploading FIR Record..."
              : "Submit FIR Record"}
          </button>
        </form>
      </section>
    </div>
  );
}
