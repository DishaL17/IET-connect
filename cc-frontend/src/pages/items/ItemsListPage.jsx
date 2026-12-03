import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { itemsApi } from "../../api/endpoints";
import { useAuth } from "../../context/AuthContext";
import "../../styles/lsrf.css";

export default function ItemsListPage({ defaultType = "sell" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, startChatWith } = useAuth();

  let activeType = defaultType;
  if (location.pathname.includes("/lost")) activeType = "lost";
  else if (location.pathname.includes("/found")) activeType = "found";
  else if (location.pathname.includes("/rent")) activeType = "rent";
  else if (location.pathname.includes("/sell")) activeType = "sell";
  else if (searchParams.get("type")) activeType = searchParams.get("type");

  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    itemsApi
      .getAll({ type: activeType })
      .then((data) => {
        if (Array.isArray(data)) {
          setItems(data);
          const id = searchParams.get("id");
          if (id) {
            const match = data.find((i) => i._id === id);
            if (match) setSelectedItem(match);
          }
        }
      })
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, [activeType, searchParams]);

  const handleChatWithSeller = (e, item) => {
    e.stopPropagation();
    const targetItem = item || selectedItem;
    if (!targetItem) return;

    const sellerId =
      typeof targetItem.userId === "object"
        ? targetItem.userId?._id
        : targetItem.userId;
    const sellerName =
      (typeof targetItem.userId === "object" && targetItem.userId?.name) ||
      "Seller";

    if (sellerId && sellerId !== user?._id) {
      startChatWith(sellerId, sellerName);
      navigate("/message");
    } else {
      alert("This is your own listing!");
    }
  };

  const getThemeConfig = () => {
    if (activeType === "lost") {
      return {
        title: "Lost something?",
        line: "Report your lost belongings and check our campus database of found items",
        btn: " + Report Lost",
        link: "/itemform?type=lost",
        mainBg: "linear-gradient(135deg, #fff1f2, #ffffff)",
        mainBorder: "1.5px solid #fecaca",
        btnBg: "linear-gradient(135deg, #a33232, #c28d8d)",
        btnShadow: "0 8px 20px rgba(220, 38, 38, 0.25)"
      };
    }
    if (activeType === "found") {
      return {
        title: "Found something?",
        line: "Help reunite lost items with their owners by reporting found belongings",
        btn: " + Report Found",
        link: "/itemform?type=found",
        mainBg: "linear-gradient(135deg, #f1fff4, #ffffff)",
        mainBorder: "1.5px solid #ddfeca",
        btnBg: "linear-gradient(135deg, #32a33b, #8ec28d)",
        btnShadow: "0 8px 20px rgba(90, 220, 38, 0.25)"
      };
    }
    if (activeType === "rent") {
      return {
        title: "Rent college gear",
        line: "Borrow and rent lab equipment, calculators, books and more from peers",
        btn: " + List Rental",
        link: "/itemform?type=rent",
        mainBg: "linear-gradient(135deg, #ccd7e7, #ffffff)",
        mainBorder: "1.5px solid #cad3fe",
        btnBg: "linear-gradient(135deg, #325fa3, #8da4c2)",
        btnShadow: "0 8px 20px rgba(38, 123, 220, 0.25)"
      };
    }
    return {
      title: "Find great deals nearby",
      line: "Browse hundreds of items listed by your neighbors. Buy securely, sell fast",
      btn: " + List an item",
      link: "/itemform?type=sell",
      mainBg: "linear-gradient(135deg, #ece7e3, #ffffff)",
      mainBorder: "1.5px solid #feddca",
      btnBg: "linear-gradient(135deg, #a38132, #c28d8d)",
      btnShadow: "0 8px 20px rgba(220, 129, 38, 0.25)"
    };
  };

  const theme = getThemeConfig();

  return (
    <div className="items-page-wrapper">
      {/* Category Navigation Pills */}
      <div className="pages">
        <button
          className="lpage"
          style={activeType === "lost" ? { border: "1.5px solid var(--lost)", fontWeight: 800 } : {}}
          onClick={() => navigate("/lost")}
        >
          Lost items
        </button>
        <button
          className="fpage"
          style={activeType === "found" ? { border: "1.5px solid var(--found)", fontWeight: 800 } : {}}
          onClick={() => navigate("/found")}
        >
          Found items
        </button>
        <button
          className="spage"
          style={activeType === "sell" ? { border: "1.5px solid var(--sell)", fontWeight: 800 } : {}}
          onClick={() => navigate("/sell")}
        >
          For Sell
        </button>
        <button
          className="rpage"
          style={activeType === "rent" ? { border: "1.5px solid var(--rent)", fontWeight: 800 } : {}}
          onClick={() => navigate("/rent")}
        >
          Rentals
        </button>
      </div>

      {/* Main Banner */}
      <div
        className="items-banner"
        style={{
          background: theme.mainBg,
          border: theme.mainBorder
        }}
      >
        <h1 style={{ fontSize: "28px", margin: "10px 0" }}>{theme.title}</h1>
        <span className="line">{theme.line}</span>
        <div className="rep">
          <button
            className="btn"
            style={{ background: theme.btnBg, boxShadow: theme.btnShadow }}
            onClick={() => navigate(theme.link)}
          >
            {theme.btn}
          </button>
        </div>
      </div>

      {/* Featured Header */}
      <div className="look">
        <span className="act">Featured listings</span>
        <button className="all" onClick={() => window.scrollTo({ top: 400, behavior: "smooth" })}>
          view all ➝
        </button>
      </div>

      {/* Items Grid */}
      <div className="items" id="sellItems">
        {loading ? (
          <p style={{ gridColumn: "1 / -1", textAlign: "center", color: "var(--muted)", padding: "40px" }}>
            Loading items...
          </p>
        ) : items.length === 0 ? (
          <p style={{ gridColumn: "1 / -1", textAlign: "center", color: "var(--muted)", padding: "40px" }}>
            No items listed in this section yet.
          </p>
        ) : (
          items.map((item) => (
            <div key={item._id} className="item" onClick={() => setSelectedItem(item)} style={{ cursor: "pointer" }}>
              <img
                src={item.imageUrl || "/no-image.png"}
                alt={item.title}
                onError={(e) => (e.target.src = "/no-image.png")}
              />
              <div className="identity" style={{ textTransform: "capitalize", fontWeight: 700, fontSize: "14px" }}>
                {item.type}
              </div>
              <div className="name">
                <h3 style={{ fontSize: "16px", fontWeight: 700, margin: "4px 0" }}>{item.title}</h3>
              </div>
              <div className="location">📍 {item.location || "Campus"}</div>
              <div className="last" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "6px" }}>
                <div className="time" style={{ fontWeight: 800, color: "var(--teal-dark)", fontSize: "15px" }}>
                  {item.price || item.category || "Campus"}
                </div>
                <button
                  className="claim"
                  onClick={(e) => handleChatWithSeller(e, item)}
                >
                  Chat
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div id="itemModal" className="modal" style={{ display: "flex" }}>
          <div className="modal-content">
            <span className="close-btn" onClick={() => setSelectedItem(null)}>
              &times;
            </span>
            <img
              id="modalImage"
              src={selectedItem.imageUrl || "/no-image.png"}
              alt={selectedItem.title}
              onError={(e) => (e.target.src = "/no-image.png")}
            />
            <div className="modal-body">
              <h2 id="modalTitle">{selectedItem.title}</h2>
              <p>
                <strong>Category:</strong> <span>{selectedItem.category || "General"}</span>
              </p>
              <p>
                <strong>Location:</strong> <span>{selectedItem.location || "Campus"}</span>
              </p>
              {selectedItem.price && (
                <p>
                  <strong>Price:</strong> <span>{selectedItem.price}</span>
                </p>
              )}
              <p>
                <strong>Description:</strong>
              </p>
              <p id="modalDescription" style={{ whiteSpace: "pre-wrap", color: "var(--muted)" }}>
                {selectedItem.description || "No description provided."}
              </p>
              <button id="modalChatBtn" className="claim" onClick={(e) => handleChatWithSeller(e, selectedItem)}>
                Chat with Seller
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
