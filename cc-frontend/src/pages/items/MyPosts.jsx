import React, { useState, useEffect } from "react";
import { itemsApi, announcementsApi } from "../../api/endpoints";
import { useAuth } from "../../context/AuthContext";
import "../../styles/post.css";

export default function MyPosts() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("listings");
  const [posts, setPosts] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPosts = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const data = await itemsApi.getMyPosts(user._id);
      if (Array.isArray(data)) setPosts(data);

      const annData = await announcementsApi.getMyAnnouncements(user._id);
      if (Array.isArray(annData)) setAnnouncements(annData);
    } catch (err) {
      console.warn("Error fetching user posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, [user?._id]);

  const handleDeletePost = async (id) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
    try {
      await itemsApi.delete(id);
      setPosts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert("Failed to delete post: " + err.message);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await announcementsApi.delete(id);
      setAnnouncements((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      alert("Failed to delete announcement: " + err.message);
    }
  };

  const isClubOrAdmin = user?.role === "admin" || user?.role === "club_admin" || announcements.length > 0;

  return (
    <div className="myposts-page-wrapper">
      <div className="myposts-head">
        <h1 className="myposts-title">My Posts & Announcements</h1>
        <p className="myposts-subtitle">
          Manage all your Buy, Sell, Lost & Found listings and published announcements in one place.
        </p>
      </div>

      {isClubOrAdmin && (
        <div className="myposts-tabs">
          <button
            className={`myposts-tab-btn ${activeTab === "listings" ? "active" : ""}`}
            onClick={() => setActiveTab("listings")}
          >
            My Listings ({posts.length})
          </button>
          <button
            className={`myposts-tab-btn ${activeTab === "announcements" ? "active" : ""}`}
            onClick={() => setActiveTab("announcements")}
          >
            Club Announcements ({announcements.length})
          </button>
        </div>
      )}

      {loading ? (
        <div className="myposts-empty">Loading your items...</div>
      ) : activeTab === "listings" ? (
        posts.length === 0 ? (
          <div className="myposts-empty">You haven't posted any items yet.</div>
        ) : (
          <div className="myposts-grid">
            {posts.map((post) => (
              <div key={post._id} className="mypost-card">
                <div className="mypost-img-wrap">
                  <img
                    src={post.imageUrl || "/no-image.png"}
                    alt={post.title}
                    onError={(e) => (e.target.src = "/no-image.png")}
                  />
                  <span className={`mypost-badge ${post.type}`}>{post.type}</span>
                </div>
                <div className="mypost-body">
                  <div className="mypost-header">
                    <h3 className="mypost-card-title">{post.title}</h3>
                    {post.price && <span className="mypost-price">{post.price}</span>}
                  </div>
                  <p className="mypost-location">📍 {post.location || "Campus"}</p>
                  <div className="mypost-actions">
                    <button
                      className="mypost-delete-btn"
                      onClick={() => handleDeletePost(post._id)}
                    >
                      Delete Listing
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : announcements.length === 0 ? (
        <div className="myposts-empty">You haven't posted any club announcements yet.</div>
      ) : (
        <div className="myposts-ann-list">
          {announcements.map((ann) => (
            <div key={ann._id} className="myposts-ann-card">
              <div className="myposts-ann-header">
                <span className="myposts-ann-club">{ann.clubName || "Club"}</span>
                <button
                  className="mypost-delete-btn-sm"
                  onClick={() => handleDeleteAnnouncement(ann._id)}
                >
                  Delete
                </button>
              </div>
              <h4 className="myposts-ann-title">{ann.title}</h4>
              {ann.description && <p className="myposts-ann-desc">{ann.description}</p>}
              <div className="myposts-ann-meta">
                <span>📅 {ann.date ? new Date(ann.date).toLocaleDateString() : "N/A"}</span>
                {ann.time && <span>⏰ {ann.time}</span>}
                {ann.venue && <span>📍 {ann.venue}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
