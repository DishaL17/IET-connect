import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { itemsApi } from "../../api/endpoints";
import { useAuth } from "../../context/AuthContext";
import "../../styles/itemform.css";

export default function ItemForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const initialType = searchParams.get("type") || "sell";
  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Other");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    const t = searchParams.get("type");
    if (t && ["lost", "found", "sell", "rent"].includes(t.toLowerCase())) {
      setType(t.toLowerCase());
    }
  }, [searchParams]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      await itemsApi.create({
        type,
        title,
        category,
        location,
        price: type === "sell" || type === "rent" ? price : undefined,
        description,
        imageUrl: imagePreview || "/no-image.png",
        userId: user?._id
      });

      setMessage({ text: "Listing submitted successfully!", type: "success" });
      setTimeout(() => {
        if (type === "lost") navigate("/lost");
        else if (type === "found") navigate("/found");
        else if (type === "rent") navigate("/rent");
        else navigate("/sell");
      }, 1200);
    } catch (err) {
      setMessage({ text: err.message || "Failed to create listing.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const isPriceVisible = type === "sell" || type === "rent";

  return (
    <div className="itemform-page-wrapper">
      <div className="container">
      <div className="header">
        <div className="brand">
          <div className="logo-icon">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color: "var(--teal)" }}
            >
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
            </svg>
          </div>
          <div className="logo-text">
            <span className="logo-title">IET Connect</span>
            <span className="logo-subtext">Student Hub</span>
          </div>
        </div>
        <Link to="/" className="back-btn" id="backBtn">
          ← Home
        </Link>
      </div>

      <h2 id="formTitle">
        {type === "lost"
          ? "Report Lost Item"
          : type === "found"
          ? "Report Found Item"
          : type === "rent"
          ? "List a Rental"
          : "List an Item"}
      </h2>

      <form id="itemForm" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="itemType">What would you like to do?</label>
          <select id="itemType" value={type} onChange={(e) => setType(e.target.value)} required>
            <option value="lost">Report Lost Item 🔦</option>
            <option value="found">Report Found Item 🤝</option>
            <option value="sell">Sell an Item 📦</option>
            <option value="rent">List a Rental 🔑</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="itemTitle" id="labelTitle">
            Item Name
          </label>
          <input
            type="text"
            id="itemTitle"
            placeholder="e.g. iPhone 13, Casio Calculator"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="itemCategory">Category</label>
          <select id="itemCategory" value={category} onChange={(e) => setCategory(e.target.value)} required>
            <option value="Other">Other</option>
            <option value="Phone">Phone</option>
            <option value="Keys">Keys</option>
            <option value="Wallet">Wallet</option>
            <option value="Card">Card / ID Card</option>
            <option value="Document">Document / Notes</option>
            <option value="Book">Textbook</option>
            <option value="Calculator">Calculator</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="itemLocation" id="labelLocation">
            {type === "lost" ? "Last Seen Location" : "Location"}
          </label>
          <input
            type="text"
            id="itemLocation"
            placeholder="e.g. Library 3rd Floor, Canteen"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />
        </div>

        {isPriceVisible && (
          <div className="form-group price-field-wrapper" id="priceFieldWrapper">
            <label htmlFor="itemPrice" id="labelPrice">
              {type === "rent" ? "Rental Fee" : "Price"}
            </label>
            <input
              type="text"
              id="itemPrice"
              placeholder={type === "rent" ? "e.g. ₹50/day" : "e.g. ₹500, Free"}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="itemDescription">Description / Details</label>
          <textarea
            id="itemDescription"
            placeholder="Add any descriptive details (color, brand, distinguishing marks, condition)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>

        <div className="form-group">
          <label htmlFor="itemImage">Upload Image</label>
          <input type="file" id="itemImage" accept="image/*" onChange={handleImageChange} />
          {imagePreview && (
            <img
              id="imagePreview"
              src={imagePreview}
              alt="Preview"
              style={{ display: "block", width: "200px", marginTop: "10px", borderRadius: "10px" }}
            />
          )}
        </div>

        <button type="submit" className="submit-btn" id="submitBtn" disabled={loading}>
          {loading ? "Submitting..." : "Submit Listing"}
        </button>
      </form>

      {message.text && (
        <div
          id="formMessage"
          className="message"
          style={{
            marginTop: "15px",
            padding: "10px",
            borderRadius: "8px",
            textAlign: "center",
            background: message.type === "success" ? "#dcfce7" : "#fee2e2",
            color: message.type === "success" ? "#166534" : "#991b1b"
          }}
        >
          {message.text}
        </div>
      )}
      </div>
    </div>
  );
}
