import React, { useState, useEffect, useRef } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { itemsApi } from "../api/endpoints";
import "../styles/dash.css";

export default function Layout() {
  const { user, unreadCount } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchDrop, setShowSearchDrop] = useState(false);
  const [allItems, setAllItems] = useState([]);

  const searchBoxRef = useRef(null);

  useEffect(() => {
    itemsApi.getAll().then((data) => {
      if (Array.isArray(data)) setAllItems(data);
    }).catch(console.warn);
  }, []);

  const handleSearchInput = (val) => {
    setSearchQuery(val);
    const q = val.trim().toLowerCase();
    if (!q) {
      setSearchResults([]);
      setShowSearchDrop(false);
      return;
    }

    const filtered = allItems.filter(
      (item) =>
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.category && item.category.toLowerCase().includes(q)) ||
        (item.location && item.location.toLowerCase().includes(q))
    );

    setSearchResults(filtered);
    setShowSearchDrop(true);
  };

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowSearchDrop(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const avatarInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";
  const username = user?.name || "Student";

  const handleItemClick = (item) => {
    setShowSearchDrop(false);
    setSearchQuery("");
    if (item.type === "lost") navigate(`/lost?id=${item._id}`);
    else if (item.type === "found") navigate(`/found?id=${item._id}`);
    else if (item.type === "rent") navigate(`/rent?id=${item._id}`);
    else navigate(`/sell?id=${item._id}`);
  };

  return (
    <div className="layout-root">
      {/* --- SIDEBAR --- */}
      <nav className="sidebar" id="sidebar">
        <img src="/sidelogo.png" alt="IET Connect Logo" />

        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <i className="fi fi-rr-home"></i> <span>Home</span>
          </NavLink>
          <NavLink to="/post" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <i className="fi fi-rr-edit"></i> <span>My Post</span>
          </NavLink>
          <NavLink to="/announcement" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <i className="fi fi-rr-megaphone"></i> <span>Announcements</span>
          </NavLink>
          <NavLink to="/message" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <i className="fi fi-rr-comment-dots"></i> <span>Messages</span>
            {unreadCount > 0 && <span className="nav-badge">{unreadCount}</span>}
          </NavLink>
          <NavLink to="/setting" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <i className="fi fi-rr-settings"></i> <span>Settings</span>
          </NavLink>
        </div>

        <div className="sidebar-footer">
          <span>
            © 2026 IET Connect
            <br />
            All rights reserved.
          </span>
        </div>
      </nav>

      {/* --- TOPBAR --- */}
      <header className="topbar" ref={searchBoxRef}>
        <div className="search-bar">
          <div className="search-box">
            <i className="fi fi-rr-search"></i>
            <input
              type="text"
              id="sea"
              placeholder="Search for lost, rent, sell items…"
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearchInput(searchQuery);
              }}
            />
          </div>
          <button onClick={() => handleSearchInput(searchQuery)}>Search</button>
        </div>

        <div className="user-chip" id="profile" onClick={() => navigate("/setting")} style={{ cursor: "pointer" }}>
          <div className="avatar">{avatarInitial}</div>
          <span className="username">{username}</span>
        </div>

        {/* --- LIVE SEARCH DROPDOWN --- */}
        {showSearchDrop && (
          <div className="search-drop" id="searchDrop" style={{ display: "block" }}>
            <ul id="result">
              {searchResults.length === 0 ? (
                <li>No results found</li>
              ) : (
                searchResults.slice(0, 5).map((item) => (
                  <li
                    key={item._id}
                    onClick={() => handleItemClick(item)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      cursor: "pointer",
                      padding: "8px 12px",
                      borderBottom: "1px solid var(--border-lt)"
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{item.title}</span>
                    <span
                      style={{
                        fontSize: "11px",
                        textTransform: "uppercase",
                        padding: "2px 8px",
                        borderRadius: "8px",
                        background: "var(--teal-lt)",
                        color: "var(--teal-dark)",
                        fontWeight: 700
                      }}
                    >
                      {item.type}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </header>

      {/* --- MAIN PAGE CONTENT --- */}
      <Outlet />
    </div>
  );
}
