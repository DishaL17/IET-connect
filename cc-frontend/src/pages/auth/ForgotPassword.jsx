import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../api/endpoints";
import "../../styles/login.css";

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const navigate = useNavigate();

  const handleSendCode = async (e) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });
    setLoading(true);

    try {
      const res = await authApi.forgotPasswordVerifyEmail(email);
      setStep(2);
      setMessage({ text: res?.message || "Code sent! (Test code: 1234)", type: "success" });
    } catch (err) {
      setMessage({ text: err.message || "Email verification failed.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });

    if (newPassword !== confirmNewPassword) {
      setMessage({ text: "Passwords do not match.", type: "error" });
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.forgotPasswordReset({
        email,
        code: verificationCode,
        newPassword
      });
      setMessage({ text: res?.message || "Password reset successfully! Redirecting to login...", type: "success" });
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setMessage({ text: err.message || "Password reset failed.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="login-box">
      <div className="logo-container">
        <div className="auth-logo-icon">
          <img src="/login-logo.png" alt="Logo" />
        </div>
        <div className="logo-text">IET Connect</div>
      </div>
      <h2 id="pageTitle">Forgot Password</h2>

      {message.text && (
        <div
          style={{
            padding: "10px",
            borderRadius: "8px",
            fontSize: "13px",
            marginBottom: "15px",
            textAlign: "center",
            background: message.type === "success" ? "#dcfce7" : "#fee2e2",
            color: message.type === "success" ? "#166534" : "#991b1b"
          }}
        >
          {message.text}
        </div>
      )}

      {step === 1 ? (
        <form id="emailForm" onSubmit={handleSendCode}>
          <div
            className="step-desc"
            style={{
              fontSize: "14px",
              color: "#64748b",
              textAlign: "center",
              marginBottom: "20px",
              lineHeight: 1.5
            }}
          >
            Enter your registered college email address and we will simulate sending a 4-digit verification code.
          </div>
          <div className="input-box">
            <input
              type="email"
              id="email"
              placeholder="Enter Registered Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="auth-btn" id="sendBtn" disabled={loading}>
            {loading ? "Sending..." : "Send Verification Code"}
          </button>
          <Link
            to="/login"
            className="back-to-login"
            style={{
              display: "block",
              textAlign: "center",
              marginTop: "15px",
              fontSize: "14px",
              color: "#2f7e78",
              textDecoration: "none",
              fontWeight: 700
            }}
          >
            ← Back to Login
          </Link>
        </form>
      ) : (
        <form id="resetForm" onSubmit={handleResetPassword}>
          <div
            className="step-desc"
            style={{
              color: "#1b8843",
              fontWeight: 600,
              fontSize: "14px",
              textAlign: "center",
              marginBottom: "20px",
              lineHeight: 1.5
            }}
          >
            Simulation: 4-digit code sent! (Use test code: 1234)
          </div>
          <div className="input-box">
            <input
              type="text"
              id="verificationCode"
              placeholder="Enter 4-digit Code (e.g. 1234)"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              required
            />
          </div>
          <div className="input-box">
            <input
              type="password"
              id="newPassword"
              placeholder="Enter New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div className="input-box">
            <input
              type="password"
              id="confirmNewPassword"
              placeholder="Confirm New Password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setStep(1);
            }}
            className="back-to-login"
            style={{
              display: "block",
              textAlign: "center",
              marginTop: "15px",
              fontSize: "14px",
              color: "#2f7e78",
              textDecoration: "none",
              fontWeight: 700
            }}
          >
            ← Back
          </a>
        </form>
      )}

      <div
        style={{
          marginTop: "25px",
          fontSize: "11px",
          textAlign: "center",
          color: "var(--muted, #64748b)",
          borderTop: "1px solid #cbd5e1",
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
