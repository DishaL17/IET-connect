import React from "react";
import { X, Calendar, Clock, MapPin, Users } from "lucide-react";

export default function AnnouncementModal({ announcement, onClose }) {
  if (!announcement) return null;

  const dateStr = announcement.date
    ? new Date(announcement.date).toLocaleDateString([], {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      })
    : null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 10000,
        padding: "16px"
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "540px",
          background: "#ffffff",
          borderRadius: "20px",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
          border: "1px solid var(--border)",
          position: "relative",
          overflow: "hidden",
          animation: "popup 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)"
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            right: "16px",
            top: "16px",
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            background: "#f1f5f9",
            border: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "var(--muted)",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#fee2e2";
            e.currentTarget.style.color = "#ef4444";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#f1f5f9";
            e.currentTarget.style.color = "var(--muted)";
          }}
        >
          <X size={18} />
        </button>

        <div style={{ padding: "28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 800,
                color: "var(--teal)",
                background: "var(--teal-lt)",
                padding: "3px 10px",
                borderRadius: "12px",
                textTransform: "uppercase"
              }}
            >
              {announcement.clubName || "Official Campus Notice"}
            </span>
          </div>

          <h2 style={{ fontSize: "22px", fontWeight: 800, color: "var(--teal-dark)", lineHeight: 1.3, marginBottom: "18px" }}>
            {announcement.title}
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "14px", background: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "20px" }}>
            {dateStr && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "var(--text)" }}>
                <Calendar size={16} color="var(--teal)" />
                <strong>Date:</strong> {dateStr}
              </div>
            )}
            {announcement.time && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "var(--text)" }}>
                <Clock size={16} color="var(--teal)" />
                <strong>Time:</strong> {announcement.time}
              </div>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "var(--text)" }}>
              <MapPin size={16} color="var(--teal)" />
              <strong>Venue:</strong> {announcement.venue || "College Campus"}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: "14px", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px" }}>
              Announcement Details
            </h4>
            <p style={{ fontSize: "15px", color: "#334155", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
              {announcement.description || "No further details provided."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
