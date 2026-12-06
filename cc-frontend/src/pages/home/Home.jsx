import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { announcementsApi, itemsApi } from "../../api/endpoints";
import "../../styles/home.css";

function timeAgo(date) {
  if (!date) return "Recently";
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return `${Math.max(1, seconds)}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default function Home() {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [recentItems, setRecentItems] = useState([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  useEffect(() => {
    announcementsApi.getAll().then((data) => {
      if (Array.isArray(data)) setAnnouncements(data.slice(0, 3));
    }).catch(console.warn);

    itemsApi.getAll().then((data) => {
      if (Array.isArray(data)) setRecentItems(data.slice(0, 6));
    }).catch(console.warn);
  }, []);

  return (
    <main className="main">
      {/* --- HERO SECTION --- */}
      <section className="hero">
        <div className="hero-text">
          <div className="hero-tag">🎓 Your Campus Marketplace</div>
          <h1>
            Everything you need,
            <br />
            <span>right here on campus</span>
          </h1>
          <p>
            Lost something? Found something?
            <br />
            Buy, sell or rent academic items easily
            <br />
            and stay updated with club announcements
          </p>
        </div>

        <div className="ann">
          <h1>
            Latest Announcements <span className="pulse-dot"></span>
          </h1>
          <div id="announcement-list">
            {announcements.length === 0 ? (
              <p style={{ color: "#64748b", fontSize: "14px", padding: "10px" }}>No announcements available</p>
            ) : (
              announcements.map((a) => {
                const postDate = a.createdAt ? new Date(a.createdAt) : a.date ? new Date(a.date) : null;
                const isNew = postDate ? new Date() - postDate < 24 * 60 * 60 * 1000 : false;

                return (
                  <div
                    key={a._id}
                    className="a"
                    onClick={() => setSelectedAnnouncement(a)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="cn">{a.clubName || "Campus Club"}</div>
                    <div className="kk">
                      <span className="ak" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        {a.title || "No Title"}
                        {isNew && <span className="new-tag">NEW</span>}
                      </span>
                      <span className="venue">
                        {a.date ? new Date(a.date).toLocaleDateString() : ""}
                        {a.time ? `, ${a.time}` : ""}
                        {a.venue ? `, ${a.venue}` : ""}
                      </span>
                    </div>
                    <div className="all">→</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* --- BOTTOM SECTION --- */}
      <div className="bottom">
        {/* Quick Access Grid */}
        <section className="qa-section">
          <div className="sh">
            <h2>Quick Access</h2>
            <p>What are you looking for today?</p>
          </div>
          <div className="qa-grid">
            {/* Lost Card */}
            <div className="qcard" id="qc-lost">
              <div className="qc-head">
                <div className="qc-icon">
                  <i className="fi fi-rr-question-square"></i>
                </div>
                <span className="qc-tag tg-lost" onClick={() => navigate("/lost")}>
                  Lost
                </span>
              </div>
              <h3>Report Lost Item</h3>
              <p>Post details about items you lost on campus.</p>
              <div className="qc-btn btn-lost" onClick={() => navigate("/itemform?type=lost")}>
                Report Now →
              </div>
            </div>

            {/* Found Card */}
            <div className="qcard" id="qc-found">
              <div className="qc-head">
                <div className="qc-icon">
                  <i className="fi fi-rr-check-circle"></i>
                </div>
                <span className="qc-tag tg-found" onClick={() => navigate("/found")}>
                  Found
                </span>
              </div>
              <h3>Report Found Item</h3>
              <p>Help others by reporting items you found.</p>
              <div className="qc-btn btn-found" onClick={() => navigate("/itemform?type=found")}>
                Report Now →
              </div>
            </div>

            {/* Sell Card */}
            <div className="qcard" id="qc-sell">
              <div className="qc-head">
                <div className="qc-icon">
                  <i className="fi fi-rr-shopping-cart"></i>
                </div>
                <span className="qc-tag tg-sell" onClick={() => navigate("/sell")}>
                  Sell
                </span>
              </div>
              <h3>Sell an Item</h3>
              <p>List books, gadgets, or notes for sale.</p>
              <div className="qc-btn btn-sell" onClick={() => navigate("/itemform?type=sell")}>
                List Item →
              </div>
            </div>

            {/* Rent Card */}
            <div className="qcard" id="qc-rent">
              <div className="qc-head">
                <div className="qc-icon">
                  <i className="fi fi-rr-hand-holding-usd"></i>
                </div>
                <span className="qc-tag tg-rent" onClick={() => navigate("/rent")}>
                  Rent
                </span>
              </div>
              <h3>Rent an Item</h3>
              <p>Give items on rent to fellow students.</p>
              <div className="qc-btn btn-rent" onClick={() => navigate("/itemform?type=rent")}>
                List Rental →
              </div>
            </div>
          </div>
        </section>

        {/* Recent Activity */}
        <aside className="activity">
          <div id="recentSection">
            <div className="sh" style={{ marginBottom: "14px" }}>
              <h2>Recent Activity</h2>
              <span className="live-dot">● Live</span>
            </div>
            <ul id="recentList" className="act-list">
              {recentItems.length === 0 ? (
                <li style={{ color: "#64748b", fontSize: "13px" }}>No recent activity yet.</li>
              ) : (
               recentItems
  .filter((item) => {
    const itemDate = new Date(item.createdAt);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    return itemDate >= thirtyDaysAgo && itemDate <= new Date();
  })
  .map((item) => (
                  <li
                    key={item._id}
                    onClick={() => {
                      if (item.type === "lost") navigate(`/lost?id=${item._id}`);
                      else if (item.type === "found") navigate(`/found?id=${item._id}`);
                      else if (item.type === "rent") navigate(`/rent?id=${item._id}`);
                      else navigate(`/sell?id=${item._id}`);
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <span className={`tg-${item.type}`} style={{ padding: "2px 6px", borderRadius: "6px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase" }}>
                      {item.type}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: "13px", marginLeft: "6px" }}>{item.title}</span>
                    <span style={{ fontSize: "11px", color: "var(--muted)", marginLeft: "auto" }}>{timeAgo(item.createdAt)}</span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </aside>
      </div>

      {/* --- ANNOUNCEMENT DETAIL MODAL --- */}
      {selectedAnnouncement && (
        <div id="announcementModal" className="modal" style={{ display: "flex" }}>
          <div className="modal-content" style={{ position: "relative" }}>
            <span className="close-btn" onClick={() => setSelectedAnnouncement(null)}>
              &times;
            </span>
            <div className="modal-body">
              <h2 id="modalTitle">{selectedAnnouncement.title}</h2>
              <p>
                <strong>Club:</strong> <span>{selectedAnnouncement.clubName || "General"}</span>
              </p>
              <p>
                <strong>Date:</strong> <span>{selectedAnnouncement.date ? new Date(selectedAnnouncement.date).toLocaleDateString() : "N/A"}</span>
              </p>
              {selectedAnnouncement.time && (
                <p>
                  <strong>Time:</strong> <span>{selectedAnnouncement.time}</span>
                </p>
              )}
              {selectedAnnouncement.venue && (
                <p>
                  <strong>Venue:</strong> <span>{selectedAnnouncement.venue}</span>
                </p>
              )}
              <p>
                <strong>Description:</strong>
              </p>
              <p id="modalDesc" style={{ whiteSpace: "pre-wrap", fontSize: "15px", color: "#475569", lineHeight: 1.6, marginTop: "6px" }}>
                {selectedAnnouncement.description || "No further details provided."}
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
