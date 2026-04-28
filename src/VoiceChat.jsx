import React, { useState, useRef } from "react";

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-US"; // change to "te-IN" or "hi-IN"
}

export default function VoiceChat() {
  const [input, setInput] = useState("");
  const [chat, setChat] = useState([]);
  const isListening = useRef(false);

  // 🎤 Start Listening
  const startListening = () => {
    if (!recognition) {
      alert("Speech Recognition not supported in this browser");
      return;
    }

    isListening.current = true;
    recognition.start();

    recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;
      console.log("🎤 You said:", transcript);

      setInput(transcript);

      // Send to backend
      sendMessage(transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech error:", event.error);
    };

    recognition.onend = () => {
      isListening.current = false;
    };
  };

  // 📡 Send message to backend
  const sendMessage = async (messageText) => {
    try {
      const res = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: messageText }),
      });

      const data = await res.json();

      // Update chat UI
      setChat((prev) => [
        ...prev,
        { role: "user", text: messageText },
        { role: "bot", text: data.reply },
      ]);

      // 🔊 Speak response
      speakText(data.reply);
    } catch (err) {
      console.error("Error:", err);
    }
  };

  // 🔊 Text → Speech
  const speakText = (text) => {
    if (!window.speechSynthesis) return;

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = "en-US"; // change to "te-IN" or "hi-IN"
    utterance.pitch = 1;
    utterance.rate = 1;
    utterance.volume = 1;

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>🎙️ Voice Chat</h2>

      {/* Chat Display */}
      <div style={{ marginBottom: "20px" }}>
        {chat.map((msg, index) => (
          <p key={index}>
            <b>{msg.role === "user" ? "You" : "AI"}:</b> {msg.text}
          </p>
        ))}
      </div>

      {/* Input */}
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Speak or type..."
        style={{ padding: "10px", width: "60%" }}
      />

      {/* Buttons */}
      <div style={{ marginTop: "10px" }}>
        <button onClick={startListening}>🎤 Speak</button>

        <button onClick={() => sendMessage(input)} style={{ marginLeft: "10px" }}>
          Send
        </button>
      </div>
    </div>
  );
}