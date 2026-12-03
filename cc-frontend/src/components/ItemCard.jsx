import React from "react";
import { MapPin, MessageSquare } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function ItemCard({ item, onClick, onChat }) {
  const { user } = useAuth();

  const typeLabels = {
    lost: "Lost",
    found: "Found",
    sell: "For Sale",
    rent: "Rent"
  };

  const tagClass = `qc-tag tg-${item.type}`;
  const isOwner = user && item.userId && (
    (typeof item.userId === "string" && item.userId === user._id) ||
    (typeof item.userId === "object" && item.userId._id === user._id)
  );

  const imgSrc = item.imageUrl || "/no-image.png";

  return (
    <div
      onClick={onClick}
      style={{
        background: "#ffffff",
        borderRadius: "16px",
        border: "1.5px solid var(--border)",
        overflow: "hidden",
        boxShadow: "var(--shadow-sm)",
        display: "flex",
        flexDirection: "column",
        cursor: "pointer",
        transition: "all 0.2s ease"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = "var(--shadow-md)";
        e.currentTarget.style.borderColor = "var(--teal-md)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "var(--shadow-sm)";
        e.currentTarget.style.borderColor = "var(--border)";
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "180px", background: "#f8fafc" }}>
        <img
          src={imgSrc}
          alt={item.title}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={(e) => {
            e.target.src = "/no-image.png";
          }}
        />
        <div style={{ position: "absolute", top: "10px", left: "10px", display: "flex", gap: "6px" }}>
          <span className={tagClass}>{typeLabels[item.type] || item.type}</span>
          {item.category && (
            <span style={{ fontSize: "11px", fontWeight: 700, background: "rgba(255, 255, 255, 0.9)", color: "#1e293b", padding: "3px 8px", borderRadius: "10px" }}>
              {item.category}
            </span>
          )}
        </div>
      </div>

      <div style={{ padding: "16px", display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between" }}>
        <div>
          <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#1e293b", marginBottom: "6px", lineHeight: 1.3, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {item.title}
          </h3>

          <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "13px", color: "var(--muted)", marginBottom: "8px" }}>
            <MapPin size={14} color="var(--teal)" />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {item.location || "Campus"}
            </span>
          </div>

          <p style={{ fontSize: "13px", color: "#64748b", lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", marginBottom: "12px" }}>
            {item.description || "No description provided."}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "10px", borderTop: "1px solid #f1f5f9" }}>
          <div>
            {item.price ? (
              <span style={{ fontSize: "15px", fontWeight: 800, color: "var(--teal)" }}>
                {item.price}
              </span>
            ) : (
              <span style={{ fontSize: "12px", color: "var(--muted)", fontStyle: "italic" }}>
                Campus item
              </span>
            )}
          </div>

          {!isOwner && onChat && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onChat(item);
              }}
              style={{
                background: "var(--teal-lt)",
                color: "var(--teal)",
                border: "none",
                borderRadius: "10px",
                padding: "6px 12px",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--teal)";
                e.currentTarget.style.color = "#ffffff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--teal-lt)";
                e.currentTarget.style.color = "var(--teal)";
              }}
            >
              <MessageSquare size={13} />
              Chat
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
