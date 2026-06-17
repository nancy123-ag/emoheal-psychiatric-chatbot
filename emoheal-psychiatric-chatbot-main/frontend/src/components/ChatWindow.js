import React, { useState, useEffect, useRef, useCallback } from "react";
import chatService from "../services/chatService";
import "./ChatWindow.css";
import MoodDashboard from "./MoodDashboard";

function ChatWindow() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [userId] = useState("testuser");
  const [isConnected, setIsConnected] = useState(false);
  const [crisisAlert, setCrisisAlert] = useState(null);
  const [stats, setStats] = useState(null);
  const messagesEndRef = useRef(null);
  const connectChat = useCallback(() => {
    console.log("🔌 Connecting WebSocket for user:", userId);

    chatService.connectWebSocket(
      userId,
      (data) => {
        console.log("📨 Received:", data);
        if (data.type === "crisis_alert") {
          setCrisisAlert(data);
          setMessages((prev) => [...prev, { type: "crisis", ...data }]);
        } else {
          setMessages((prev) => [...prev, data]);
        }
        setIsConnected(true);
      },
      (error) => {
        console.error("❌ Connection failed:", error);
        setIsConnected(false);
      },
      () => {
        console.log("🟢 WebSocket open");
        setIsConnected(true);
      }
    );
  }, [userId]);

  const fetchStats = useCallback(async () => {
    console.log("📊 Fetching stats for:", userId);
    try {
      const statsData = await chatService.getUserStats(userId);
      if (statsData && statsData.success) {
        setStats(statsData);
      }
    } catch (error) {
      console.error("Stats fetch failed:", error);
    }
  }, [userId]);

  // Connect on mount
  useEffect(() => {
    connectChat();
    fetchStats();
    return () => {
      chatService.disconnect();
    };
  }, [connectChat, fetchStats]);
  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Connect to WebSocket
 // In ChatWindow.js, replace connectChat with this:



  // Send message
  const handleSend = () => {
    if (!input.trim()) return;

    // Add user message
    setMessages((prev) => [
      ...prev,
      { type: "user_message", message: input, timestamp: new Date().toISOString() },
    ]);

    // Send to WebSocket
    chatService.sendMessage(input);
    setInput("");
  };

  return (
  <div className="chat-wrapper">
    {/* LEFT SIDE: CHAT (70%) */}
    <div className="chat-container">
      {/* Header */}
      <div className="chat-header">
        <h1>🧠 EmoHeal - Mental Health Support</h1>
        <div className="header-info">
          <span className={`status ${isConnected ? "connected" : "disconnected"}`}>
            {isConnected ? "🟢 Connected" : "🔴 Disconnected"}
          </span>
          {stats && stats.success && (
            <span className="stats-info">
              Messages: {stats.total_messages} | Sessions: {stats.total_sessions}
            </span>
          )}
        </div>
      </div>

      {/* Crisis Alert */}
      {crisisAlert && (
        <div className="crisis-alert">
          <h3>⚠️ Crisis Support Available</h3>
          <p>{crisisAlert.message}</p>
          <div className="crisis-resources">
            <p>🚨 Hotline: {crisisAlert.resources.suicide_hotline}</p>
            <p>💬 Text: {crisisAlert.resources.crisis_text}</p>
            <p>🚑 Emergency: {crisisAlert.resources.emergency}</p>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="messages-container">
        {messages.length === 0 && (
          <div className="welcome-message">
            <h2>Welcome to EmoHeal</h2>
            <p>Share how you're feeling. I'm here to listen.</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`message ${
              msg.type === "user_message"
                ? "user"
                : msg.type === "crisis"
                ? "crisis"
                : "bot"
            }`}
          >
            <div className="message-content">
              {msg.type === "user_message" && <p>{msg.message}</p>}

              {msg.type === "bot_response" && (
                <>
                  <p>{msg.message}</p>
                  {msg.emotions && msg.emotions.length > 0 && (
                    <div className="emotions">
                      <strong>Emotions detected:</strong>
                      {msg.emotions.map((e, i) => (
                        <span key={i} className="emotion-tag">
                          {e.emotion} ({(e.score * 100).toFixed(0)}%)
                        </span>
                      ))}
                    </div>
                  )}
                  {msg.sentiment && (
                    <div className="sentiment">
                      Sentiment: {(msg.sentiment.compound * 100).toFixed(0)}%
                    </div>
                  )}
                </>
              )}

              {msg.type === "crisis" && (
                <div className="crisis-content">
                  <strong>🚨 {msg.message}</strong>
                </div>
              )}
            </div>
            <span className="message-time">
              {new Date(msg.timestamp).toLocaleTimeString()}
            </span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="input-container">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleSend()}
          placeholder="How are you feeling today?"
          className="message-input"
        />
        <button onClick={handleSend} className="send-button">
          Send
        </button>
      </div>
    </div>

    {/* RIGHT SIDE: MOOD DASHBOARD (30%) */}
    <div className="chat-sidebar">
      <MoodDashboard userId={userId} />
    </div>
  </div>
);
}

export default ChatWindow;
