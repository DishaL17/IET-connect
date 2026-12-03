import React from "react";
import { Tag } from "lucide-react";

export default function SearchDropdown({ results, visible, onClose, onSelectItem }) {
  if (!visible || !results) return null;

  const typeLabels = {
    lost: "Lost",
    found: "Found",
    sell: "For Sale",
    rent: "Rental"
  };

  return (
    <div
      style={{
        position: "absolute",
        top: "100%",
        left: 0,
        right: 0,
        marginTop: "8px",
        background: "#ffffff",
        border: "1.5px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-lg)",
        zIndex: 500,
        maxHeight: "360px",
        overflowY: "auto",
        animation: "fadeIn 0.2s ease"
      }}
    >
      {results.length === 0 ? (
        <div style={{ padding: "16px", textAlign: "center", color: "var(--muted)", fontSize: "14px" }}>
          No campus items found
        </div>
      ) : (
        <ul style={{ listStyle: "none", padding: "8px", margin: 0 }}>
          {results.slice(0, 6).map((item) => {
            const label = typeLabels[item.type] || item.type;
            const tagClass = `qc-tag tg-${item.type}`;
            return (
              <li
                key={item._id}
                onClick={() => {
                  onSelectItem(item);
                  onClose();
                }}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                  borderRadius: "var(--radius-sm)",
                  cursor: "pointer",
                  transition: "background 0.15s ease",
                  gap: "10px"
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--teal-lt)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 }}>
                  <span style={{ fontWeight: 700, fontSize: "14px", color: "var(--text)", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                    {item.title}
                  </span>
                  <span style={{ fontSize: "12px", color: "var(--muted)" }}>
                    {item.location ? `📍 ${item.location}` : item.category || "Campus item"}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                  {item.price && (
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--teal)" }}>
                      {item.price}
                    </span>
                  )}
                  <span className={tagClass} style={{ fontSize: "10px" }}>
                    {label}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
