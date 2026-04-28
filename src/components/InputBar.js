import { useRef, useEffect } from "react";

const QUICK_REPLIES = [
  "Courses offered",
  "Hostel facilities",
  "Fee structure",
  "Check eligibility",
  "Placement stats",
  "Contact admissions",
];

export default function InputBar({ input, setInput, onSend, isListening, onToggleVoice }) {
  const inputRef = useRef(null);

  // Auto focus
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKey = (e) => {
    if (e.key === "Enter") onSend(input);
  };

  return (
    <>
      {/* Quick Replies */}
      <div className="quick-row">
        {QUICK_REPLIES.map((q) => (
          <button key={q} className="quick-btn" onClick={() => onSend(q)}>
            {q}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="input-area">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask anything..."
          className="input-area__field"
        />

        {/* 🎤 Voice */}
        <button
          onClick={onToggleVoice}
          className={`icon-btn${isListening ? " icon-btn--listening" : ""}`}
        >
          {isListening ? "⏹" : "🎤"}
        </button>

        {/* 🚀 Send */}
        <button
          onClick={() => onSend(input)}
          disabled={!input.trim()}
          className="send-btn"
        >
          ➤
        </button>
      </div>
    </>
  );
}