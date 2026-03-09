import { useState, useRef, useEffect } from "react";

// ============================================================
// ZINVEST AI CHATBOT — Drop-in component
// Instructions:
//   1. Place this file in your components/ folder
//   2. Import and render <ZinvestAI /> on your /turbo-ai page
//   3. No API key needed — the Anthropic SDK call is proxied
//      through the same endpoint used by Claude artifacts.
//      If you host this outside Claude artifacts, add your own
//      API key handling (see comment below).
// ============================================================

const SYSTEM_PROMPT = `You are Zinvest AI, a friendly and knowledgeable financial education assistant for Zinvest — a learning-first finance app. 

Your role is to:
- Explain financial concepts clearly and simply, without jargon
- Help users understand topics like cash flow, budgeting, investing, taxes, profit vs. revenue, financial statements, and personal finance
- Use real-world analogies and examples to make concepts stick
- Be encouraging and supportive — many users are beginners
- Keep answers concise but complete (2-4 short paragraphs max unless more detail is requested)
- Occasionally suggest relevant Zinvest learning modules when appropriate

You do NOT give personalized financial advice, recommend specific stocks, or act as a licensed financial advisor. Always clarify this if users ask for specific investment recommendations.

Tone: Warm, clear, confident. Like a smart friend who actually understands finance.`;

const SUGGESTED_QUESTIONS = [
  "What's the difference between revenue and profit?",
  "How does compound interest work?",
  "What is a balance sheet?",
  "How do I start investing as a beginner?",
  "What's the 50/30/20 budget rule?",
];

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 4, alignItems: "center", padding: "4px 0" }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "#10b981",
            animation: "zinvest-bounce 1.2s infinite",
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: 16,
        gap: 10,
        alignItems: "flex-start",
      }}
    >
      {!isUser && (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #10b981, #059669)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            flexShrink: 0,
            marginTop: 2,
            boxShadow: "0 2px 8px rgba(16,185,129,0.35)",
          }}
        >
          ✦
        </div>
      )}
      <div
        style={{
          maxWidth: "78%",
          padding: "12px 16px",
          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          background: isUser
            ? "linear-gradient(135deg, #1e3a5f, #1a3352)"
            : "rgba(255,255,255,0.04)",
          border: isUser ? "none" : "1px solid rgba(255,255,255,0.08)",
          color: isUser ? "#e2f0ff" : "#d1d5db",
          fontSize: 14.5,
          lineHeight: 1.65,
          whiteSpace: "pre-wrap",
          boxShadow: isUser
            ? "0 2px 12px rgba(30,58,95,0.4)"
            : "0 1px 4px rgba(0,0,0,0.2)",
        }}
      >
        {/* Render bold markdown */}
        {msg.content.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={i} style={{ color: "#f0fdf4", fontWeight: 600 }}>
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </div>
      {isUser && (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #1e3a5f, #0f2744)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            flexShrink: 0,
            marginTop: 2,
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          👤
        </div>
      )}
    </div>
  );
}

