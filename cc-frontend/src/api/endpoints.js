import { fetchApi } from "./config";

// --- Auth APIs ---
export const authApi = {
  login: (credentials) =>
    fetchApi("/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    }),

  register: (userData) =>
    fetchApi("/register", {
      method: "POST",
      body: JSON.stringify(userData)
    }),

  demoLogin: () =>
    fetchApi("/api/demo-login", {
      method: "POST"
    }),

  forgotPasswordVerifyEmail: (email) =>
    fetchApi("/api/forgot-password/verify-email", {
      method: "POST",
      body: JSON.stringify({ email })
    }),

  forgotPasswordReset: (data) =>
    fetchApi("/api/forgot-password/reset", {
      method: "POST",
      body: JSON.stringify(data)
    })
};

// --- Items (Marketplace & Lost/Found) APIs ---
export const itemsApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    if (params.type) query.append("type", params.type);
    if (params.status) query.append("status", params.status);
    const qs = query.toString();
    return fetchApi(`/api/items${qs ? `?${qs}` : ""}`);
  },

  getById: (id) => fetchApi(`/api/items/${id}`),

  create: (itemData) =>
    fetchApi("/api/items", {
      method: "POST",
      body: JSON.stringify(itemData)
    }),

  update: (id, itemData) =>
    fetchApi(`/api/items/${id}`, {
      method: "PUT",
      body: JSON.stringify(itemData)
    }),

  delete: (id) =>
    fetchApi(`/api/items/${id}`, {
      method: "DELETE"
    }),

  getMyPosts: (userId) => fetchApi(`/api/myposts/${userId}`)
};

// --- Announcements APIs ---
export const announcementsApi = {
  getAll: () => fetchApi("/api/announcements"),

  getLatest: () => fetchApi("/api/announcements/latest"),

  getMyAnnouncements: (userId) => fetchApi(`/api/myannouncements/${userId}`),

  create: (data) =>
    fetchApi("/api/announcements", {
      method: "POST",
      body: JSON.stringify(data)
    }),

  update: (id, data) =>
    fetchApi(`/api/announcements/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    }),

  delete: (id) =>
    fetchApi(`/api/announcements/${id}`, {
      method: "DELETE"
    })
};

// --- Clubs APIs ---
export const clubsApi = {
  getAll: () => fetchApi("/api/clubs"),

  getById: (id) => fetchApi(`/api/clubs/${id}`),

  create: (data) =>
    fetchApi("/api/clubs", {
      method: "POST",
      body: JSON.stringify(data)
    }),

  update: (id, data) =>
    fetchApi(`/api/clubs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    }),

  approve: (id) =>
    fetchApi(`/api/clubs/${id}/approve`, {
      method: "PUT"
    }),

  delete: (id) =>
    fetchApi(`/api/clubs/${id}`, {
      method: "DELETE"
    })
};

// --- Messages & Chat APIs ---
export const messagesApi = {
  getConversations: (userId) => fetchApi(`/api/messages/conversations/${userId}`),

  getMessages: (userId1, userId2) => fetchApi(`/api/messages/${userId1}/${userId2}`),

  sendMessage: (data) =>
    fetchApi("/api/messages", {
      method: "POST",
      body: JSON.stringify(data)
    }),

  getUnreadCount: (userId) => fetchApi(`/api/messages/unread-count/${userId}`),

  markAsRead: (senderId, receiverId) =>
    fetchApi(`/api/messages/read/${senderId}/${receiverId}`, {
      method: "PUT"
    })
};

// --- Profile & Verification APIs ---
export const profileApi = {
  getProfile: (id) => fetchApi(`/api/profile/${id}`),

  getAllUsers: () => fetchApi("/api/users"),

  updateProfile: (id, data) =>
    fetchApi(`/api/profile/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    }),

  changePassword: (id, data) =>
    fetchApi(`/api/profile/${id}/change-password`, {
      method: "PUT",
      body: JSON.stringify(data)
    }),

  submitVerification: (id, data) =>
    fetchApi(`/api/profile/${id}/verification`, {
      method: "POST",
      body: JSON.stringify(data)
    }),

  getPendingVerifications: () => fetchApi("/api/admin/pending-verifications"),

  approveStudent: (id) =>
    fetchApi(`/api/admin/approve-student/${id}`, {
      method: "PUT"
    }),

  rejectStudent: (id) =>
    fetchApi(`/api/admin/reject-student/${id}`, {
      method: "DELETE"
    })
};

// --- Feedback & Reviews APIs ---
export const feedbackApi = {
  sendFeedback: (data) =>
    fetchApi("/api/feedback", {
      method: "POST",
      body: JSON.stringify(data)
    }),

  getReviews: (userId) => fetchApi(`/api/reviews/${userId}`),

  createReview: (data) =>
    fetchApi("/api/reviews", {
      method: "POST",
      body: JSON.stringify(data)
    })
};
