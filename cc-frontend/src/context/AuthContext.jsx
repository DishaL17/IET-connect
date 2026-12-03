import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getSocket } from "../api/config";
import { messagesApi, profileApi } from "../api/endpoints";

const AuthContext = createContext(null);

const STORAGE_KEYS = {
  TOKEN: "cc_token",
  USER: "cc_user",
  USER_ID: "cc_userId",
  USERNAME: "cc_username",
  ROLE: "cc_role",
  CHAT_USER_ID: "cc_activeChatUserId",
  CHAT_USERNAME: "cc_activeChatUsername"
};

function clearLegacyCrossAppSession() {
  try {
    const legacyUserRaw = localStorage.getItem("user");
    if (legacyUserRaw) {
      const parsed = JSON.parse(legacyUserRaw);
      const nameStr = String(parsed?.name || "").toLowerCase();
      if (
        nameStr.includes("farmfriend") ||
        nameStr.includes("demo farmer") ||
        !parsed?._id
      ) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("userId");
        localStorage.removeItem("username");
        localStorage.removeItem("role");
      }
    }
  } catch {
    // Ignore malformed legacy storage
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    clearLegacyCrossAppSession();
    return localStorage.getItem(STORAGE_KEYS.TOKEN);
  });

  const [user, setUser] = useState(() => {
    clearLegacyCrossAppSession();
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (!parsed || !parsed._id) return null;
      return parsed;
    } catch {
      return null;
    }
  });

  const [unreadCount, setUnreadCount] = useState(0);
  const [activeChatTarget, setActiveChatTarget] = useState(() => {
    const id = localStorage.getItem(STORAGE_KEYS.CHAT_USER_ID);
    const name = localStorage.getItem(STORAGE_KEYS.CHAT_USERNAME);
    return id ? { id, name: name || "User" } : null;
  });

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setUnreadCount(0);
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    const socket = getSocket();
    if (socket.connected) socket.disconnect();
  }, []);

  const fetchUnreadCount = useCallback(async (userId) => {
    if (!userId) return;
    try {
      const res = await messagesApi.getUnreadCount(userId);
      setUnreadCount(res.count || 0);
    } catch (err) {
      console.warn("Could not fetch unread messages count:", err);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user?._id) return;
    try {
      const profile = await profileApi.getProfile(user._id);
      setUser((prev) => {
        const updated = { ...prev, ...profile };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
        localStorage.setItem(STORAGE_KEYS.USERNAME, updated.name || "");
        localStorage.setItem(STORAGE_KEYS.ROLE, updated.role || "user");
        return updated;
      });
    } catch (err) {
      if (err.status === 404 || err.status === 401) {
        logout();
      } else {
        console.warn("Could not refresh profile:", err);
      }
    }
  }, [user?._id, logout]);

  // Verify active session against backend once on mount / login
  useEffect(() => {
    if (token && user?._id) {
      refreshProfile();
    }
  }, [token, user?._id, refreshProfile]);

  useEffect(() => {
    if (!token || !user?._id) {
      const socket = getSocket();
      if (socket.connected) socket.disconnect();
      return;
    }

    const socket = getSocket();
    if (!socket.connected) {
      socket.connect();
    }

    const onConnect = () => {
      socket.emit("register", user._id);
    };

    const onReceiveMessage = () => {
      fetchUnreadCount(user._id);
    };

    const onMessagesRead = () => {
      fetchUnreadCount(user._id);
    };

    socket.on("connect", onConnect);
    socket.on("receiveMessage", onReceiveMessage);
    socket.on("messagesRead", onMessagesRead);

    if (socket.connected) {
      socket.emit("register", user._id);
    }

    fetchUnreadCount(user._id);
    const interval = setInterval(() => fetchUnreadCount(user._id), 30000);

    return () => {
      socket.off("connect", onConnect);
      socket.off("receiveMessage", onReceiveMessage);
      socket.off("messagesRead", onMessagesRead);
      clearInterval(interval);
    };
  }, [token, user?._id, fetchUnreadCount]);

  const login = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem(STORAGE_KEYS.TOKEN, newToken);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
    localStorage.setItem(STORAGE_KEYS.USER_ID, userData._id);
    localStorage.setItem(STORAGE_KEYS.USERNAME, userData.name || "");
    localStorage.setItem(STORAGE_KEYS.ROLE, userData.role || "user");
    fetchUnreadCount(userData._id);
  };

  const startChatWith = (targetUserId, targetUserName) => {
    if (!targetUserId) return;
    localStorage.setItem(STORAGE_KEYS.CHAT_USER_ID, targetUserId);
    localStorage.setItem(STORAGE_KEYS.CHAT_USERNAME, targetUserName || "User");
    setActiveChatTarget({ id: targetUserId, name: targetUserName || "User" });
  };

  const clearActiveChatTarget = () => {
    localStorage.removeItem(STORAGE_KEYS.CHAT_USER_ID);
    localStorage.removeItem(STORAGE_KEYS.CHAT_USERNAME);
    setActiveChatTarget(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!(token && user?._id),
        unreadCount,
        login,
        logout,
        refreshProfile,
        fetchUnreadCount: () => fetchUnreadCount(user?._id),
        activeChatTarget,
        startChatWith,
        clearActiveChatTarget
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
