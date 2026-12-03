import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { profileApi, feedbackApi } from "../../api/endpoints";
import "../../styles/setting.css";

export default function SettingsPage() {
  const { user, logout, refreshProfile } = useAuth();

  // Active view: 'main' | 'edit-profile' | 'verification' | 'password' | 'about' | 'feedback' | 'qa'
  const [currentView, setCurrentView] = useState("main");
  const [submitting, setSubmitting] = useState(false);

  // Edit Profile State
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone_no || "",
    dept: user?.branch || "",
    bio: user?.bio || ""
  });
  const [profileStatus, setProfileStatus] = useState({ text: "", type: "" });

  // Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passStatus, setPassStatus] = useState({ text: "", type: "" });

  // Verification State
  const [studentId, setStudentId] = useState(user?.rollNumber || "");
  const [verifStatus, setVerifStatus] = useState({ text: "", type: "" });

  // Feedback State
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackStatus, setFeedbackStatus] = useState({ text: "", type: "" });

  useEffect(() => {
    if (user?._id) {
      profileApi
        .getProfile(user._id)
        .then((p) => {
          if (p) {
            setProfileData({
              name: p.name || "",
              email: p.email || "",
              phone: p.phone_no || "",
              dept: p.branch || "",
              bio: p.bio || ""
            });
            if (p.rollNumber) setStudentId(p.rollNumber);
          }
        })
        .catch(console.warn);
    }
  }, [user?._id]);

  const openView = (view) => {
    setProfileStatus({ text: "", type: "" });
    setPassStatus({ text: "", type: "" });
    setVerifStatus({ text: "", type: "" });
    setFeedbackStatus({ text: "", type: "" });
    setCurrentView(view);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setProfileStatus({ text: "", type: "" });
    try {
      await profileApi.updateProfile(user._id, {
        name: profileData.name.trim(),
        phone_no: profileData.phone.trim(),
        branch: profileData.dept.trim(),
        bio: profileData.bio.trim()
      });
      await refreshProfile();
      setProfileStatus({ text: "Profile updated successfully!", type: "success" });
    } catch (err) {
      setProfileStatus({ text: err.message || "Failed to update profile.", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassStatus({ text: "", type: "" });

    if (newPassword.length < 6) {
      setPassStatus({ text: "New password must be at least 6 characters.", type: "error" });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassStatus({ text: "New passwords do not match.", type: "error" });
      return;
    }

    setSubmitting(true);
    try {
      await profileApi.changePassword(user._id, {
        currentPassword,
        newPassword
      });
      setPassStatus({ text: "Password updated successfully!", type: "success" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPassStatus({ text: err.message || "Failed to update password.", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerificationSubmit = async (e) => {
    e.preventDefault();
    setVerifStatus({ text: "", type: "" });
    setSubmitting(true);
    try {
      await profileApi.submitVerification(user._id, {
        rollNumber: studentId.trim()
      });
      await refreshProfile();
      setVerifStatus({
        text: "Verification details submitted for admin review!",
        type: "success"
      });
    } catch (err) {
      setVerifStatus({ text: err.message || "Failed to submit verification.", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setFeedbackStatus({ text: "", type: "" });
    setSubmitting(true);
    try {
      await feedbackApi.sendFeedback({
        userId: user?._id,
        message: feedbackText.trim()
      });
      setFeedbackStatus({ text: "Feedback sent! Thank you.", type: "success" });
      setFeedbackText("");
    } catch (err) {
      setFeedbackStatus({ text: err.message || "Failed to send feedback.", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const avatarInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";
  const verifState = user?.isVerified
    ? "verified"
    : user?.verificationStatus === "pending"
    ? "pending"
    : "unverified";
  const verifLabel =
    verifState === "verified"
      ? "Verified"
      : verifState === "pending"
      ? "Pending"
      : "Unverified";

  // Sub-view: Edit Profile
  if (currentView === "edit-profile") {
    return (
      <div className="settings-page-wrapper">
        <div className="settings-container">
          <div className="settings-header">
            <h1 className="settings-title">Edit Profile</h1>
            <button type="button" onClick={() => openView("main")} className="settings-back-btn">
              ← Back
            </button>
          </div>
          {profileStatus.text && (
            <div className={`settings-alert ${profileStatus.type}`}>{profileStatus.text}</div>
          )}
          <form onSubmit={handleProfileSubmit}>
            <div className="settings-form-group">
              <label className="settings-label">Name</label>
              <input
                type="text"
                className="settings-input"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                required
              />
            </div>
            <div className="settings-form-group">
              <label className="settings-label">Email</label>
              <input
                type="email"
                disabled
                className="settings-input"
                value={profileData.email}
                style={{ background: "#f1f5f9", cursor: "not-allowed", color: "#64748b" }}
              />
            </div>
            <div className="settings-form-group">
              <label className="settings-label">Phone Number</label>
              <input
                type="text"
                className="settings-input"
                value={profileData.phone}
                onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                placeholder="Enter phone number"
              />
            </div>
            <div className="settings-form-group">
              <label className="settings-label">Department / Branch</label>
              <input
                type="text"
                className="settings-input"
                value={profileData.dept}
                onChange={(e) => setProfileData({ ...profileData, dept: e.target.value })}
                placeholder="e.g. Computer Engineering"
              />
            </div>
            <div className="settings-form-group">
              <label className="settings-label">Bio</label>
              <textarea
                rows={3}
                className="settings-textarea"
                value={profileData.bio}
                onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                placeholder="Tell about yourself..."
              />
            </div>
            <button type="submit" className="settings-btn" disabled={submitting}>
              {submitting ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Sub-view: Password
  if (currentView === "password") {
    return (
      <div className="settings-page-wrapper">
        <div className="settings-container" style={{ maxWidth: "520px" }}>
          <div className="settings-header">
            <h1 className="settings-title">Change Password</h1>
            <button type="button" onClick={() => openView("main")} className="settings-back-btn">
              ← Back
            </button>
          </div>
          {passStatus.text && (
            <div className={`settings-alert ${passStatus.type}`}>{passStatus.text}</div>
          )}
          <form onSubmit={handlePasswordSubmit}>
            <div className="settings-form-group">
              <label className="settings-label">Current Password</label>
              <input
                type="password"
                required
                className="settings-input"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="settings-form-group">
              <label className="settings-label">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                className="settings-input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="settings-form-group">
              <label className="settings-label">Confirm New Password</label>
              <input
                type="password"
                required
                minLength={6}
                className="settings-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="settings-btn" disabled={submitting}>
              {submitting ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Sub-view: Verification
  if (currentView === "verification") {
    return (
      <div className="settings-page-wrapper">
        <div className="settings-container" style={{ maxWidth: "520px" }}>
          <div className="settings-header">
            <h1 className="settings-title">Student Verification</h1>
            <button type="button" onClick={() => openView("main")} className="settings-back-btn">
              ← Back
            </button>
          </div>
          {verifStatus.text && (
            <div className={`settings-alert ${verifStatus.type}`}>{verifStatus.text}</div>
          )}
          <form onSubmit={handleVerificationSubmit}>
            <p style={{ fontSize: "14px", color: "#64748b", margin: "0 0 14px" }}>
              Current status: <strong>{verifLabel}</strong>. Submit your college enrollment or roll number for your student verification badge.
            </p>
            <div className="settings-form-group">
              <label className="settings-label">College Enrollment / Roll Number</label>
              <input
                type="text"
                required
                className="settings-input"
                placeholder="e.g. 24C0001"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              />
            </div>
            <button type="submit" className="settings-btn" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Verification"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Sub-view: Feedback
  if (currentView === "feedback") {
    return (
      <div className="settings-page-wrapper">
        <div className="settings-container" style={{ maxWidth: "520px" }}>
          <div className="settings-header">
            <h1 className="settings-title">Feedback</h1>
            <button type="button" onClick={() => openView("main")} className="settings-back-btn">
              ← Back
            </button>
          </div>
          {feedbackStatus.text && (
            <div className={`settings-alert ${feedbackStatus.type}`}>{feedbackStatus.text}</div>
          )}
          <form onSubmit={handleFeedbackSubmit}>
            <p style={{ fontSize: "14px", color: "#64748b", margin: "0 0 14px" }}>
              We'd love to hear your thoughts and suggestions for improving IET Connect!
            </p>
            <div className="settings-form-group">
              <textarea
                rows={4}
                required
                className="settings-textarea"
                placeholder="Type your feedback here..."
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
              />
            </div>
            <button type="submit" className="settings-btn" disabled={submitting}>
              {submitting ? "Sending..." : "Send Feedback"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Sub-view: About
  if (currentView === "about") {
    return (
      <div className="settings-page-wrapper">
        <div className="settings-container">
          <div className="settings-header">
            <h1 className="settings-title">About Us</h1>
            <button type="button" onClick={() => openView("main")} className="settings-back-btn">
              ← Back
            </button>
          </div>
          <p style={{ lineHeight: 1.7, color: "#1e293b", fontSize: "15px", margin: "0 0 16px" }}>
            <strong>IET Connect</strong> is an all-in-one student hub designed to help campus students stay connected. Easily report lost and found items, buy or sell academic materials, discover club activities, and exchange messages with peers.
          </p>
          <div style={{ marginTop: "24px", fontSize: "13px", color: "#64748b" }}>
            © 2026 IET Connect. All rights reserved.
          </div>
        </div>
      </div>
    );
  }

  // Sub-view: QA
  if (currentView === "qa") {
    return (
      <div className="settings-page-wrapper">
        <div className="settings-container">
          <div className="settings-header">
            <h1 className="settings-title">Questions & Answers</h1>
            <button type="button" onClick={() => openView("main")} className="settings-back-btn">
              ← Back
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
              <h4 style={{ margin: "0 0 6px", color: "#2f7e78", fontSize: "16px" }}>How do I post a lost item?</h4>
              <p style={{ margin: 0, fontSize: "14px", color: "#64748b", lineHeight: 1.5 }}>
                Click on "Report Lost" from Home or Quick Access, fill in the details, and submit.
              </p>
            </div>
            <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "14px", border: "1px solid #e2e8f0" }}>
              <h4 style={{ margin: "0 0 6px", color: "#2f7e78", fontSize: "16px" }}>How can I contact a seller?</h4>
              <p style={{ margin: 0, fontSize: "14px", color: "#64748b", lineHeight: 1.5 }}>
                Click any listing card and select "Chat with Seller" to start a direct message thread.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main Settings Menu
  return (
    <div className="settings-page-wrapper">
      <div className="settings-container">
        <div className="settings-header">
          <h1 className="settings-title">
            <i className="fi fi-rr-settings"></i> Settings
          </h1>
          <Link to="/" className="settings-back-btn">
            ← Home
          </Link>
        </div>

        {/* Profile Summary Card */}
        <div className="settings-user-card">
          <div className="settings-avatar">{avatarInitial}</div>
          <div className="settings-user-info">
            <div className="settings-user-top">
              <div className="settings-username">{user?.name || "Student"}</div>
              <span className={`settings-verif-badge ${verifState}`}>{verifLabel}</span>
            </div>
            <div className="settings-user-email">{user?.email || ""}</div>
            {(user?.branch || user?.rollNumber) && (
              <div className="settings-user-meta">
                {[user?.branch, user?.rollNumber].filter(Boolean).join(" • ")}
              </div>
            )}
          </div>
        </div>

        {/* Account Settings Section */}
        <div className="settings-section">
          <h2 className="settings-section-title">Account Settings</h2>

          <div className="settings-row" onClick={() => openView("edit-profile")}>
            <span className="settings-row-label">
              <span className="settings-row-icon">
                <i className="fi fi-rr-user"></i>
              </span>
              Edit Profile
            </span>
            <span className="settings-arrow">&gt;</span>
          </div>

          <div className="settings-row" onClick={() => openView("verification")}>
            <span className="settings-row-label">
              <span className="settings-row-icon">
                <i className="fi fi-rr-badge-check"></i>
              </span>
              Verification
            </span>
            <span className="settings-arrow">&gt;</span>
          </div>

          <div className="settings-row" onClick={() => openView("password")}>
            <span className="settings-row-label">
              <span className="settings-row-icon">
                <i className="fi fi-rr-lock"></i>
              </span>
              Password
            </span>
            <span className="settings-arrow">&gt;</span>
          </div>

          <div className="settings-row settings-row-danger" id="logoutBtn" onClick={logout}>
            <span className="settings-row-label">
              <span className="settings-row-icon">
                <i className="fi fi-rr-sign-out-alt"></i>
              </span>
              Logout
            </span>
            <span className="settings-arrow">&gt;</span>
          </div>
        </div>

        {/* Feedback & Information Section */}
        <div className="settings-section">
          <h2 className="settings-section-title">Feedback & Information</h2>

          <div className="settings-row" onClick={() => openView("about")}>
            <span className="settings-row-label">
              <span className="settings-row-icon">
                <i className="fi fi-rr-info"></i>
              </span>
              About Us
            </span>
            <span className="settings-arrow">&gt;</span>
          </div>

          <div className="settings-row" onClick={() => openView("feedback")}>
            <span className="settings-row-label">
              <span className="settings-row-icon">
                <i className="fi fi-rr-comment-alt"></i>
              </span>
              Feedback
            </span>
            <span className="settings-arrow">&gt;</span>
          </div>

          <div className="settings-row" onClick={() => openView("qa")}>
            <span className="settings-row-label">
              <span className="settings-row-icon">
                <i className="fi fi-rr-interrogation"></i>
              </span>
              Questions & Answers
            </span>
            <span className="settings-arrow">&gt;</span>
          </div>
        </div>
      </div>
    </div>
  );
}
