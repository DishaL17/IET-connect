import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../api/endpoints";
import { useAuth } from "../../context/AuthContext";
import "../../styles/login.css";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass1, setShowPass1] = useState(false);
  const [showPass2, setShowPass2] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusType, setStatusType] = useState("info");
  const [statusText, setStatusText] = useState("");
  const [subText, setSubText] = useState("");
  const [showStatus, setShowStatus] = useState(false);

  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleRegister = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    setShowStatus(true);

    if (!cleanName || !cleanEmail) {
      setStatusType("error");
      setStatusText("Please enter your full name and email.");
      setSubText("");
      return;
    }

    if (password.length < 6) {
      setStatusType("error");
      setStatusText("Password must be at least 6 characters long.");
      setSubText("");
      return;
    }

    if (password !== confirmPassword) {
      setStatusType("error");
      setStatusText("Passwords do not match.");
      setSubText("");
      return;
    }

    setStatusType("info");
    setStatusText("Connecting to server...");
    setSubText("Creating your IET Connect account...");
    setLoading(true);

    try {
      const res = await authApi.register({
        name: cleanName,
        email: cleanEmail,
        password
      });

      setStatusType("success");
      setStatusText(res?.message || "Registration successful!");

      if (res && res.token && res.user) {
        setSubText("Signing you in...");
        login(res.token, res.user);
        setTimeout(() => {
          navigate("/", { replace: true });
        }, 700);
      } else {
        setSubText("Redirecting to login...");
        setTimeout(() => {
          navigate("/login", { state: { email: cleanEmail, justRegistered: true } });
        }, 1200);
      }
    } catch (err) {
      setStatusType("error");
      setStatusText(err.message || "Registration failed.");
      setSubText("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="login-box">
        <div className="logo-container">
          <div className="auth-logo-icon">
            <img src="/login-logo.png" alt="IET Connect Logo" />
          </div>
          <div className="logo-text">IET Connect</div>
        </div>
        <div className="wb">Create Account!</div>
        <h2>Register</h2>

        <form id="registerform" onSubmit={handleRegister}>
          <div className="input-box">
            <input
              type="text"
              id="name"
              placeholder="Enter full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
              autoComplete="name"
            />
          </div>
          <div className="input-box">
            <input
              type="email"
              id="email"
              placeholder="Enter Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              autoComplete="email"
            />
          </div>

          <div className="input-box">
            <input
              type={showPass1 ? "text" : "password"}
              id="password"
              placeholder="Create Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              disabled={loading}
              autoComplete="new-password"
            />
            <i
              className={`fa-solid ${showPass1 ? "fa-eye-slash" : "fa-eye"}`}
              id="eye1"
              onClick={() => setShowPass1(!showPass1)}
            ></i>
          </div>

          <div className="input-box">
            <input
              type={showPass2 ? "text" : "password"}
              id="Confirmpassword"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              disabled={loading}
              autoComplete="new-password"
            />
            <i
              className={`fa-solid ${showPass2 ? "fa-eye-slash" : "fa-eye"}`}
              id="eye2"
              onClick={() => setShowPass2(!showPass2)}
            ></i>
          </div>

          <button type="submit" className="auth-btn" id="registerbtn" disabled={loading}>
            {loading && (
              <span className="btn-spinner">
                <i className="fa-solid fa-spinner fa-spin"></i>
              </span>
            )}
            <span id="btnText">{loading ? "Registering..." : "Register"}</span>
          </button>

          {showStatus && (
            <div
              id="registerStatus"
              className={`login-status-box ${statusType}`}
              role="status"
              aria-live="polite"
            >
              <div className="status-header">
                <span className="status-indicator-dot"></span>
                <span className="status-main-text" id="statusMainText">
                  {statusText}
                </span>
              </div>
              {subText && (
                <div className="status-sub-text" id="statusSubText">
                  {subText}
                </div>
              )}
            </div>
          )}

          <div className="extra">
            Already have an account? <Link to="/login">Login</Link>
          </div>
        </form>

        <div
          style={{
            marginTop: "22px",
            fontSize: "11px",
            textAlign: "center",
            color: "#64748b",
            borderTop: "1px solid #e2e8f0",
            paddingTop: "12px",
            opacity: 0.85
          }}
        >
          © 2026 IET Connect. All rights reserved.
        </div>
      </div>
    </div>
  );
}
