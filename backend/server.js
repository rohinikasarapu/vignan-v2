import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();

// ✅ Middlewares
app.use(express.json());
app.use(cors());

// ✅ Test route
app.get("/", (req, res) => {
  res.send("Server running ✅");
});

// 🚀 MAIN CHAT API
app.post("/chat", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ reply: "No message provided" });
  }

  try {
    // 👉 Call Flask AI backend
    const response = await fetch("http://localhost:5001/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query: message }),
    });

    const data = await response.json();

    // ✅ Send response to frontend
    res.json({
      reply: data.result || "No response from AI",
    });

  } catch (error) {
    console.error("❌ Error:", error);

    res.status(500).json({
      reply: "⚠️ Server error. Try again later.",
    });
  }
});

// ✅ Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});