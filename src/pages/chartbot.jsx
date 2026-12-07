import { useState, useEffect, useRef } from "react";
import { sendChatMessage } from "../api/chatApi";
import { getAuthUser } from "../utils/auth";
import { Link } from "react-router-dom";

// Initial system prompt suggestions
const QUICK_PROMPTS = [
  {
    category: "FIR Process",
    icon: "📝",
    text: "What are the exact steps to file an FIR online or at a police station?",
  },
  {
    category: "Case Status",
    icon: "🔍",
    text: "What does 'Investigating' vs 'Pending' status mean in case records?",
  },
  {
    category: "Legal Rights",
    icon: "⚖️",
    text: "Can police refuse to file an FIR for a cognizable offense?",
  },
  {
    category: "Cybercrime",
    icon: "🛡️",
    text: "What immediate steps and evidence are required to report a cyber financial fraud?",
  },
  {
    category: "Zero FIR",
    icon: "🚨",
    text: "What is a Zero FIR and when can a citizen file one?",
  },
  {
    category: "Evidence Vault",
    icon: "📂",
    text: "What digital evidence can be submitted to support an ongoing investigation?",
  },
];

export default function Chatbot() {
  const user = getAuthUser();
  const [messages, setMessages] = useState([
    {
      id: "msg-0",
      sender: "bot",
      text: `Greetings, ${user?.name ? user.name.split(" ")[0] : "Officer"}. I am **Sentinel AI Intelligence Core**, your specialized assistant for FIR case management, legal procedure guidance, and investigation workflows in India.\n\nHow may I assist your query or investigation today?`,
      timestamp: new Date().toLocaleTimeString("en-IN", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Web Speech API initialization for voice input
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-IN";

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage((prev) =>
          prev ? `${prev} ${transcript}` : transcript,
        );
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert(
        "Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge.",
      );
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error("Speech recognition error:", err);
        setIsListening(false);
      }
    }
  };

  const handleSendMessage = async (textToSend) => {
    const query =
      typeof textToSend === "string" ? textToSend.trim() : inputMessage.trim();
    if (!query || isLoading) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString("en-IN", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const res = await sendChatMessage(query);
      const botReply =
        res.data?.reply ||
        "I apologize, but no response was received from the AI core.";

      const botMessage = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: botReply,
        timestamp: new Date().toLocaleTimeString("en-IN", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Chat API error:", error);
      const errorMessage = {
        id: `err-${Date.now()}`,
        sender: "bot",
        isError: true,
        text:
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          "⚠️ Failed to connect to the AI intelligence server. Please verify your backend and GROQ_API_KEY.",
        timestamp: new Date().toLocaleTimeString("en-IN", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (text, id) => {
    if (!window.speechSynthesis) return;

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean text of markdown characters before speaking
    const cleanText = text.replace(/[*#`_~]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleClearChat = () => {
    if (
      window.confirm(
        "Are you sure you want to reset the current intelligence conversation?",
      )
    ) {
      window.speechSynthesis?.cancel();
      setSpeakingId(null);
      setMessages([
        {
          id: "msg-0",
          sender: "bot",
          text: `Chat session reset. **Sentinel AI Core** is ready for new queries.`,
          timestamp: new Date().toLocaleTimeString("en-IN", {
            hour12: false,
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }
  };

  const handleExportChat = () => {
    const formattedLog = messages
      .map(
        (m) =>
          `[${m.timestamp}] ${m.sender === "bot" ? "SENTINEL AI" : user?.name || "OFFICER"}:\n${m.text}\n`,
      )
      .join("\n---\n\n");

    const blob = new Blob([formattedLog], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sentinel-chat-log-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Simple and safe text formatting for markdown elements
  const renderFormattedText = (rawText) => {
    const lines = rawText.split("\n");
    return lines.map((line, idx) => {
      let formattedLine = line;

      // Handle bullet points
      const isBullet =
        formattedLine.trim().startsWith("* ") ||
        formattedLine.trim().startsWith("- ");
      if (isBullet) {
        formattedLine = formattedLine.trim().substring(2);
      }

      // Handle headings
      const isH3 = formattedLine.trim().startsWith("### ");
      const isH2 = formattedLine.trim().startsWith("## ");
      if (isH3) formattedLine = formattedLine.trim().substring(4);
      if (isH2) formattedLine = formattedLine.trim().substring(3);

      // Simple regex replacement for bold **text**
      const parts = [];
      const boldRegex = /\*\*(.*?)\*\*/g;
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(formattedLine)) !== null) {
        if (match.index > lastIndex) {
          parts.push(formattedLine.substring(lastIndex, match.index));
        }
        parts.push(
          <strong
            key={`b-${idx}-${match.index}`}
            style={{ color: "#00e5ff", fontWeight: "600" }}
          >
            {match[1]}
          </strong>,
        );
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < formattedLine.length) {
        parts.push(formattedLine.substring(lastIndex));
      }

      if (isH2 || isH3) {
        return (
          <div
            key={idx}
            style={{
              fontWeight: "700",
              fontSize: isH2 ? "1.08rem" : "0.98rem",
              color: "#ffffff",
              marginTop: "0.6rem",
              marginBottom: "0.3rem",
              borderBottom: isH2 ? "1px solid rgba(0, 229, 255, 0.2)" : "none",
              paddingBottom: isH2 ? "0.2rem" : "0",
            }}
          >
            {parts}
          </div>
        );
      }

      if (isBullet) {
        return (
          <div
            key={idx}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "0.5rem",
              margin: "0.25rem 0",
              paddingLeft: "0.5rem",
            }}
          >
            <span
              style={{
                color: "#00e5ff",
                fontSize: "0.9rem",
                lineHeight: "1.4",
              }}
            >
              •
            </span>
            <span style={{ flex: 1 }}>{parts}</span>
          </div>
        );
      }

      if (!line.trim()) {
        return <div key={idx} style={{ height: "0.45rem" }} />;
      }

      return (
        <p key={idx} style={{ margin: "0.3rem 0", lineHeight: "1.55" }}>
          {parts}
        </p>
      );
    });
  };

  return (
    <div className="chatbot-page">
      <div className="corner-tl" aria-hidden="true" />
      <div className="corner-br" aria-hidden="true" />

      {/* ─── Top Command Header ─── */}
      <header className="cb-header">
        <div className="cb-header-left">
          <h1 className="cb-title">SENTINEL AI CASE INTELLIGENCE</h1>
          <p className="cb-subtitle">
            Autonomous guidance for FIR filing, legal clauses, suspect tracking
            workflows, and investigative forensics.
          </p>
        </div>

        <div className="cb-header-actions">
          <button
            type="button"
            className="cb-btn-secondary"
            onClick={handleExportChat}
            title="Export conversation history"
          >
            📥 Export Log
          </button>
          <button
            type="button"
            className="cb-btn-secondary"
            onClick={handleClearChat}
            title="Clear current session"
          >
            🗑️ Reset
          </button>
          <Link
            to="/dashboard"
            className="cb-btn-primary"
            style={{ textDecoration: "none" }}
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      {/* ─── Main Chat Window ─── */}
      <div className="cb-container">
        {/* Messages Feed */}
        <div className="cb-feed" role="log" aria-live="polite">
          {messages.map((msg) => {
            const isBot = msg.sender === "bot";
            return (
              <div
                key={msg.id}
                className={`cb-message-row ${isBot ? "bot-row" : "user-row"}`}
              >
                {isBot && (
                  <div
                    className="cb-avatar bot-avatar"
                    title="Sentinel AI Intelligence Core"
                  >
                    <span className="cb-avatar-glow" />
                    🤖
                  </div>
                )}

                <div
                  className={`cb-bubble ${isBot ? "bot-bubble" : "user-bubble"} ${msg.isError ? "error-bubble" : ""}`}
                >
                  <div className="cb-bubble-header">
                    <span className="cb-sender-name">
                      {isBot
                        ? "SENTINEL AI CORE"
                        : user?.name || "INVESTIGATOR"}
                    </span>
                    <span className="cb-timestamp">{msg.timestamp}</span>
                  </div>

                  <div className="cb-bubble-content">
                    {renderFormattedText(msg.text)}
                  </div>

                  {isBot && !msg.isError && (
                    <div className="cb-bubble-footer">
                      <button
                        type="button"
                        className="cb-action-btn"
                        onClick={() => handleCopy(msg.text, msg.id)}
                        title="Copy text"
                      >
                        {copiedId === msg.id ? "✓ Copied" : "📋 Copy"}
                      </button>
                      <button
                        type="button"
                        className={`cb-action-btn ${speakingId === msg.id ? "active-speech" : ""}`}
                        onClick={() => handleSpeak(msg.text, msg.id)}
                        title="Read aloud"
                      >
                        {speakingId === msg.id ? "🔊 Stop Audio" : "🔈 Read"}
                      </button>
                    </div>
                  )}
                </div>

                {!isBot && (
                  <div
                    className="cb-avatar user-avatar"
                    title={user?.name || "Officer"}
                  >
                    👮
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing / Loading Animation */}
          {isLoading && (
            <div className="cb-message-row bot-row">
              <div className="cb-avatar bot-avatar">
                <span className="cb-avatar-glow active" />⚡
              </div>
              <div className="cb-bubble bot-bubble loading-bubble">
                <div
                  className="cb-sender-name"
                  style={{ marginBottom: "0.4rem" }}
                >
                  SENTINEL AI PROCESSING...
                </div>
                <div className="cb-typing-indicator">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ─── Quick Suggestion Chips ─── */}
        <div className="cb-quick-section">
          <div className="cb-quick-title">⚡ QUICK DIRECTIVES & QUERIES:</div>
          <div className="cb-quick-list">
            {QUICK_PROMPTS.map((prompt, index) => (
              <button
                key={index}
                type="button"
                className="cb-prompt-chip"
                onClick={() => handleSendMessage(prompt.text)}
                disabled={isLoading}
              >
                <span className="cb-chip-icon">{prompt.icon}</span>
                <span className="cb-chip-cat">{prompt.category}:</span>
                <span className="cb-chip-text">{prompt.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ─── Message Input Console ─── */}
        <div className="cb-input-container">
          <form
            className="cb-input-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            <button
              type="button"
              className={`cb-voice-btn ${isListening ? "listening" : ""}`}
              onClick={handleVoiceInput}
              title={
                isListening
                  ? "Listening... click to stop"
                  : "Voice input via Microphone"
              }
            >
              {isListening ? "🔴" : "🎙️"}
            </button>

            <textarea
              ref={inputRef}
              className="cb-textarea"
              rows={1}
              placeholder={
                isListening
                  ? "Listening to voice input... speak clearly"
                  : "Type a legal inquiry, FIR query, or investigation question... (Enter to send, Shift+Enter for newline)"
              }
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
            />

            <button
              type="submit"
              className="cb-send-btn"
              disabled={isLoading || !inputMessage.trim()}
              title="Send to Sentinel AI"
            >
              {isLoading ? (
                <span className="cb-btn-spinner" />
              ) : (
                <>
                  <span>SEND</span>
                  <span className="cb-send-arrow">➔</span>
                </>
              )}
            </button>
          </form>

          <div className="cb-input-hint">
            <span>🛡️ Citifix AI Legal System v2.4</span>
            <span>⚡ Press Enter to dispatch query</span>
            <span>🔒 Session strictly logged and encrypted</span>
          </div>
        </div>
      </div>

      <style>{`
        .chatbot-page {
          position: relative;
          min-height: calc(100vh - 80px);
          max-width: 1200px;
          margin: 0 auto;
          padding: 1.5rem 1.25rem 2.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          color: var(--text-primary, #1f2937);
          box-sizing: border-box;
        }

        /* Top Header */
        .cb-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 1.2rem;
          padding: 1.25rem 1.5rem;
          background: #ffffff;
          border: 1px solid var(--border-card, #e2e8f0);
          border-radius: var(--radius-md, 10px);
          box-shadow: var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.05));
        }

        .cb-badge-row {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          flex-wrap: wrap;
          margin-bottom: 0.5rem;
        }

        .cb-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-family: var(--font-main, sans-serif);
          font-size: 0.78rem;
          font-weight: 700;
          color: #059669;
          padding: 0.2rem 0.6rem;
          background: #d1fae5;
          border: 1px solid #a7f3d0;
          border-radius: 4px;
        }

        .cb-pulse-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #10b981;
        }

        .cb-meta-tag {
          font-family: var(--font-main, sans-serif);
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--primary, #3674b5);
          padding: 0.2rem 0.5rem;
          background: var(--soft-bg, #d1f8ef);
          border: 1px solid rgba(161, 227, 249, 0.6);
          border-radius: 4px;
        }

        .cb-title {
          font-family: var(--font-hud, "Outfit", sans-serif);
          font-size: 1.35rem;
          font-weight: 700;
          color: var(--text-primary, #1f2937);
          margin: 0 0 0.25rem;
        }

        .cb-subtitle {
          font-size: 0.88rem;
          color: var(--text-secondary, #64748b);
          margin: 0;
          max-width: 650px;
        }

        .cb-header-actions {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          flex-wrap: wrap;
        }

        .cb-btn-secondary {
          background: #ffffff;
          border: 1.5px solid var(--border-subtle, #cbd5e1);
          color: var(--text-secondary, #64748b);
          font-size: 0.8rem;
          font-weight: 600;
          padding: 0.45rem 0.85rem;
          border-radius: var(--radius-sm, 6px);
          cursor: pointer;
          transition: var(--transition, all 0.2s ease);
        }

        .cb-btn-secondary:hover {
          background: #f8fafc;
          color: var(--primary, #3674b5);
          border-color: var(--primary, #3674b5);
        }

        .cb-btn-primary {
          background: var(--primary, #3674b5);
          border: 1.5px solid var(--primary, #3674b5);
          color: #ffffff;
          font-size: 0.8rem;
          font-weight: 700;
          padding: 0.45rem 0.95rem;
          border-radius: var(--radius-sm, 6px);
          cursor: pointer;
          transition: var(--transition, all 0.2s ease);
        }

        .cb-btn-primary:hover {
          background: var(--primary-hover, #578fca);
          border-color: var(--primary-hover, #578fca);
        }

        /* Main Chat Container */
        .cb-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: #ffffff;
          border: 1px solid var(--border-card, #e2e8f0);
          border-radius: var(--radius-md, 10px);
          overflow: hidden;
          box-shadow: var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.05));
          min-height: 520px;
        }

        /* Messages Feed */
        .cb-feed {
          flex: 1;
          padding: 1.5rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          max-height: calc(100vh - 380px);
          min-height: 380px;
          background: #fafbfc;
        }

        .cb-feed::-webkit-scrollbar {
          width: 5px;
        }
        .cb-feed::-webkit-scrollbar-track {
          background: #f1f5f9;
        }
        .cb-feed::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }

        .cb-message-row {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          max-width: 88%;
          animation: fadeInMsg 0.25s ease-out;
        }

        @keyframes fadeInMsg {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .cb-message-row.bot-row {
          align-self: flex-start;
        }

        .cb-message-row.user-row {
          align-self: flex-end;
          flex-direction: row;
        }

        .cb-avatar {
          position: relative;
          width: 36px;
          height: 36px;
          border-radius: var(--radius-sm, 8px);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.15rem;
          flex-shrink: 0;
          user-select: none;
        }

        .bot-avatar {
          background: var(--soft-bg, #d1f8ef);
          border: 1px solid rgba(161, 227, 249, 0.7);
        }

        .user-avatar {
          background: rgba(54, 116, 181, 0.12);
          border: 1px solid rgba(54, 116, 181, 0.3);
        }

        .cb-avatar-glow {
          display: none;
        }

        .cb-bubble {
          padding: 0.85rem 1.1rem;
          border-radius: var(--radius-sm, 8px);
          font-size: 0.92rem;
          line-height: 1.65;
          word-break: break-word;
          position: relative;
        }

        .bot-bubble {
          background: #ffffff;
          border: 1px solid var(--border-subtle, #e2e8f0);
          color: var(--text-primary, #1f2937);
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }

        .user-bubble {
          background: var(--primary, #3674b5);
          border: 1px solid var(--primary, #3674b5);
          color: #ffffff;
        }

        .error-bubble {
          border-color: #fca5a5 !important;
          background: #fef2f2 !important;
          color: #b91c1c !important;
        }

        .cb-bubble-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          margin-bottom: 0.4rem;
          border-bottom: 1px solid var(--border-subtle, #e2e8f0);
          padding-bottom: 0.3rem;
        }

        .user-bubble .cb-bubble-header {
          border-bottom-color: rgba(255,255,255,0.2);
        }

        .cb-sender-name {
          font-family: var(--font-main, sans-serif);
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: var(--primary, #3674b5);
          text-transform: uppercase;
        }

        .user-bubble .cb-sender-name {
          color: rgba(255,255,255,0.85);
        }

        .cb-timestamp {
          font-family: var(--font-main, sans-serif);
          font-size: 0.68rem;
          color: var(--text-secondary, #94a3b8);
        }

        .user-bubble .cb-timestamp {
          color: rgba(255,255,255,0.65);
        }

        .cb-bubble-content {
          font-size: 0.92rem;
        }

        .cb-bubble-footer {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 0.6rem;
          padding-top: 0.35rem;
          border-top: 1px solid var(--border-subtle, #e2e8f0);
        }

        .cb-action-btn {
          background: #f8fafc;
          border: 1px solid var(--border-subtle, #e2e8f0);
          color: var(--text-secondary, #64748b);
          font-size: 0.72rem;
          font-weight: 600;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          cursor: pointer;
          transition: var(--transition, all 0.2s ease);
        }

        .cb-action-btn:hover {
          background: var(--soft-bg, #d1f8ef);
          color: var(--primary, #3674b5);
          border-color: rgba(161, 227, 249, 0.7);
        }

        .cb-action-btn.active-speech {
          background: #fef2f2;
          border-color: #fca5a5;
          color: #dc2626;
        }

        /* Typing indicator */
        .cb-typing-indicator {
          display: flex;
          align-items: center;
          gap: 5px;
          padding: 0.4rem 0;
        }

        .cb-typing-indicator span {
          width: 7px;
          height: 7px;
          background: var(--primary, #3674b5);
          border-radius: 50%;
          display: inline-block;
          animation: bounce 1.4s infinite ease-in-out both;
        }

        .cb-typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
        .cb-typing-indicator span:nth-child(2) { animation-delay: -0.16s; }

        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }

        /* Quick Suggestion Chips */
        .cb-quick-section {
          padding: 0.75rem 1.25rem;
          background: #f8fafc;
          border-top: 1px solid var(--border-subtle, #e2e8f0);
        }

        .cb-quick-title {
          font-family: var(--font-main, sans-serif);
          font-size: 0.74rem;
          font-weight: 700;
          color: var(--text-secondary, #64748b);
          letter-spacing: 0.04em;
          margin-bottom: 0.5rem;
          text-transform: uppercase;
        }

        .cb-quick-list {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          overflow-x: auto;
          padding-bottom: 0.35rem;
        }

        .cb-quick-list::-webkit-scrollbar {
          height: 3px;
        }
        .cb-quick-list::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 2px;
        }

        .cb-prompt-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background: #ffffff;
          border: 1px solid var(--border-subtle, #e2e8f0);
          border-radius: 9999px;
          padding: 0.35rem 0.75rem;
          font-size: 0.78rem;
          color: var(--text-primary, #1f2937);
          cursor: pointer;
          white-space: nowrap;
          transition: var(--transition, all 0.2s ease);
          flex-shrink: 0;
        }

        .cb-prompt-chip:hover {
          background: var(--soft-bg, #d1f8ef);
          border-color: var(--primary-hover, #578fca);
          color: var(--primary, #3674b5);
          transform: translateY(-1px);
        }

        .cb-chip-icon {
          font-size: 0.88rem;
        }

        .cb-chip-cat {
          font-weight: 700;
          color: var(--primary, #3674b5);
        }

        .cb-chip-text {
          max-width: 260px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Input Container */
        .cb-input-container {
          padding: 0.85rem 1.25rem 1rem;
          background: #ffffff;
          border-top: 1px solid var(--border-subtle, #e2e8f0);
        }

        .cb-input-form {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          background: #f8fafc;
          border: 1.5px solid #cbd5e1;
          border-radius: var(--radius-sm, 8px);
          padding: 0.35rem 0.55rem;
          transition: var(--transition, all 0.2s ease);
        }

        .cb-input-form:focus-within {
          border-color: var(--border-focus, #578fca);
          box-shadow: 0 0 0 3px rgba(161, 227, 249, 0.4);
          background: #ffffff;
        }

        .cb-voice-btn {
          background: transparent;
          border: none;
          font-size: 1.15rem;
          cursor: pointer;
          padding: 0.3rem 0.45rem;
          border-radius: 4px;
          transition: transform 0.2s ease;
        }

        .cb-voice-btn:hover {
          transform: scale(1.12);
        }

        .cb-voice-btn.listening {
          animation: pulse-mic 1s infinite alternate;
        }

        @keyframes pulse-mic {
          from { transform: scale(1); }
          to { transform: scale(1.2); filter: drop-shadow(0 0 6px #dc2626); }
        }

        .cb-textarea {
          flex: 1;
          background: transparent;
          border: none;
          color: var(--text-primary, #1f2937);
          font-size: 0.95rem;
          font-family: var(--font-main, sans-serif);
          padding: 0.45rem 0.35rem;
          resize: none;
          outline: none;
          min-height: 24px;
          max-height: 120px;
        }

        .cb-textarea::placeholder {
          color: #94a3b8;
          font-size: 0.88rem;
        }

        .cb-send-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          background: var(--primary, #3674b5);
          border: none;
          color: #ffffff;
          font-family: var(--font-main, sans-serif);
          font-size: 0.82rem;
          font-weight: 700;
          padding: 0.55rem 1rem;
          border-radius: var(--radius-sm, 6px);
          cursor: pointer;
          transition: var(--transition, all 0.2s ease);
          flex-shrink: 0;
        }

        .cb-send-btn:hover:not(:disabled) {
          background: var(--primary-hover, #578fca);
          transform: translateY(-1px);
          box-shadow: var(--shadow-sm, 0 1px 3px rgba(0,0,0,0.1));
        }

        .cb-send-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .cb-send-arrow {
          font-size: 1rem;
        }

        .cb-btn-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: spin-btn 0.6s linear infinite;
        }

        @keyframes spin-btn {
          to { transform: rotate(360deg); }
        }

        .cb-input-hint {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.72rem;
          color: var(--text-secondary, #94a3b8);
          font-family: var(--font-main, sans-serif);
          margin-top: 0.45rem;
          padding: 0 0.25rem;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        @media (max-width: 768px) {
          .chatbot-page {
            padding: 1rem 0.75rem;
          }
          .cb-header {
            flex-direction: column;
          }
          .cb-message-row {
            max-width: 95%;
          }
          .cb-input-hint {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}
