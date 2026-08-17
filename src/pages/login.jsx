import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/userApi";
import { setAuthSession } from "../utils/auth";
import "../styles/sign-login.css";

const roleOptions = [
  {
    value: "user",
    title: "User",
    description: "Access investigations and personal case views.",
  },
  {
    value: "authorizer",
    title: "Authorizer",
    description: "Review approvals, evidence, and oversee investigations.",
  },
];

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "user",
  });
  const [status, setStatus] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status) {
      setStatus("");
      setIsSuccess(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.email.trim() || !formData.password.trim()) {
      setStatus("Please enter both your email and password.");
      setIsSuccess(false);
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await login({
        email: formData.email.trim(),
        password: formData.password.trim(),
        role: formData.role,
      });

      if (response?.data?.token && response?.data?.user) {
        setAuthSession(response.data.token, response.data.user);
        // Dispatch event so Navbar updates immediately before route change
        window.dispatchEvent(new Event("auth-change"));
      }

      setStatus(
        response?.data?.message ||
          `Welcome back, ${response?.data?.user?.role || formData.role}! Redirecting to the dashboard.`,
      );
      setIsSuccess(true);
      window.setTimeout(() => navigate("/dashboard"), 650);
    } catch (error) {
      setStatus(
        error?.response?.data?.message ||
          "Unable to sign in right now. Please check your details.",
      );
      setIsSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signin-page">
      <div className="signin-card">
        <div className="signin-hero">
          <div>
            <span className="signin-pill">Secure access</span>
            <h1 className="signin-title">Sign in to the Sentinel command center</h1>
            <p className="signin-subtitle">
              Monitor live investigations, review evidence, and respond faster with
              AI-assisted case intelligence.
            </p>
          </div>

          <ul className="signin-list" aria-label="Key benefits">
            <li>Realtime case overview and live alerts</li>
            <li>Evidence vault and report review</li>
            <li>Secure access for investigators and officers</li>
          </ul>
        </div>

        <div className="signin-panel">
          <form className="signin-form" onSubmit={handleSubmit}>
            <label className="signin-label" htmlFor="email">
              Email address
              <input
                id="email"
                name="email"
                className="signin-input"
                type="email"
                placeholder="investigator@sentinel.gov"
                value={formData.email}
                onChange={handleChange}
              />
            </label>

            <label className="signin-label" htmlFor="password">
              Password
              <input
                id="password"
                name="password"
                className="signin-input"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
            </label>

            <div className="signin-row login-role-row">
              <span className="signin-role-label">Select access role</span>
              <div className="signup-role-group" role="radiogroup" aria-label="Select login role">
                {roleOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`signup-role-card ${formData.role === option.value ? "active" : ""}`}
                    onClick={() => setFormData((prev) => ({ ...prev, role: option.value }))}
                  >
                    <span className="signup-role-title">{option.title}</span>
                    <span className="signup-role-description">{option.description}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="signin-row">
              <label className="signin-check" htmlFor="remember">
                <input id="remember" type="checkbox" />
                Remember me
              </label>
              <Link className="signin-link" to="/contact">
                Forgot password?
              </Link>
            </div>

            <button className="signin-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>

            <div className={`signin-status ${isSuccess ? "success" : ""}`}>{status}</div>

            <div className="signin-meta">
              <span>New to Sentinel?</span>
              <Link className="signin-link" to="/signup">
                Create account
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
