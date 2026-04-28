import React, { useState, useCallback, useRef, useEffect } from "react";
import "./App.css";

import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import InputBar from "./components/InputBar";

// 🕒 Time helper
function nowTime() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// 🌍 Language detection
function detectLanguage(text) {
  if (/[\u0C00-\u0C7F]/.test(text)) return "te-IN"; // Telugu
  if (/[\u0900-\u097F]/.test(text)) return "hi-IN"; // Hindi
  return "en-US"; // Default
}

// 🎤 Text-to-Speech
function speakText(text, lang = "en-US", onStart, onEnd) {
  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = lang;   // ✅ dynamic language
  utterance.rate = 1;

  utterance.onstart = onStart;
  utterance.onend = onEnd;

  window.speechSynthesis.speak(utterance);
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [activeLang, setActiveLang] = useState("EN");
  const [activeSide, setActiveSide] = useState("home");
  const [showFaqBar, setShowFaqBar] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const messagesRef = useRef(messages);
  const currentChatIdRef = useRef(currentChatId);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    currentChatIdRef.current = currentChatId;
  }, [currentChatId]);

  const hasChat = messages.length > 0;

  // 🚀 MAIN FUNCTION (Backend connected)
  const sendMessage = useCallback(async (text) => {
    const msg = (text || input).trim();
    if (!msg) return;

    setInput("");
    setShowFaqBar(false);
    setActiveSide("home");

    const userMsg = {
      id: Date.now(),
      role: "user",
      text: msg,
      time: nowTime(),
    };

    const newMessages = [...messagesRef.current, userMsg];
    setMessages(newMessages);
    setTyping(true);

    try {
      const res = await fetch("http://localhost:5001/chat", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ message: msg }),
});

const data = await res.json();
console.log("API RESPONSE:", data);

// ✅ FIXED TEXT HANDLING
const botText =
  typeof data.answer === "string" && data.answer.trim().length > 0
    ? data.answer
    : (data.results && data.results.length > 0
        ? data.results.map(r => r.text).join("\n")
        : "No relevant data found.");

const botMsg = {
  id: Date.now() + 1,
  role: "bot",
  text: botText,
  data: data,
  images: data.images || [],
  time: nowTime(),
};

const updatedMessages = [...newMessages, botMsg];
setMessages(updatedMessages);

// 🎤 FIX SPEECH
const lang = detectLanguage(botText);

window.speechSynthesis.cancel(); // 🔥 prevent overlap

speakText(
  botText,
  lang,
  () => setIsSpeaking(true),
  () => setIsSpeaking(false)
);

      // 📚 Save history
      if (currentChatIdRef.current === null) {
        const newChatId = Date.now();
        setChatHistory((prev) => [
          {
            id: newChatId,
            title: msg.slice(0, 30),
            messages: updatedMessages,
          },
          ...prev,
        ]);
        setCurrentChatId(newChatId);
      } else {
        setChatHistory((prev) =>
          prev.map((chat) =>
            chat.id === currentChatIdRef.current
              ? { ...chat, messages: updatedMessages }
              : chat
          )
        );
      }
    } catch (err) {
      console.error(err);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "bot",
          text: "⚠️ Server error",
          time: nowTime(),
        },
      ]);
    }

    setTyping(false);
  }, [input]);

  // 🎤 Voice input
  const handleVoiceToggle = useCallback(() => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Voice not supported");
      return;
    }

    const SpeechRecognition = window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    const langMap = {
      EN: "en-IN",
      "తె": "te-IN",
      "हि": "hi-IN",
    };

    recognition.lang = langMap[activeLang] || "en-IN";

    setIsListening(true);

    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setInput(text);
      setIsListening(false);
      sendMessage(text);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  }, [sendMessage, activeLang]);

  // Sidebar actions
  const handleNavClick = (id) => {
    if (id === "newchat") {
      setMessages([]);
      setCurrentChatId(null);
    } else if (id === "faq") {
      setShowFaqBar((prev) => !prev);
    }
  };

  const handleHistoryClick = (chat) => {
    setMessages(chat.messages);
    setCurrentChatId(chat.id);
  };

  return (
    <div className="app-container">
      <Header activeLang={activeLang} setActiveLang={setActiveLang} />

      <div className="main-layout">
        <Sidebar
          activeSide={activeSide}
          onNavClick={handleNavClick}
          chatHistory={chatHistory}
          onHistoryClick={handleHistoryClick}
        />

        <div className="chat-section">
          <ChatWindow
            messages={messages}
            typing={typing}
            showFaqBar={showFaqBar}
            onFaqSelect={sendMessage}
            hasChat={hasChat}
          />

          <InputBar
            input={input}
            setInput={setInput}
            onSend={sendMessage}
            isListening={isListening}
            onToggleVoice={handleVoiceToggle}
          />
        </div>
      </div>
    </div>
  );
}