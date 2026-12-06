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

// Read tab-local sessionStorage first; if empty (brand new tab), bootstrap from localStorage
function readSessionItem(key) {
  const tabVal = sessionStorage.getItem(key);
  if (tabVal !== null) return tabVal;
  const globalVal = localStorage.getItem(key);
  if (globalVal !== null) {
    sessionStorage.setItem(key, globalVal);
  }
  return globalVal;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    clearLegacyCrossAppSession();
    return readSessionItem(STORAGE_KEYS.TOKEN);
  });

  const [user, setUser] = useState(() => {
    clearLegacyCrossAppSession();
    try {
      const saved = readSessionItem(STORAGE_KEYS.USER);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (!parsed || !parsed._id) return null;
      return parsed;
    } catch {
      return null;
    }
  });

  const [unreadCount, setUnreadCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const [activeChatTarget, setActiveChatTarget] = useState(() => {
    const id = sessionStorage.getItem(STORAGE_KEYS.CHAT_USER_ID);
    const name = sessionStorage.getItem(STORAGE_KEYS.CHAT_USERNAME);
    return id ? { id, name: name || "User" } : null;
  });

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setUnreadCount(0);
    setOnlineUsers([]);
    setSocketConnected(false);
    setActiveChatTarget(null);
    Object.values(STORAGE_KEYS).forEach((k) => {
      sessionStorage.removeItem(k);
      localStorage.removeItem(k);
    });
    const socket = getSocket();
    if (socket.connected) {
      socket.emit("unregister");
      socket.disconnect();
    }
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
        if (!prev || String(prev._id) !== String(profile._id)) return prev;
        const updated = { ...prev, ...profile };
        const serialized = JSON.stringify(updated);
        sessionStorage.setItem(STORAGE_KEYS.USER, serialized);
        sessionStorage.setItem(STORAGE_KEYS.USERNAME, updated.name || "");
        sessionStorage.setItem(STORAGE_KEYS.ROLE, updated.role || "user");
        localStorage.setItem(STORAGE_KEYS.USER, serialized);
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
    const socket = getSocket();

    if (!token || !user?._id) {
      if (socket.connected) {
        socket.emit("unregister");
        socket.disconnect();
      }
      setSocketConnected(false);
      return;
    }

    const registerSocket = () => {
      setSocketConnected(true);
      socket.emit("register", user._id);
      socket.emit("getOnlineUsers");
    };

    const onDisconnect = () => {
      setSocketConnected(false);
    };

    const onReceiveMessage = () => {
      fetchUnreadCount(user._id);
    };

    const onMessagesRead = () => {
      fetchUnreadCount(user._id);
    };

    const onOnlineUsers = (usersList) => {
      if (Array.isArray(usersList)) {
        setOnlineUsers(usersList.map(String));
      }
    };

    socket.on("connect", registerSocket);
    socket.on("disconnect", onDisconnect);
    socket.on("receiveMessage", onReceiveMessage);
    socket.on("messagesRead", onMessagesRead);
    socket.on("onlineUsers", onOnlineUsers);

    // Ensure fresh authenticated socket connection for this user
    if (socket.connected) {
      socket.disconnect();
    }
    socket.connect();

    fetchUnreadCount(user._id);
    const interval = setInterval(() => fetchUnreadCount(user._id), 30000);

    return () => {
      socket.off("connect", registerSocket);
      socket.off("disconnect", onDisconnect);
      socket.off("receiveMessage", onReceiveMessage);
      socket.off("messagesRead", onMessagesRead);
      socket.off("onlineUsers", onOnlineUsers);
      clearInterval(interval);
    };
  }, [token, user?._id, fetchUnreadCount]);

  const login = (newToken, userData) => {
    const serialized = JSON.stringify(userData);
    sessionStorage.setItem(STORAGE_KEYS.TOKEN, newToken);
    sessionStorage.setItem(STORAGE_KEYS.USER, serialized);
    sessionStorage.setItem(STORAGE_KEYS.USER_ID, userData._id);
    sessionStorage.setItem(STORAGE_KEYS.USERNAME, userData.name || "");
    sessionStorage.setItem(STORAGE_KEYS.ROLE, userData.role || "user");
    sessionStorage.removeItem(STORAGE_KEYS.CHAT_USER_ID);
    sessionStorage.removeItem(STORAGE_KEYS.CHAT_USERNAME);

    localStorage.setItem(STORAGE_KEYS.TOKEN, newToken);
    localStorage.setItem(STORAGE_KEYS.USER, serialized);
    localStorage.setItem(STORAGE_KEYS.USER_ID, userData._id);
    localStorage.setItem(STORAGE_KEYS.USERNAME, userData.name || "");
    localStorage.setItem(STORAGE_KEYS.ROLE, userData.role || "user");

    setActiveChatTarget(null);
    setToken(newToken);
    setUser(userData);
    fetchUnreadCount(userData._id);
  };

  const startChatWith = (targetUserId, targetUserName) => {
    if (!targetUserId) return;
    sessionStorage.setItem(STORAGE_KEYS.CHAT_USER_ID, targetUserId);
    sessionStorage.setItem(STORAGE_KEYS.CHAT_USERNAME, targetUserName || "User");
    setActiveChatTarget({ id: targetUserId, name: targetUserName || "User" });
  };

  const clearActiveChatTarget = () => {
    sessionStorage.removeItem(STORAGE_KEYS.CHAT_USER_ID);
    sessionStorage.removeItem(STORAGE_KEYS.CHAT_USERNAME);
    setActiveChatTarget(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!(token && user?._id),
        unreadCount,
        onlineUsers,
        socketConnected,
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
