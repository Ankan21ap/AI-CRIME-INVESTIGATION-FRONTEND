import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../api/userApi";
import { setAuthSession } from "../utils/auth";
import "../styles/sign-login.css";

const roleOptions = [
  {
    value: "user",
    title: "User",
    description:
      "Monitor cases and receive alerts as an investigation participant.",
  },
  {
    value: "authorizer",
    title: "Authorizer",
    description:
      "Review evidence, approve workflows, and supervise investigations.",
  },
];

export default function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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
  // submit funxtion
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password.trim()
    ) {
      setStatus("Please complete your name, email, and password.");
      setIsSuccess(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setStatus("Passwords do not match.");
      setIsSuccess(false);
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await signup({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password.trim(),
        role: formData.role,
      });

      setStatus(response?.data?.message || "Account created successfully.");
      setIsSuccess(true);
      if (response?.data?.token && response?.data?.user) {
        setAuthSession(response.data.token, response.data.user);
        window.dispatchEvent(new Event("auth-change"));
      }
      window.setTimeout(() => navigate("/dashboard"), 900);
    } catch (error) {
      setStatus(
        error?.response?.data?.message ||
          "Unable to create your account right now.",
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
            <span className="signin-pill">Create account</span>
            <h1 className="signin-title">
              Join the Sentinel investigation network
            </h1>
            <p className="signin-subtitle">
              Create a secure account as a user or an authorizer and start
              collaborating across live investigations.
            </p>
          </div>

          <ul className="signin-list" aria-label="Signup benefits">
            <li>Manage case visibility with role-based permissions</li>
            <li>Coordinate evidence and approvals in one place</li>
            <li>Access the command center instantly after activation</li>
          </ul>
        </div>

        <div className="signin-panel">
          <form className="signin-form" onSubmit={handleSubmit}>
            <label className="signin-label" htmlFor="name">
              Full name
              <input
                id="name"
                name="name"
                className="signin-input"
                type="text"
                placeholder="Aarav Singh"
                value={formData.name}
                onChange={handleChange}
              />
            </label>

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
                placeholder="Create a strong password"
                value={formData.password}
                onChange={handleChange}
              />
            </label>

            <label className="signin-label" htmlFor="confirmPassword">
              Confirm password
              <input
                id="confirmPassword"
                name="confirmPassword"
                className="signin-input"
                type="password"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </label>

            <button
              className="signin-button"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating account..." : "Create account"}
            </button>

            <div className={`signin-status ${isSuccess ? "success" : ""}`}>
              {status}
            </div>

            <div className="signin-meta">
              <span>Already have an account?</span>
              <Link className="signin-link" to="/signin">
                Sign in
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
