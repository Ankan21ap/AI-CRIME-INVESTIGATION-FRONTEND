export default function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-text">
          <p className="header-badge">🚨 Intelligence-Driven Policing</p>
          <h1 className="header-title">AI-Based Crime Investigation System</h1>
          <p className="header-subtitle">
            Leverage advanced AI to connect evidence, prioritize leads, and
            accelerate investigations. Real-time case management for modern law
            enforcement.
          </p>

          <div className="header-buttons">
            <button className="btn-primary btn-large">
              Start Investigation
            </button>
            <button className="btn-secondary btn-large">View Demo</button>
          </div>

          <div className="header-stats">
            <div className="stat-item">
              <span className="stat-number">2.4K+</span>
              <span className="stat-label">Cases Solved</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">98%</span>
              <span className="stat-label">Accuracy Rate</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">24/7</span>
              <span className="stat-label">Monitoring</span>
            </div>
          </div>
        </div>

        <div className="header-visual">
          <div className="visual-box visual-box-1"></div>
          <div className="visual-box visual-box-2"></div>
          <div className="visual-box visual-box-3"></div>
        </div>
      </div>
    </header>
  );
}
