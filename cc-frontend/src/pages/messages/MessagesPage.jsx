import React, { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { messagesApi, profileApi } from "../../api/endpoints";
import { getSocket } from "../../api/config";
import "../../styles/notification.css";

export default function MessagesPage() {
  const {
    user,
    activeChatTarget,
    clearActiveChatTarget,
    fetchUnreadCount,
    onlineUsers,
    socketConnected
  } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loadingChats, setLoadingChats] = useState(true);
  const [sending, setSending] = useState(false);

  // New chat modal/drawer state
  const [showNewChat, setShowNewChat] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");

  const messagesEndRef = useRef(null);
  const hasAutoSelectedRef = useRef(false);
  const activeContactRef = useRef(null);
  const currentUserIdRef = useRef(user?._id ? String(user._id) : null);

  useEffect(() => {
    activeContactRef.current = activeContact;
  }, [activeContact]);

  // Reset all chat state whenever the signed-in user changes
  useEffect(() => {
    const uid = user?._id ? String(user._id) : null;
    if (currentUserIdRef.current !== uid) {
      currentUserIdRef.current = uid;
      hasAutoSelectedRef.current = false;
      setActiveContact(null);
      activeContactRef.current = null;
      setMessages([]);
      setConversations([]);
      setShowNewChat(false);
    }
  }, [user?._id]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const appendUniqueMessage = useCallback((msg) => {
    if (!msg) return;
    setMessages((prev) => {
      if (msg._id && prev.some((m) => String(m._id) === String(msg._id))) {
        return prev;
      }
      return [...prev, msg];
    });
  }, []);

  const loadConversations = useCallback(async () => {
    if (!user?._id) return;
    try {
      const data = await messagesApi.getConversations(user._id);
      if (Array.isArray(data)) setConversations(data);
    } catch (err) {
      console.warn("Error loading conversations:", err);
    } finally {
      setLoadingChats(false);
    }
  }, [user?._id]);

  const loadChatHistory = useCallback(
    async (contactId) => {
      if (!user?._id || !contactId) return;
      const requestedUserId = String(user._id);
      const requestedContactId = String(contactId);
      setMessages([]);
      try {
        const history = await messagesApi.getMessages(requestedUserId, requestedContactId);
        // Guard against stale async responses if user switched chats or accounts
        if (
          currentUserIdRef.current !== requestedUserId ||
          String(activeContactRef.current?.id) !== requestedContactId
        ) {
          return;
        }
        setMessages(Array.isArray(history) ? history : []);
        await messagesApi.markAsRead(requestedContactId, requestedUserId);
        fetchUnreadCount();
        loadConversations();
      } catch (err) {
        console.error("Error loading chat history:", err);
      } finally {
        setTimeout(scrollToBottom, 50);
      }
    },
    [user?._id, fetchUnreadCount, loadConversations, scrollToBottom]
  );

  const handleSelectContact = useCallback(
    (c) => {
      const contactObj = {
        id: String(c.userId || c.id || c._id),
        name: c.username || c.name || "User"
      };
      activeContactRef.current = contactObj;
      setActiveContact(contactObj);
      setShowNewChat(false);
      loadChatHistory(contactObj.id);
    },
    [loadChatHistory]
  );

  // Socket listeners & initial load
  useEffect(() => {
    if (!user?._id) return;
    loadConversations();

    const socket = getSocket();
    if (!socket.connected) {
      socket.connect();
    } else {
      socket.emit("register", user._id);
    }

    const myId = String(user._id);

    const onReceive = (msg) => {
      const senderId = String(msg.senderId || "");
      const receiverId = String(msg.receiverId || "");
      const currentContact = activeContactRef.current;

      if (
        currentContact &&
        ((senderId === String(currentContact.id) && receiverId === myId) ||
          (senderId === myId && receiverId === String(currentContact.id)))
      ) {
        appendUniqueMessage(msg);
        if (senderId === String(currentContact.id)) {
          messagesApi.markAsRead(senderId, myId).catch(console.warn);
          fetchUnreadCount();
        }
        setTimeout(scrollToBottom, 50);
      }
      loadConversations();
    };

    const onSent = (msg) => {
      const senderId = String(msg.senderId || "");
      const receiverId = String(msg.receiverId || "");
      const currentContact = activeContactRef.current;

      if (
        currentContact &&
        ((senderId === myId && receiverId === String(currentContact.id)) ||
          (senderId === String(currentContact.id) && receiverId === myId))
      ) {
        appendUniqueMessage(msg);
        setTimeout(scrollToBottom, 50);
      }
      loadConversations();
    };

    socket.on("receiveMessage", onReceive);
    socket.on("messageSent", onSent);

    return () => {
      socket.off("receiveMessage", onReceive);
      socket.off("messageSent", onSent);
    };
  }, [user?._id, loadConversations, fetchUnreadCount, appendUniqueMessage, scrollToBottom]);

  // Handle incoming chat target from Listings/Clubs or auto-select first chat on desktop only
  useEffect(() => {
    if (activeChatTarget?.id) {
      hasAutoSelectedRef.current = true;
      const contactObj = {
        id: String(activeChatTarget.id),
        name: activeChatTarget.name || "User"
      };
      activeContactRef.current = contactObj;
      setActiveContact(contactObj);
      loadChatHistory(contactObj.id);
      clearActiveChatTarget();
    } else if (
      !hasAutoSelectedRef.current &&
      !activeContact &&
      conversations.length > 0 &&
      window.innerWidth > 768
    ) {
      hasAutoSelectedRef.current = true;
      handleSelectContact(conversations[0]);
    }
  }, [
    activeChatTarget,
    conversations,
    activeContact,
    loadChatHistory,
    clearActiveChatTarget,
    handleSelectContact
  ]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleOpenNewChat = async () => {
    setShowNewChat((prev) => !prev);
    if (allUsers.length === 0) {
      try {
        const list = await profileApi.getAllUsers();
        if (Array.isArray(list)) {
          setAllUsers(list.filter((u) => String(u._id) !== String(user?._id)));
        }
      } catch (err) {
        console.warn("Could not load users:", err);
      }
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeContact || !user?._id || sending) return;

    const text = inputText.trim();
    setInputText("");
    setSending(true);

    const socket = getSocket();

    try {
      if (socket.connected) {
        await new Promise((resolve, reject) => {
          let settled = false;
          const timer = setTimeout(() => {
            if (!settled) {
              settled = true;
              reject(new Error("Socket timeout"));
            }
          }, 4000);

          socket.emit(
            "sendMessage",
            {
              senderId: user._id,
              receiverId: activeContact.id,
              text
            },
            (ack) => {
              if (settled) return;
              settled = true;
              clearTimeout(timer);
              if (ack && ack.ok && ack.data) {
                appendUniqueMessage(ack.data);
                loadConversations();
                resolve(ack.data);
              } else {
                reject(new Error(ack?.error || "Failed to send message"));
              }
            }
          );
        });
      } else {
        const res = await messagesApi.sendMessage({
          senderId: user._id,
          receiverId: activeContact.id,
          text
        });
        appendUniqueMessage(res?.data || res);
        loadConversations();
      }
      setTimeout(scrollToBottom, 50);
    } catch (err) {
      // Fallback to REST API if socket timed out
      try {
        const res = await messagesApi.sendMessage({
          senderId: user._id,
          receiverId: activeContact.id,
          text
        });
        appendUniqueMessage(res?.data || res);
        loadConversations();
        setTimeout(scrollToBottom, 50);
      } catch (restErr) {
        console.error("Failed to send message:", restErr || err);
        setInputText(text);
      }
    } finally {
      setSending(false);
    }
  };

  const isContactOnline =
    activeContact && onlineUsers.includes(String(activeContact.id));

  const filteredUsers = allUsers.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q))
    );
  });

  return (
    <main className="main messages-page">
      <div
        className={`chat-container ${activeContact ? "active-chat-open" : ""}`}
        id="chatContainer"
      >
        {/* Chat Sidebar */}
        <div className="chat-sidebar" id="chatSidebar">
          <div className="chat-sidebar-header">
            <div className="chat-sidebar-title-row">
              <h2>Messages</h2>
              <span
                className={`socket-pill ${socketConnected ? "connected" : "disconnected"}`}
                title={socketConnected ? "Real-time connected" : "Reconnecting..."}
              >
                {socketConnected ? "Live" : "Offline"}
              </span>
            </div>
            <button
              type="button"
              className="new-chat-toggle-btn"
              onClick={handleOpenNewChat}
            >
              {showNewChat ? "Close" : "+ New Chat"}
            </button>
          </div>

          {showNewChat ? (
            <div className="new-chat-panel">
              <input
                type="text"
                className="new-chat-search"
                placeholder="Search students..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
              <div className="conversation-list">
                {filteredUsers.length === 0 ? (
                  <div className="loading-chats">No users found</div>
                ) : (
                  filteredUsers.map((u) => (
                    <div
                      key={u._id}
                      className="conversation-item"
                      onClick={() => handleSelectContact(u)}
                    >
                      <div className="conv-avatar">
                        {(u.name || "U").charAt(0).toUpperCase()}
                      </div>
                      <div className="conv-details">
                        <div className="conv-top">
                          <span className="conv-name">{u.name || "Student"}</span>
                          {onlineUsers.includes(String(u._id)) && (
                            <span className="online-dot-sm" title="Online" />
                          )}
                        </div>
                        <div className="conv-bottom">
                          <span className="conv-preview">{u.email}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="conversation-list" id="conversationList">
              {loadingChats ? (
                <div className="loading-chats">Loading conversations...</div>
              ) : conversations.length === 0 ? (
                <div className="loading-chats">
                  No conversations yet. Click <strong>+ New Chat</strong> or message a seller from any listing.
                </div>
              ) : (
                conversations.map((c) => {
                  const cId = String(c.userId || c.id);
                  const isSelected =
                    activeContact && String(activeContact.id) === cId;
                  const unread = c.unreadCount || 0;
                  const msgTime = c.time || c.lastMessageTime;
                  const isUserOnline = onlineUsers.includes(cId);

                  return (
                    <div
                      key={cId}
                      className={`conversation-item ${isSelected ? "active" : ""}`}
                      onClick={() => handleSelectContact(c)}
                    >
                      <div className="conv-avatar-wrap">
                        <div className="conv-avatar">
                          {(c.username || "U").charAt(0).toUpperCase()}
                        </div>
                        {isUserOnline && <span className="conv-online-badge" />}
                      </div>
                      <div className="conv-details">
                        <div className="conv-top">
                          <span className="conv-name">{c.username || "User"}</span>
                          {msgTime && (
                            <span className="conv-time">
                              {new Date(msgTime).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit"
                              })}
                            </span>
                          )}
                        </div>
                        <div className="conv-bottom">
                          <span className="conv-preview">
                            {c.lastMessage || "Start chatting..."}
                          </span>
                          {unread > 0 && <span className="unread-badge">{unread}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Chat Main */}
        <div className="chat-main" id="chatMain">
          {!activeContact ? (
            <div className="chat-welcome" id="chatWelcome">
              <div className="welcome-icon">💬</div>
              <h3>Select a conversation</h3>
              <p>Choose a chat from the sidebar or click + New Chat to start messaging</p>
            </div>
          ) : (
            <div className="chat-active" id="chatActive">
              <div className="chat-header">
                <button
                  type="button"
                  className="chat-back-btn"
                  onClick={() => setActiveContact(null)}
                  aria-label="Back to conversations"
                >
                  ← Back
                </button>
                <div className="chat-user-info">
                  <span className="chat-user-avatar" id="chatUserAvatar">
                    {(activeContact.name || "U").charAt(0).toUpperCase()}
                  </span>
                  <div className="chat-user-details">
                    <h3 id="chatUserName">{activeContact.name || "Recipient"}</h3>
                    <span
                      className={`chat-status ${isContactOnline ? "online" : "offline"}`}
                      id="chatStatus"
                    >
                      {isContactOnline ? "● Online" : "○ Offline"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="messages-container" id="messagesContainer">
                {messages.length === 0 ? (
                  <p style={{ textAlign: "center", color: "var(--muted)", margin: "auto" }}>
                    No messages yet. Send a message to start chatting!
                  </p>
                ) : (
                  messages.map((m, idx) => {
                    const isMe = String(m.senderId) === String(user?._id);
                    const content = m.text ?? m.message ?? "";
                    return (
                      <div
                        key={m._id || idx}
                        className={`message-bubble ${isMe ? "sent" : "received"}`}
                      >
                        <div className="message-content">{content}</div>
                        {m.createdAt && (
                          <span className="message-time">
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="message-input-form" id="messageForm" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  id="messageInput"
                  placeholder="Type a message..."
                  autoComplete="off"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
                <button type="submit" id="sendBtn" disabled={sending || !inputText.trim()}>
                  <i className="fi fi-rr-paper-plane"></i>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
