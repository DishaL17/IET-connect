import React from "react";
import { X, MessageSquare, MapPin, Tag, User, DollarSign, Calendar } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function ItemDetailModal({ item, onClose, onStartChat }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!item) return null;

  const typeLabels = {
    lost: "Lost Item",
    found: "Found Item",
    sell: "For Sale",
    rent: "Rental"
  };

  const tagClass = `qc-tag tg-${item.type}`;
  const isOwner = user && item.userId && (
    (typeof item.userId === "string" && item.userId === user._id) ||
    (typeof item.userId === "object" && item.userId._id === user._id)
  );

  const ownerName = item.userId?.name || "Campus Member";
  const ownerId = typeof item.userId === "object" ? item.userId._id : item.userId;

  const handleChat = () => {
    if (isOwner) {
      alert("This is your own listing!");
      return;
    }
    if (!user) {
      alert("Please log in to chat with the owner.");
      navigate("/login");
      return;
    }
    if (onStartChat) {
      onStartChat(ownerId, ownerName);
    } else {
      navigate("/messages");
    }
    onClose();
  };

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
          maxWidth: "600px",
          background: "#ffffff",
          borderRadius: "20px",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
          border: "1px solid var(--border)",
          position: "relative",
          overflow: "hidden",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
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
            background: "rgba(255, 255, 255, 0.8)",
            border: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "var(--muted)",
            zIndex: 10,
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#fee2e2";
            e.currentTarget.style.color = "#ef4444";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.8)";
            e.currentTarget.style.color = "var(--muted)";
          }}
        >
          <X size={18} />
        </button>

        <div style={{ overflowY: "auto", padding: "24px" }}>
          {item.imageUrl && (
            <div style={{ width: "100%", height: "260px", borderRadius: "14px", overflow: "hidden", marginBottom: "18px", background: "#f1f5f9" }}>
              <img
                src={item.imageUrl}
                alt={item.title}
                style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
                onError={(e) => {
                  e.target.src = "/no-image.png";
                }}
              />
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px", flexWrap: "wrap" }}>
            <span className={tagClass}>{typeLabels[item.type] || item.type}</span>
            {item.category && (
              <span style={{ fontSize: "12px", background: "#f1f5f9", color: "#475569", padding: "4px 10px", borderRadius: "12px", fontWeight: 700 }}>
                {item.category}
              </span>
            )}
            {item.price && (
              <span style={{ fontSize: "15px", fontWeight: 800, color: "var(--teal)", background: "var(--teal-lt)", padding: "4px 12px", borderRadius: "12px" }}>
                {item.price}
              </span>
            )}
          </div>

          <h2 style={{ fontSize: "22px", fontWeight: 800, color: "#1e293b", marginBottom: "14px", lineHeight: 1.3 }}>
            {item.title}
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", padding: "14px", background: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#475569" }}>
              <MapPin size={16} color="var(--teal)" />
              <div>
                <span style={{ fontWeight: 700 }}>Location:</span> {item.location || "On Campus"}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#475569" }}>
              <User size={16} color="var(--teal)" />
              <div>
                <span style={{ fontWeight: 700 }}>Posted by:</span> {ownerName}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#475569" }}>
              <Calendar size={16} color="var(--teal)" />
              <div>
                <span style={{ fontWeight: 700 }}>Posted on:</span> {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "Recent"}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <h4 style={{ fontSize: "13px", fontWeight: 800, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px" }}>
              Description
            </h4>
            <p style={{ fontSize: "15px", color: "#334155", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
              {item.description || "No description provided."}
            </p>
          </div>

          {!isOwner && ownerId && (
            <button
              onClick={handleChat}
              style={{
                width: "100%",
                padding: "14px",
                background: "var(--background)",
                color: "#ffffff",
                border: "none",
                borderRadius: "14px",
                fontWeight: 700,
                fontSize: "15px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                boxShadow: "0 4px 14px rgba(5, 79, 73, 0.25)",
                transition: "transform 0.15s ease"
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              <MessageSquare size={18} />
              Chat With Owner ({ownerName})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
