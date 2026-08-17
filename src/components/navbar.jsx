import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearAuthSession, getAuthToken, getAuthUser } from "../utils/auth";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAuthToken()));
  const [user, setUser] = useState(() => getAuthUser());
  const location = useLocation();
  const navigate = useNavigate();

  // Re-sync auth state whenever the route changes or auth event is dispatched
  useEffect(() => {
    const updateAuth = () => {
      setIsAuthenticated(Boolean(getAuthToken()));
      setUser(getAuthUser());
    };

    updateAuth();
    window.addEventListener("auth-change", updateAuth);
    return () => window.removeEventListener("auth-change", updateAuth);
  }, [location.pathname]);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  const isActive = (path) => location.pathname === path;

  const handleSignOut = () => {
    clearAuthSession();
    setIsAuthenticated(false);
    setUser(null);
    closeMenu();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-name">Sentinel</span>
        </Link>

        <div className={`navbar-menu ${isOpen ? "active" : ""}`}>
          {/* Home is always visible */}
          <Link
            to="/"
            className={`nav-link ${isActive("/") ? "active" : ""}`}
            onClick={closeMenu}
          >
            Home
          </Link>

          {/* Protected links — only show when logged in */}
          {isAuthenticated && (
            <>
              <Link
                to="/dashboard"
                className={`nav-link ${isActive("/dashboard") ? "active" : ""}`}
                onClick={closeMenu}
              >
                Dashboard
              </Link>
              {user?.role === "authorizer" && (
                <>
                  <Link
                    to="/fir"
                    className={`nav-link ${isActive("/fir") ? "active" : ""}`}
                    onClick={closeMenu}
                  >
                    FIR Log
                  </Link>
                  <Link
                    to="/case"
                    className={`nav-link ${isActive("/case") ? "active" : ""}`}
                    onClick={closeMenu}
                  >
                    Evidence Vault
                  </Link>
                </>
              )}
              <Link
                to="/emergency-sms"
                className={`nav-link ${isActive("/emergency-sms") ? "active" : ""}`}
                onClick={closeMenu}
              >
                Emergency SMS
              </Link>
              <Link
                to="/chatbot"
                className={`nav-link ${isActive("/chatbot") || isActive("/chartbot") ? "active" : ""}`}
                onClick={closeMenu}
              >
                AI Assistant
              </Link>
              <Link
                to="/report-summary"
                className={`nav-link ${isActive("/report-summary") ? "active" : ""}`}
                onClick={closeMenu}
              >
                Report Summary
              </Link>
            </>
          )}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              {/* User role badge */}
              <span
                className="nav-user-badge"
                title={`Logged in as ${user?.email}`}
              >
                <span className="nav-user-dot" />
                {user?.name?.split(" ")[0] || "Officer"}
                {user?.role === "authorizer" && (
                  <span className="nav-role-tag">AUTH</span>
                )}
              </span>
              <button
                type="button"
                className="btn-outline"
                onClick={handleSignOut}
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="btn-outline"
              onClick={closeMenu}
            >
              Sign In
            </Link>
          )}
          <Link
            to="/dashboard"
            className="btn btn-primary"
            onClick={closeMenu}
          >
            {isAuthenticated ? "Dashboard" : "Access Portal"}
          </Link>
        </div>

        <button
          className="hamburger"
          onClick={toggleMenu}
          aria-label="Toggle menu"
          aria-expanded={isOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
  );
}