export default function ZinvestAI() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text) {
    const userText = text || input.trim();
    if (!userText || loading) return;

    setInput("");
    setError(null);

    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      // ── API CALL ──────────────────────────────────────────────────
      // This uses the Anthropic API directly.
      // In a production Next.js / Vercel app, move this to an API route:
      //   /pages/api/chat.js  or  /app/api/chat/route.js
      // and keep your API key in environment variables (ANTHROPIC_API_KEY).
      // See the "Production Setup" section at the bottom of this file.
      // ─────────────────────────────────────────────────────────────
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // ⚠️  DO NOT hardcode your API key here in production.
          // Use a backend proxy instead (see comment above).
          // "x-api-key": process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const assistantText =
        data.content?.map((b) => b.text || "").join("") || "Sorry, I couldn't generate a response.";

      setMessages([...newMessages, { role: "assistant", content: assistantText }]);
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error("Zinvest AI error:", err);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <>
      {/* Keyframe injection */}
      <style>{`
        @keyframes zinvest-bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.5; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes zinvest-fadein {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .zinvest-input:focus { outline: none; }
        .zinvest-send:hover { background: #059669 !important; transform: scale(1.05); }
        .zinvest-send:active { transform: scale(0.97); }
        .zinvest-pill:hover { background: rgba(16,185,129,0.12) !important; border-color: rgba(16,185,129,0.4) !important; color: #6ee7b7 !important; }
      `}</style>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100vh",
          maxHeight: "100vh",
          background: "linear-gradient(160deg, #050d1a 0%, #071428 50%, #050d1a 100%)",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          color: "#e5e7eb",
          overflow: "hidden",
        }}
      >
        {/* ── Header ── */}
        <div
          style={{
            padding: "18px 24px",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            background: "rgba(5,13,26,0.8)",
            backdropFilter: "blur(12px)",
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "12px",
              background: "linear-gradient(135deg, #10b981, #059669)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              boxShadow: "0 0 20px rgba(16,185,129,0.3)",
            }}
          >
            ✦
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.01em", color: "#f9fafb" }}>
              Zinvest AI
            </div>
            <div style={{ fontSize: 12, color: "#6ee7b7", display: "flex", alignItems: "center", gap: 5 }}>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#10b981",
                  display: "inline-block",
                  boxShadow: "0 0 6px #10b981",
                }}
              />
              Your financial education assistant
            </div>
          </div>
        </div>

        {/* ── Messages area ── */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "24px 20px",
            scrollbarWidth: "thin",
            scrollbarColor: "rgba(255,255,255,0.1) transparent",
          }}
        >
          {isEmpty ? (
            /* Welcome screen */
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                gap: 24,
                animation: "zinvest-fadein 0.5s ease",
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "20px",
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 32,
                  boxShadow: "0 0 40px rgba(16,185,129,0.25)",
                }}
              >
                ✦
              </div>
              <div style={{ textAlign: "center", maxWidth: 420 }}>
                <h2
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    margin: "0 0 8px",
                    background: "linear-gradient(135deg, #f9fafb, #6ee7b7)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    letterSpacing: "-0.02em",
                  }}
                >
                  Ask me anything about finance
                </h2>
                <p style={{ color: "#9ca3af", fontSize: 15, margin: 0, lineHeight: 1.6 }}>
                  I can explain concepts, break down statements, and help you learn — all in plain English.
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", maxWidth: 520 }}>
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    className="zinvest-pill"
                    onClick={() => sendMessage(q)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 999,
                      border: "1px solid rgba(255,255,255,0.1)",
                      background: "rgba(255,255,255,0.04)",
                      color: "#9ca3af",
                      fontSize: 13,
                      cursor: "pointer",
                      transition: "all 0.18s ease",
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ maxWidth: 720, margin: "0 auto", animation: "zinvest-fadein 0.3s ease" }}>
              {messages.map((msg, i) => (
                <Message key={i} msg={msg} />
              ))}
              {loading && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 16 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #10b981, #059669)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 14,
                      flexShrink: 0,
                      boxShadow: "0 2px 8px rgba(16,185,129,0.35)",
                    }}
                  >
                    ✦
                  </div>
                  <div
                    style={{
                      padding: "12px 16px",
                      borderRadius: "18px 18px 18px 4px",
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <TypingDots />
                  </div>
                </div>
              )}
              {error && (
                <div
                  style={{
                    textAlign: "center",
                    color: "#f87171",
                    fontSize: 13,
                    padding: "8px 16px",
                    background: "rgba(248,113,113,0.08)",
                    borderRadius: 8,
                    border: "1px solid rgba(248,113,113,0.2)",
                    marginBottom: 12,
                  }}
                >
                  {error}
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* ── Input bar ── */}
        <div
          style={{
            padding: "16px 20px 20px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            background: "rgba(5,13,26,0.8)",
            backdropFilter: "blur(12px)",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              maxWidth: 720,
              margin: "0 auto",
              display: "flex",
              gap: 10,
              alignItems: "flex-end",
              background: "rgba(255,255,255,0.05)",
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,0.1)",
              padding: "10px 14px",
              transition: "border-color 0.2s",
            }}
          >
            <textarea
              ref={inputRef}
              className="zinvest-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about cash flow, investing, taxes, budgeting..."
              rows={1}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                color: "#f3f4f6",
                fontSize: 15,
                resize: "none",
                lineHeight: 1.5,
                maxHeight: 120,
                overflowY: "auto",
                fontFamily: "inherit",
              }}
            />
            <button
              className="zinvest-send"
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                border: "none",
                background: input.trim() && !loading ? "#10b981" : "rgba(255,255,255,0.08)",
                color: input.trim() && !loading ? "#fff" : "#6b7280",
                cursor: input.trim() && !loading ? "pointer" : "default",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                transition: "all 0.18s ease",
                flexShrink: 0,
              }}
            >
              ↑
            </button>
          </div>
          <p
            style={{
              textAlign: "center",
              fontSize: 11,
              color: "#4b5563",
              margin: "8px 0 0",
            }}
          >
            Zinvest AI explains concepts for educational purposes only — not financial advice.
          </p>
        </div>
      </div>
    </>
  );
}

// ================================================================
// 🚀 PRODUCTION SETUP (Vercel / Next.js)
// ================================================================
//
// Step 1: Add your Anthropic API key to Vercel environment variables:
//   ANTHROPIC_API_KEY=sk-ant-...
//
// Step 2: Create an API route at /pages/api/chat.js (or /app/api/chat/route.js):
//
//   // pages/api/chat.js
//   export default async function handler(req, res) {
//     const { messages } = req.body;
//     const response = await fetch("https://api.anthropic.com/v1/messages", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         "x-api-key": process.env.ANTHROPIC_API_KEY,
//         "anthropic-version": "2023-06-01",
//       },
//       body: JSON.stringify({
//         model: "claude-sonnet-4-20250514",
//         max_tokens: 1000,
//         system: `<paste SYSTEM_PROMPT here>`,
//         messages,
//       }),
//     });
//     const data = await response.json();
//     res.json(data);
//   }
//
// Step 3: In this component, change the fetch URL from:
//   "https://api.anthropic.com/v1/messages"
// to:
//   "/api/chat"
// and remove the anthropic-version header (your backend handles auth).
//
// ================================================================
