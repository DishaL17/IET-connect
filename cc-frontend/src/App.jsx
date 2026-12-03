import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";

// Main App Pages
import Home from "./pages/home/Home";
import ItemsListPage from "./pages/items/ItemsListPage";
import ItemForm from "./pages/items/ItemForm";
import MyPosts from "./pages/items/MyPosts";
import AnnouncementsPage from "./pages/announcements/AnnouncementsPage";
import AnnouncementFormPage from "./pages/announcements/AnnouncementFormPage";
import MessagesPage from "./pages/messages/MessagesPage";
import SettingsPage from "./pages/settings/SettingsPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Application Routes inside Layout */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Home />} />
            
            {/* Items / Marketplace routes */}
            <Route path="/sell" element={<ItemsListPage defaultType="sell" />} />
            <Route path="/rent" element={<ItemsListPage defaultType="rent" />} />
            <Route path="/lost" element={<ItemsListPage defaultType="lost" />} />
            <Route path="/found" element={<ItemsListPage defaultType="found" />} />
            <Route path="/itemform" element={<ItemForm />} />
            <Route path="/post" element={<MyPosts />} />
            
            {/* Announcements */}
            <Route path="/announcement" element={<AnnouncementsPage />} />
            <Route path="/announcementform" element={<AnnouncementFormPage />} />
            
            {/* Messages */}
            <Route path="/message" element={<MessagesPage />} />
            
            {/* Settings */}
            <Route path="/setting" element={<SettingsPage />} />

            {/* Aliases for convenience */}
            <Route path="/items" element={<Navigate to="/sell" replace />} />
            <Route path="/my-post" element={<Navigate to="/post" replace />} />
            <Route path="/announcements" element={<Navigate to="/announcement" replace />} />
            <Route path="/messages" element={<Navigate to="/message" replace />} />
            <Route path="/settings" element={<Navigate to="/setting" replace />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
