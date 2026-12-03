import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { announcementsApi } from "../../api/endpoints";
import { useAuth } from "../../context/AuthContext";

export default function AnnouncementFormPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [clubName, setClubName] = useState(user?.name || "");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", color: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", color: "" });

    try {
      await announcementsApi.create({
        clubName: clubName.trim(),
        title: title.trim(),
        description: desc.trim(),
        venue: venue.trim(),
        date,
        time: time.trim(),
        userId: user?._id
      });

      setMessage({ text: "Announcement Published Successfully!", color: "#166534" });
      setTimeout(() => navigate("/announcement"), 1200);
    } catch (err) {
      setMessage({ text: err.message || "Failed to publish announcement.", color: "#dc2626" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="announcement-form-page-wrapper">
      <div
        className="container"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "700px",
          background: "white",
          padding: "30px",
          borderRadius: "20px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          margin: "0 auto",
          boxSizing: "border-box"
        }}
      >
        <Link
          to="/announcement"
          className="back"
          style={{
            display: "inline-block",
            marginBottom: "15px",
            cursor: "pointer",
            fontWeight: 700,
            color: "gray",
            border: "1px solid grey",
            borderRadius: "20px",
            padding: "4px 12px",
            textDecoration: "none"
          }}
        >
          ← Back
        </Link>
        <h1 style={{ marginBottom: "20px", color: "#2f7e78", fontSize: "24px" }}>Create Announcement</h1>

        <form id="announcementForm" onSubmit={handleSubmit}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "18px" }}>
            <label style={{ fontWeight: 700 }}>Club Name</label>
            <input
              type="text"
              required
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              placeholder="e.g. Coding Club"
              style={{
                padding: "12px",
                border: "1px solid #dbe2ea",
                borderRadius: "12px",
                outline: "none",
                fontSize: "15px"
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "18px" }}>
            <label style={{ fontWeight: 700 }}>Announcement Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Annual Hackathon 2026"
              style={{
                padding: "12px",
                border: "1px solid #dbe2ea",
                borderRadius: "12px",
                outline: "none",
                fontSize: "15px"
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "18px" }}>
            <label style={{ fontWeight: 700 }}>Description</label>
            <textarea
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Enter announcement details..."
              style={{
                padding: "12px",
                border: "1px solid #dbe2ea",
                borderRadius: "12px",
                outline: "none",
                fontSize: "15px",
                fontFamily: "inherit",
                minHeight: "100px",
                resize: "vertical"
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "18px" }}>
            <label style={{ fontWeight: 700 }}>Venue</label>
            <input
              type="text"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Main Auditorium"
              style={{
                padding: "12px",
                border: "1px solid #dbe2ea",
                borderRadius: "12px",
                outline: "none",
                fontSize: "15px"
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "18px" }}>
            <label style={{ fontWeight: 700 }}>Event Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{
                padding: "12px",
                border: "1px solid #dbe2ea",
                borderRadius: "12px",
                outline: "none",
                fontSize: "15px"
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "18px" }}>
            <label style={{ fontWeight: 700 }}>Event Time</label>
            <input
              type="text"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="e.g. 4:00 PM"
              style={{
                padding: "12px",
                border: "1px solid #dbe2ea",
                borderRadius: "12px",
                outline: "none",
                fontSize: "15px"
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              border: "none",
              borderRadius: "12px",
              background: "#2f7e78",
              color: "white",
              fontSize: "16px",
              fontWeight: 700,
              cursor: "pointer",
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? "Publishing..." : "Publish Announcement"}
          </button>

          {message.text && (
            <div
              id="message"
              style={{
                marginTop: "15px",
                textAlign: "center",
                fontWeight: 700,
                color: message.color
              }}
            >
              {message.text}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
