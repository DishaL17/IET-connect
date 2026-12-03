import React, { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { messagesApi } from "../../api/endpoints";
import { getSocket } from "../../api/config";
import "../../styles/notification.css";

export default function MessagesPage() {
  const { user, activeChatTarget, clearActiveChatTarget, fetchUnreadCount } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loadingChats, setLoadingChats] = useState(true);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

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

  const loadChatHistory = useCallback(async (contactId) => {
    if (!user?._id || !contactId) return;
    try {
      const history = await messagesApi.getMessages(user._id, contactId);
      setMessages(Array.isArray(history) ? history : []);
      await messagesApi.markAsRead(contactId, user._id);
      fetchUnreadCount();
      loadConversations();
    } catch (err) {
      console.error("Error loading chat history:", err);
    } finally {
      setTimeout(scrollToBottom, 50);
    }
  }, [user?._id, fetchUnreadCount, loadConversations]);

  const handleSelectContact = (c) => {
    const contactObj = {
      id: c.userId || c.id,
      name: c.username || c.name || "User"
    };
    setActiveContact(contactObj);
    loadChatHistory(contactObj.id);
  };

  useEffect(() => {
    if (!user?._id) return;
    loadConversations();

    const socket = getSocket();
    const onReceive = (msg) => {
      if (
        activeContact &&
        (msg.senderId === activeContact.id || msg.senderId === user._id)
      ) {
        setMessages((prev) => [...prev, msg]);
        if (msg.senderId === activeContact.id) {
          messagesApi.markAsRead(msg.senderId, user._id);
          fetchUnreadCount();
        }
        setTimeout(scrollToBottom, 50);
      }
      loadConversations();
    };

    const onSent = (msg) => {
      if (
        activeContact &&
        (msg.receiverId === activeContact.id || msg.senderId === user._id)
      ) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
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
  }, [user?._id, activeContact, loadConversations, fetchUnreadCount]);

  useEffect(() => {
    if (activeChatTarget) {
      const contactObj = { id: activeChatTarget.id, name: activeChatTarget.name };
      setActiveContact(contactObj);
      loadChatHistory(contactObj.id);
      clearActiveChatTarget();
    } else if (!activeContact && conversations.length > 0) {
      handleSelectContact(conversations[0]);
    }
  }, [activeChatTarget, conversations, activeContact, loadChatHistory, clearActiveChatTarget]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeContact || !user?._id) return;

    const text = inputText.trim();
    setInputText("");

    try {
      const res = await messagesApi.sendMessage({
        senderId: user._id,
        receiverId: activeContact.id,
        message: text
      });

      if (res && res.data) {
        setMessages((prev) => [...prev, res.data]);
      } else if (res && res._id) {
        setMessages((prev) => [...prev, res]);
      } else {
        setMessages((prev) => [
          ...prev,
          { senderId: user._id, receiverId: activeContact.id, message: text, createdAt: new Date().toISOString() }
        ]);
      }
      loadConversations();
      setTimeout(scrollToBottom, 50);
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  return (
    <main className="main messages-page">
      <div className={`chat-container ${activeContact ? "active-chat-open" : ""}`} id="chatContainer">
        {/* Chat Sidebar */}
        <div className="chat-sidebar" id="chatSidebar">
          <div className="chat-sidebar-header">
            <h2>Messages</h2>
          </div>
          <div className="conversation-list" id="conversationList">
            {loadingChats ? (
              <div className="loading-chats">Loading conversations...</div>
            ) : conversations.length === 0 ? (
              <div className="loading-chats">No conversations yet</div>
            ) : (
              conversations.map((c) => {
                const cId = c.userId || c.id;
                const isSelected = activeContact && activeContact.id === cId;
                const unread = c.unreadCount || 0;

                return (
                  <div
                    key={cId}
                    className={`conversation-item ${isSelected ? "active" : ""}`}
                    onClick={() => handleSelectContact(c)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="conv-avatar">{(c.username || "U").charAt(0).toUpperCase()}</div>
                    <div className="conv-details">
                      <div className="conv-top">
                        <span className="conv-name">{c.username || "User"}</span>
                        {c.lastMessageTime && (
                          <span className="conv-time">
                            {new Date(c.lastMessageTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        )}
                      </div>
                      <div className="conv-bottom">
                        <span className="conv-preview">{c.lastMessage || "Start chatting..."}</span>
                        {unread > 0 && <span className="unread-badge">{unread}</span>}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Main */}
        <div className="chat-main" id="chatMain">
          {!activeContact ? (
            <div className="chat-welcome" id="chatWelcome">
              <div className="welcome-icon">💬</div>
              <h3>Select a conversation</h3>
              <p>Choose a chat from the sidebar to start messaging</p>
            </div>
          ) : (
            <div className="chat-active" id="chatActive" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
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
                    <span className="chat-status" id="chatStatus">
                      Online
                    </span>
                  </div>
                </div>
              </div>

              <div className="messages-container" id="messagesContainer" style={{ flex: 1, overflowY: "auto", padding: "15px" }}>
                {messages.length === 0 ? (
                  <p style={{ textAlign: "center", color: "var(--muted)", margin: "auto" }}>
                    No messages yet. Send a message to start chatting!
                  </p>
                ) : (
                  messages.map((m, idx) => {
                    const isMe = m.senderId === user?._id;
                    return (
                      <div key={m._id || idx} className={`message-bubble ${isMe ? "sent" : "received"}`}>
                        <div className="message-content">{m.message}</div>
                        {m.createdAt && (
                          <span className="message-time">
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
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
                <button type="submit" id="sendBtn">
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
