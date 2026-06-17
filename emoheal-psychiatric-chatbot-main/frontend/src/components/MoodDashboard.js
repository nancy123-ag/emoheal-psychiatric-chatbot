import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import chatService from "../services/chatService";
import "./MoodDashboard.css";

function MoodDashboard({ userId }) {
  const [moodData, setMoodData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch mood summary on mount and every 30 seconds
  useEffect(() => {
    fetchMoodData();
    const interval = setInterval(fetchMoodData, 30000);
    return () => clearInterval(interval);
  }, [userId]);

  const fetchMoodData = async () => {
    try {
      setLoading(true);
      const data = await chatService.getMoodSummary(userId, 7);
      if (data && data.success) {
        setMoodData(data);
        setError(null);
      } else {
        setError("Failed to load mood data");
      }
    } catch (err) {
      console.error("Mood fetch error:", err);
      setError("Error loading mood data");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !moodData) {
    return (
      <div className="mood-dashboard">
        <div className="mood-loading">📊 Loading analytics...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mood-dashboard">
        <div className="mood-error">⚠️ {error}</div>
      </div>
    );
  }

  if (!moodData || moodData.total_messages === 0) {
    return (
      <div className="mood-dashboard">
        <div className="mood-empty">
          <p>📈 Chat more to see mood analytics</p>
        </div>
      </div>
    );
  }

  // Process emotion data for pie chart
  const emotionChartData = moodData.top_emotions.map((item) => ({
    name: item.emotion,
    value: item.count,
  }));

  // Process sentiment trend for line chart
  const sentimentChartData = Object.entries(moodData.sentiment_trend || {})
    .map(([date, data]) => ({
      date: new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      sentiment: Math.round(data.average * 100),
      messages: data.count,
    }))
    .slice(-7); // Last 7 days

  // Colors for emotions
  const COLORS = [
    "#667eea",
    "#764ba2",
    "#f093fb",
    "#4facfe",
    "#00f2fe",
    "#43e97b",
    "#fa709a",
    "#fee140",
  ];

  // Sentiment color (negative, neutral, positive)
  const getSentimentColor = (value) => {
    if (value < 0) return "#ef4444"; // Red
    if (value < 30) return "#f59e0b"; // Orange
    if (value < 70) return "#eab308"; // Yellow
    return "#22c55e"; // Green
  };

  return (
    <div className="mood-dashboard">
      {/* Header */}
      <div className="mood-header">
        <h2>📊 Mood Analytics</h2>
        <p className="mood-period">7-Day Summary</p>
      </div>

      {/* Stats Overview */}
      <div className="mood-stats">
        <div className="stat-card">
          <div className="stat-label">Total Messages</div>
          <div className="stat-value">{moodData.total_messages}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Average Sentiment</div>
          <div
            className="stat-value"
            style={{ color: getSentimentColor(moodData.average_sentiment * 100) }}
          >
            {(moodData.average_sentiment * 100).toFixed(0)}%
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Top Emotion</div>
          <div className="stat-value">
            {moodData.top_emotions.length > 0
              ? moodData.top_emotions[0].emotion
              : "N/A"}
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="mood-charts">
        {/* Emotion Distribution Pie Chart */}
        {emotionChartData.length > 0 && (
          <div className="chart-container">
            <h3>Emotion Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={emotionChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {emotionChartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Sentiment Trend Line Chart */}
        {sentimentChartData.length > 0 && (
          <div className="chart-container">
            <h3>Sentiment Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={sentimentChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="date" stroke="white" />
                <YAxis stroke="white" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(0,0,0,0.8)",
                    border: "1px solid #667eea",
                  }}
                  formatter={(value) => `${value}%`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="sentiment"
                  stroke="#667eea"
                  dot={{ fill: "#667eea", r: 4 }}
                  activeDot={{ r: 6 }}
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Emotions List */}
      {moodData.emotion_distribution && (
        <div className="mood-emotions">
          <h3>All Emotions Detected</h3>
          <div className="emotion-list">
            {Object.entries(moodData.emotion_distribution).map(([emotion, count]) => (
              <div key={emotion} className="emotion-item">
                <div className="emotion-name">{emotion}</div>
                <div className="emotion-bar">
                  <div
                    className="emotion-fill"
                    style={{
                      width: `${
                        (count /
                          Math.max(
                            ...Object.values(moodData.emotion_distribution)
                          )) *
                        100
                      }%`,
                    }}
                  />
                </div>
                <div className="emotion-count">{count}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <button className="mood-refresh" onClick={fetchMoodData}>
        🔄 Refresh
      </button>
    </div>
  );
}

export default MoodDashboard;
