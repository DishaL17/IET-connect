import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { announcementsApi } from "../../api/endpoints";
import "../../styles/ann.css";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    announcementsApi
      .getAll()
      .then((data) => {
        if (Array.isArray(data)) setAnnouncements(data);
      })
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="main">
      <div className="head">
        <span className="ico">Announcements</span>
        <span className="para">Stay updated with the latest news and important updates from the campus</span>
        <Link to="/announcementform" id="createAnnouncementBtn" className="create-btn">
          + Create Announcement
        </Link>
      </div>

      <div className="bottom">
        <div className="container">
          <div id="announcementList">
            {loading ? (
              <p style={{ color: "var(--muted)", padding: "20px" }}>Loading announcements...</p>
            ) : announcements.length === 0 ? (
              <p style={{ color: "var(--muted)", padding: "20px" }}>No announcements posted yet.</p>
            ) : (
              announcements.map((item) => {
                const postDate = item.createdAt ? new Date(item.createdAt) : item.date ? new Date(item.date) : null;
                const isNew = postDate ? new Date() - postDate < 24 * 60 * 60 * 1000 : false;

                return (
                  <div
                    key={item._id}
                    className="a"
                    onClick={() => setSelectedAnnouncement(item)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="cn">{item.clubName || "General"}</div>
                    <div className="kk">
                      <span className="ak" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        {item.title}
                        {isNew && <span className="new-tag" style={{ marginLeft: "8px" }}>NEW</span>}
                      </span>
                      <span className="venue">
                        {item.date ? new Date(item.date).toLocaleDateString() : ""}
                        {item.time ? `, ${item.time}` : ""}
                        {item.venue ? `, ${item.venue}` : ""}
                      </span>
                    </div>
                    <div className="all">→</div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Announcement Detail Modal */}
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
                {selectedAnnouncement.description || "No description provided."}
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
