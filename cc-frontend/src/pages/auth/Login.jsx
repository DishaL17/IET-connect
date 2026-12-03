import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { authApi } from "../../api/endpoints";
import { useAuth } from "../../context/AuthContext";
import "../../styles/login.css";

export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [statusType, setStatusType] = useState(
    location.state?.justRegistered ? "success" : "info"
  );
  const [statusText, setStatusText] = useState(
    location.state?.justRegistered ? "Account created! Please sign in." : ""
  );
  const [subText, setSubText] = useState("");
  const [showStatus, setShowStatus] = useState(
    Boolean(location.state?.justRegistered)
  );

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setShowStatus(true);
      setStatusType("error");
      setStatusText("Please enter both email and password.");
      setSubText("");
      return;
    }

    setShowStatus(true);
    setStatusType("info");
    setStatusText("Connecting to server...");
    setSubText("Verifying your IET Connect credentials...");
    setLoading(true);

    try {
      const res = await authApi.login({ email: cleanEmail, password });
      if (res && res.token && res.user) {
        setStatusType("success");
        setStatusText("Login successful!");
        setSubText("Redirecting to campus hub...");
        login(res.token, res.user);
        navigate("/", { replace: true });
      } else {
        setStatusType("error");
        setStatusText(res?.message || "Invalid credentials.");
        setSubText("");
      }
    } catch (err) {
      setStatusType("error");
      setStatusText(err.message || "Login failed. Please check your credentials.");
      setSubText("");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setShowStatus(true);
    setStatusType("info");
    setStatusText("Signing in to IET Connect Demo...");
    setSubText("Loading Aarav Sharma (IET Demo) profile...");
    setDemoLoading(true);

    try {
      const res = await authApi.demoLogin();
      if (res && res.token && res.user) {
        setStatusType("success");
        setStatusText("IET Connect Demo ready!");
        setSubText("");
        login(res.token, res.user);
        navigate("/", { replace: true });
      } else {
        setStatusType("error");
        setStatusText(res?.message || "Could not start demo session.");
        setSubText("");
      }
    } catch (err) {
      setStatusType("error");
      setStatusText(err.message || "Demo login failed. Make sure the backend server is running.");
      setSubText("");
    } finally {
      setDemoLoading(false);
    }
  };

  const isBusy = loading || demoLoading;

  return (
    <div className="auth-wrapper">
      <div className="login-box">
        <div className="logo-container">
          <div className="auth-logo-icon">
            <img src="/login-logo.png" alt="IET Connect Logo" />
          </div>
          <div className="logo-text">IET Connect</div>
        </div>
        <div className="wb">Welcome Back!</div>
        <h2>Login</h2>

        <form id="loginForm" onSubmit={handleLogin}>
          <div className="input-box">
            <input
              type="email"
              id="email"
              placeholder="Enter Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isBusy}
              autoComplete="username"
            />
          </div>

          <div className="input-box">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isBusy}
              autoComplete="current-password"
            />
            <i
              className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
              id="eye"
              onClick={() => setShowPassword(!showPassword)}
            ></i>
          </div>

          <button type="submit" className="auth-btn" id="loginbtn" disabled={isBusy}>
            {loading && (
              <span className="btn-spinner">
                <i className="fa-solid fa-spinner fa-spin"></i>
              </span>
            )}
            <span id="btnText">{loading ? "Logging in..." : "Login"}</span>
          </button>

          <div className="auth-divider">or</div>

          <button
            type="button"
            className="demo-btn"
            onClick={handleDemoLogin}
            disabled={isBusy}
          >
            {demoLoading ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Loading Demo...
              </>
            ) : (
              <>
                <i className="fa-solid fa-graduation-cap"></i> Try IET Connect Demo
              </>
            )}
          </button>

          {showStatus && (
            <div
              id="loginStatus"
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
            Don't have an account? <Link to="/register">Register</Link>
          </div>
          <div className="extra" style={{ marginTop: "10px" }}>
            <Link
              to="/forgot-password"
              style={{ fontSize: "13px", fontWeight: 600, textDecoration: "none", color: "#4aa39c" }}
            >
              Forgot Password?
            </Link>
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
