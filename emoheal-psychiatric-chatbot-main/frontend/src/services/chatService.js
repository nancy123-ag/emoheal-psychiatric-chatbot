// Chat service - handles WebSocket connection and API calls
class ChatService {
  constructor() {
    this.ws = null;
    this.apiBase = "http://localhost:8000";
    this.userId = "testuser";
  }

  // Connect WebSocket
 connectWebSocket(userId, onMessage, onError, onOpen) {
    this.userId = userId;
    const wsUrl = `ws://localhost:8000/ws/chat/${userId}`;
    
    this.ws = new WebSocket(wsUrl);
    
    this.ws.onopen = () => {
  console.log(" WebSocket connected");
  if (onOpen) onOpen();
};

    
    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (e) {
        console.error("Message parse error:", e);
      }
    };
    
    this.ws.onerror = (error) => {
      console.error("❌ WebSocket error:", error);
      onError(error);
    };
    
    this.ws.onclose = () => {
      console.log("WebSocket disconnected");
    };
  }

  // Send message
  sendMessage(message) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ message }));
    }
  }

  // Get chat history
  async getChatHistory(userId, limit = 50) {
    try {
      const response = await fetch(
        `${this.apiBase}/api/chat-history/${userId}?limit=${limit}`
      );
      const data = await response.json();
      return data.history || [];
    } catch (error) {
      console.error("Error fetching history:", error);
      return [];
    }
  }

  // Get mood summary
 // Get mood summary (VERIFY THIS SECTION EXISTS)
async getMoodSummary(userId, days = 7) {
  try {
    const response = await fetch(
      `${this.apiBase}/api/mood-summary/${userId}?days=${days}`,
      { mode: 'cors' }
    );
    const data = await response.json();
    console.log("📊 Mood data:", data);
    return data;
  } catch (error) {
    console.error("Error fetching mood:", error);
    return null;
  }
}
  // Get crisis alerts
  async getCrisisAlerts(userId) {
    try {
      const response = await fetch(
        `${this.apiBase}/api/crisis-alerts/${userId}`
      );
      return await response.json();
    } catch (error) {
      console.error("Error fetching alerts:", error);
      return null;
    }
  }

  // Get user stats
  async getUserStats(userId) {
    try {
      const response = await fetch(
        `${this.apiBase}/api/user-stats/${userId}`
      );
      return await response.json();
    } catch (error) {
      console.error("Error fetching stats:", error);
      return null;
    }
  }

  // Disconnect
  disconnect() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

export default new ChatService();
