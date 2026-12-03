import React, { useState, useEffect } from "react";
import {
  Users,
  Plus,
  Search,
  Sparkles,
  Calendar,
  User,
  ExternalLink,
  MessageSquare,
  Edit3,
  X,
  AlertCircle
} from "lucide-react";
import { clubsApi } from "../../api/endpoints";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function ClubsPage() {
  const { user, startChatWith } = useAuth();
  const navigate = useNavigate();

  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClub, setSelectedClub] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    clubName: "",
    headName: "",
    foundedYear: "",
    description: "",
    currentProjects: "",
    futureScope: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const loadClubs = async () => {
    setLoading(true);
    try {
      const data = await clubsApi.getAll();
      if (Array.isArray(data)) {
        setClubs(data);
      }
    } catch (err) {
      console.error("Failed to load clubs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClubs();
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.clubName.trim()) {
      setFormError("Club name is required.");
      return;
    }

    setSubmitting(true);
    try {
      await clubsApi.create(formData);
      setShowCreateModal(false);
      setFormData({
        clubName: "",
        headName: "",
        foundedYear: "",
        description: "",
        currentProjects: "",
        futureScope: ""
      });
      loadClubs();
    } catch (err) {
      setFormError(err.message || "Failed to create club.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedClub) return;
    setFormError("");

    setSubmitting(true);
    try {
      await clubsApi.update(selectedClub._id, formData);
      setShowEditModal(false);
      setSelectedClub(null);
      loadClubs();
    } catch (err) {
      setFormError(err.message || "Failed to update club.");
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (club, e) => {
    e.stopPropagation();
    setSelectedClub(club);
    setFormData({
      clubName: club.clubName || "",
      headName: club.headName || "",
      foundedYear: club.foundedYear || "",
      description: club.description || "",
      currentProjects: club.currentProjects || "",
      futureScope: club.futureScope || ""
    });
    setShowEditModal(true);
  };

  const handleContactLead = (club, e) => {
    e.stopPropagation();
    const leadId = club.clubAdmin ? club.clubAdmin._id || club.clubAdmin : club.createdBy;
    if (leadId && leadId !== user?._id) {
      startChatWith(leadId, club.headName || `${club.clubName} Lead`);
      navigate("/messages");
    } else {
      alert(`Contact Lead: ${club.headName || "Club Admin"} (Email/Portal Inquiry)`);
    }
  };

  const filteredClubs = clubs.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      (c.clubName && c.clubName.toLowerCase().includes(q)) ||
      (c.headName && c.headName.toLowerCase().includes(q)) ||
      (c.description && c.description.toLowerCase().includes(q))
    );
  });

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "28px 20px" }}>
      {/* Header Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, #104843, #22706a)",
          borderRadius: "20px",
          padding: "32px 36px",
          color: "#ffffff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
          marginBottom: "28px",
          boxShadow: "0 8px 24px rgba(16, 72, 67, 0.2)"
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
            <span
              style={{
                background: "rgba(255,255,255,0.2)",
                padding: "6px 12px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: 800,
                letterSpacing: "0.5px"
              }}
            >
              COMMUNITY & CLUBS
            </span>
          </div>
          <h1 style={{ fontSize: "28px", fontWeight: 900, marginBottom: "8px" }}>
            Campus Clubs & Societies
          </h1>
          <p style={{ opacity: 0.9, fontSize: "14px", maxWidth: "560px" }}>
            Explore technical, cultural, sports, and literary clubs. Connect with leaders, join active teams, and collaborate on exciting projects.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({
              clubName: "",
              headName: user?.name || "",
              foundedYear: new Date().getFullYear().toString(),
              description: "",
              currentProjects: "",
              futureScope: ""
            });
            setShowCreateModal(true);
          }}
          style={{
            background: "#ffffff",
            color: "var(--teal-dark)",
            border: "none",
            borderRadius: "14px",
            padding: "12px 22px",
            fontWeight: 800,
            fontSize: "15px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            transition: "transform 0.18s ease"
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
        >
          <Plus size={18} /> Propose Club
        </button>
      </div>

      {/* Search Bar */}
      <div style={{ display: "flex", gap: "14px", marginBottom: "24px" }}>
        <div
          style={{
            flex: 1,
            position: "relative",
            background: "#ffffff",
            borderRadius: "14px",
            border: "1.5px solid var(--border)",
            display: "flex",
            alignItems: "center",
            padding: "0 14px"
          }}
        >
          <Search size={18} color="var(--muted)" style={{ marginRight: "10px" }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clubs by name, lead, or activities..."
            style={{
              border: "none",
              outline: "none",
              width: "100%",
              padding: "12px 0",
              fontSize: "14px"
            }}
          />
        </div>
      </div>

      {/* Clubs Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--muted)" }}>
          Loading clubs...
        </div>
      ) : filteredClubs.length === 0 ? (
        <div
          style={{
            background: "#ffffff",
            borderRadius: "18px",
            padding: "50px 20px",
            textAlign: "center",
            border: "1.5px dashed var(--border)"
          }}
        >
          <Users size={40} color="var(--muted)" style={{ marginBottom: "12px", opacity: 0.7 }} />
          <h3 style={{ fontSize: "18px", fontWeight: 800, color: "var(--teal-dark)", marginBottom: "6px" }}>
            No clubs found
          </h3>
          <p style={{ fontSize: "14px", color: "var(--muted)" }}>
            {searchQuery ? "Try a different search keyword" : "Start by proposing the first campus club!"}
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: "22px" }}>
          {filteredClubs.map((club) => {
            const isLead =
              user?.role === "admin" ||
              (club.clubAdmin && (club.clubAdmin === user?._id || club.clubAdmin._id === user?._id)) ||
              (club.createdBy && club.createdBy === user?._id);

            return (
              <div
                key={club._id}
                onClick={() => setSelectedClub(club)}
                style={{
                  background: "#ffffff",
                  borderRadius: "18px",
                  padding: "24px",
                  border: "1.5px solid var(--border)",
                  boxShadow: "var(--shadow-sm)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.boxShadow = "var(--shadow-md)";
                  e.currentTarget.style.borderColor = "var(--teal-md)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                  e.currentTarget.style.borderColor = "var(--border)";
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "14px",
                        background: "var(--teal-lt)",
                        color: "var(--teal-dark)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "20px",
                        fontWeight: 900
                      }}
                    >
                      {club.clubName ? club.clubName.charAt(0).toUpperCase() : "C"}
                    </div>
                    {isLead && (
                      <button
                        onClick={(e) => openEditModal(club, e)}
                        title="Edit Club Details"
                        style={{
                          background: "var(--border-lt)",
                          border: "none",
                          borderRadius: "8px",
                          padding: "6px 10px",
                          cursor: "pointer",
                          color: "var(--teal-dark)",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          fontSize: "12px",
                          fontWeight: 700
                        }}
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                    )}
                  </div>

                  <h3 style={{ fontSize: "19px", fontWeight: 800, color: "#1e293b", marginBottom: "4px" }}>
                    {club.clubName}
                  </h3>

                  <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "12px", color: "var(--muted)", marginBottom: "12px" }}>
                    {club.headName && (
                      <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        <User size={13} color="var(--teal-md)" /> Lead: {club.headName}
                      </span>
                    )}
                    {club.foundedYear && (
                      <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                        <Calendar size={13} color="var(--teal-md)" /> Est. {club.foundedYear}
                      </span>
                    )}
                  </div>

                  <p
                    style={{
                      fontSize: "13px",
                      color: "var(--muted)",
                      lineHeight: 1.5,
                      marginBottom: "14px",
                      display: "-webkit-box",
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden"
                    }}
                  >
                    {club.description || "Active student interest group working on innovative campus initiatives."}
                  </p>
                </div>

                <div style={{ borderTop: "1px solid var(--border-lt)", paddingTop: "14px", display: "flex", gap: "8px" }}>
                  <button
                    onClick={(e) => handleContactLead(club, e)}
                    style={{
                      flex: 1,
                      background: "var(--teal-lt)",
                      color: "var(--teal-dark)",
                      border: "none",
                      borderRadius: "10px",
                      padding: "8px 12px",
                      fontWeight: 800,
                      fontSize: "13px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px"
                    }}
                  >
                    <MessageSquare size={14} /> Contact Lead
                  </button>
                  <button
                    onClick={() => setSelectedClub(club)}
                    style={{
                      background: "transparent",
                      color: "var(--muted)",
                      border: "1.5px solid var(--border)",
                      borderRadius: "10px",
                      padding: "8px 12px",
                      fontWeight: 700,
                      fontSize: "13px",
                      cursor: "pointer"
                    }}
                  >
                    Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Club Details Modal */}
      {selectedClub && !showEditModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px"
          }}
          onClick={() => setSelectedClub(null)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "20px",
              padding: "32px 28px",
              maxWidth: "560px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "var(--shadow-lg)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
              <div>
                <h2 style={{ fontSize: "22px", fontWeight: 900, color: "var(--teal-dark)" }}>
                  {selectedClub.clubName}
                </h2>
                <div style={{ display: "flex", gap: "12px", fontSize: "13px", color: "var(--muted)", marginTop: "4px" }}>
                  <span>Lead: <strong>{selectedClub.headName || "N/A"}</strong></span>
                  <span>Est: <strong>{selectedClub.foundedYear || "N/A"}</strong></span>
                </div>
              </div>
              <button
                onClick={() => setSelectedClub(null)}
                style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--muted)" }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px", fontSize: "14px", lineHeight: 1.6 }}>
              <div>
                <h4 style={{ fontSize: "13px", fontWeight: 800, color: "var(--teal-dark)", textTransform: "uppercase", marginBottom: "4px" }}>
                  About the Club
                </h4>
                <p style={{ color: "var(--text)" }}>{selectedClub.description || "No description provided."}</p>
              </div>

              {selectedClub.currentProjects && (
                <div>
                  <h4 style={{ fontSize: "13px", fontWeight: 800, color: "var(--teal-dark)", textTransform: "uppercase", marginBottom: "4px" }}>
                    Current Projects & Initiatives
                  </h4>
                  <p style={{ color: "var(--text)" }}>{selectedClub.currentProjects}</p>
                </div>
              )}

              {selectedClub.futureScope && (
                <div>
                  <h4 style={{ fontSize: "13px", fontWeight: 800, color: "var(--teal-dark)", textTransform: "uppercase", marginBottom: "4px" }}>
                    Future Scope & Roadmap
                  </h4>
                  <p style={{ color: "var(--text)" }}>{selectedClub.futureScope}</p>
                </div>
              )}
            </div>

            <div style={{ borderTop: "1px solid var(--border)", marginTop: "24px", paddingTop: "18px", display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                onClick={() => handleContactLead(selectedClub, { stopPropagation: () => {} })}
                style={{
                  background: "var(--teal-dark)",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "10px",
                  padding: "10px 20px",
                  fontWeight: 800,
                  fontSize: "14px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}
              >
                <MessageSquare size={16} /> Contact Lead
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Propose / Create Club Modal */}
      {showCreateModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px"
          }}
          onClick={() => setShowCreateModal(false)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "20px",
              padding: "28px 24px",
              maxWidth: "540px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "var(--shadow-lg)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 800, color: "var(--teal-dark)" }}>
                Propose New Campus Club
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--muted)" }}
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div style={{ background: "#fee2e2", color: "#991b1b", padding: "10px 14px", borderRadius: "10px", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
                <AlertCircle size={16} /> {formError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, display: "block", marginBottom: "6px" }}>Club Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI & Robotics Club"
                  value={formData.clubName}
                  onChange={(e) => setFormData({ ...formData, clubName: e.target.value })}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1.5px solid var(--border)", fontSize: "14px" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ fontSize: "13px", fontWeight: 700, display: "block", marginBottom: "6px" }}>Lead / Head Name</label>
                  <input
                    type="text"
                    value={formData.headName}
                    onChange={(e) => setFormData({ ...formData, headName: e.target.value })}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1.5px solid var(--border)", fontSize: "14px" }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: "13px", fontWeight: 700, display: "block", marginBottom: "6px" }}>Founded Year</label>
                  <input
                    type="number"
                    value={formData.foundedYear}
                    onChange={(e) => setFormData({ ...formData, foundedYear: e.target.value })}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1.5px solid var(--border)", fontSize: "14px" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, display: "block", marginBottom: "6px" }}>Description</label>
                <textarea
                  rows={3}
                  placeholder="Goals, target audience, and planned regular activities..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1.5px solid var(--border)", fontSize: "14px", resize: "vertical" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, display: "block", marginBottom: "6px" }}>Current Projects</label>
                <input
                  type="text"
                  placeholder="e.g. Quadcopter Drone, Open Source Hackathon"
                  value={formData.currentProjects}
                  onChange={(e) => setFormData({ ...formData, currentProjects: e.target.value })}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1.5px solid var(--border)", fontSize: "14px" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{ padding: "10px 18px", borderRadius: "10px", border: "1.5px solid var(--border)", background: "transparent", cursor: "pointer", fontWeight: 700, fontSize: "14px" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ padding: "10px 22px", borderRadius: "10px", border: "none", background: "var(--teal-dark)", color: "#ffffff", cursor: "pointer", fontWeight: 800, fontSize: "14px", opacity: submitting ? 0.7 : 1 }}
                >
                  {submitting ? "Submitting..." : "Submit Proposal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Club Modal */}
      {showEditModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px"
          }}
          onClick={() => setShowEditModal(false)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "20px",
              padding: "28px 24px",
              maxWidth: "540px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "var(--shadow-lg)"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 800, color: "var(--teal-dark)" }}>
                Edit Club Information
              </h2>
              <button
                onClick={() => setShowEditModal(false)}
                style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--muted)" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, display: "block", marginBottom: "6px" }}>Lead / Head Name</label>
                <input
                  type="text"
                  value={formData.headName}
                  onChange={(e) => setFormData({ ...formData, headName: e.target.value })}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1.5px solid var(--border)", fontSize: "14px" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, display: "block", marginBottom: "6px" }}>Founded Year</label>
                <input
                  type="number"
                  value={formData.foundedYear}
                  onChange={(e) => setFormData({ ...formData, foundedYear: e.target.value })}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1.5px solid var(--border)", fontSize: "14px" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, display: "block", marginBottom: "6px" }}>Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1.5px solid var(--border)", fontSize: "14px", resize: "vertical" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, display: "block", marginBottom: "6px" }}>Current Projects</label>
                <input
                  type="text"
                  value={formData.currentProjects}
                  onChange={(e) => setFormData({ ...formData, currentProjects: e.target.value })}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1.5px solid var(--border)", fontSize: "14px" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, display: "block", marginBottom: "6px" }}>Future Scope</label>
                <input
                  type="text"
                  value={formData.futureScope}
                  onChange={(e) => setFormData({ ...formData, futureScope: e.target.value })}
                  style={{ width: "100%", padding: "10px 12px", borderRadius: "10px", border: "1.5px solid var(--border)", fontSize: "14px" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  style={{ padding: "10px 18px", borderRadius: "10px", border: "1.5px solid var(--border)", background: "transparent", cursor: "pointer", fontWeight: 700, fontSize: "14px" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ padding: "10px 22px", borderRadius: "10px", border: "none", background: "var(--teal-dark)", color: "#ffffff", cursor: "pointer", fontWeight: 800, fontSize: "14px", opacity: submitting ? 0.7 : 1 }}
                >
                  {submitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
