"use client";

import { useState } from "react";
import Link from "next/link";
import { Bot, Send, User, Loader2, Sparkles, ArrowRight } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const samplePrompts = [
  "আমার ২ দিন ধরে জ্বর আর মাথাব্যথা, কোন ডাক্তার দেখাবো?",
  "I have mild chest discomfort after eating. What should I do?",
  "My 5-year-old child has a dry cough at night.",
  "ত্বকে লাল র‍্যাশ ও চুলকানি হচ্ছে, প্রাথমিক কী করণীয়?",
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am CareSync AI Health Assistant. Describe your symptoms in English or Bengali, and I will suggest possible general causes, immediate care tips, and which medical specialty to consult.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: query }]);
    setInput("");
    setLoading(true);

    try {
      const res = await apiRequest("/ai/health-assistant", {
        method: "POST",
        body: JSON.stringify({ message: query }),
      });

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply || "No response received." },
      ]);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to get AI response";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
            <Sparkles className="h-3.5 w-3.5" />
            Powered by Gemini AI
          </div>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            CareSync AI Health Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Get instant symptom guidance in English or Bengali.
          </p>
        </div>
        <Link
          href="/doctors"
          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-100"
        >
          Book a Doctor <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Chat Box */}
      <div className="flex h-[520px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${
                msg.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  msg.role === "assistant"
                    ? "bg-teal-600 text-white"
                    : "bg-slate-800 text-white"
                }`}
              >
                {msg.role === "assistant" ? (
                  <Bot className="h-4 w-4" />
                ) : (
                  <User className="h-4 w-4" />
                )}
              </div>
              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "assistant"
                    ? "bg-slate-100 text-slate-800"
                    : "bg-teal-600 text-white"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
                Analyzing symptoms...
              </div>
            </div>
          )}
        </div>

        {/* Sample Prompts */}
        <div className="flex flex-wrap gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2.5">
          {samplePrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              disabled={loading}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:border-teal-400 hover:text-teal-700 transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your symptoms (e.g., fever, cough, headache)..."
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-50 transition-colors"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}