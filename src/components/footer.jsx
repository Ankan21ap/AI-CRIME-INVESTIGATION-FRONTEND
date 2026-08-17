export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-section">
            <h3><span>🛡️</span> SENTINEL COMMAND</h3>
            <p className="footer-desc">
              Advanced AI-powered crime investigation platform and intelligence control dashboard for modern law enforcement agencies.
            </p>
            <div className="social-links">
              <a href="#" aria-label="Secure Channel 1">𝕏</a>
              <a href="#" aria-label="Secure Channel 2">in</a>
              <a href="#" aria-label="System Config">⚙️</a>
            </div>
          </div>

          <div className="footer-section">
            <h4>INTELLIGENCE SUITE</h4>
            <a href="#">AI Pattern Match</a>
            <a href="#">Evidence Ingest</a>
            <a href="#">Predictive Mapping</a>
            <a href="#">Threat Telemetry</a>
          </div>

          <div className="footer-section">
            <h4>COMMAND DECK</h4>
            <a href="#">Operations Hub</a>
            <a href="#">General Registry</a>
            <a href="#">Officer Portal</a>
            <a href="#">Emergency Comms</a>
          </div>

          <div className="footer-section">
            <h4>SECURITY LOGS</h4>
            <a href="#">TLS Encryption</a>
            <a href="#">Ledger Integrity</a>
            <a href="#">Audits Log</a>
            <a href="#">Privacy Protocol</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 SENTINEL COMMAND GRID. ALL RIGHTS RESERVED.</p>
          <p>CLASSIFICATION: SECRET // SECURED NETWORK PROTOCOL</p>
        </div>
      </div>
    </footer>
  );
}
