import { useState, useRef, useEffect } from "react";
import { useGetAssistantHistory, useSendAssistantMessage } from "@workspace/api-client-react";
import { Send, MessageSquare, AlertTriangle, User, Bot } from "lucide-react";

const EXAMPLE_QUERIES = [
  "How many MRI datasets are available for Alzheimer's Disease Phase II studies?",
  "What is the DICOM compliance rate for European sites in the TERRA-103 study?",
  "Show AI models currently in validation for lung imaging endpoints.",
  "Which vendors have SLA compliance below 85% in the last 90 days?",
  "What are the top 3 FAIR metadata exceptions across all studies?",
];

function Message({ msg }: { msg: { role: string; content: string; timestamp: string; sources?: string[] } }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isUser ? "bg-[#003DA5]" : "bg-slate-200"}`}>
        {isUser ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-slate-600" />}
      </div>
      <div className={`flex-1 max-w-2xl ${isUser ? "flex flex-col items-end" : ""}`}>
        <div className={`rounded-xl px-4 py-3 ${isUser ? "bg-[#003DA5] text-white" : "bg-white border border-slate-200 text-slate-800"}`}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
        </div>
        {msg.sources && msg.sources.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {msg.sources.map((src, i) => (
              <span key={i} className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-xs rounded font-mono">{src}</span>
            ))}
          </div>
        )}
        <p className="text-xs text-slate-400 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</p>
      </div>
    </div>
  );
}

export default function Assistant() {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: history, refetch } = useGetAssistantHistory();
  const send = useSendAssistantMessage();

  const messages = history || [];

  const handleSend = async () => {
    if (!input.trim() || send.isPending) return;
    const text = input.trim();
    setInput("");
    await send.mutateAsync({ data: { message: text } });
    refetch();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, send.isPending]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-5 flex-shrink-0">
        <div className="max-w-5xl mx-auto flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">Imaging Research Assistant</p>
            <h1 className="text-2xl font-bold text-slate-900">Natural Language Platform Query Interface</h1>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span className="text-xs font-semibold text-amber-800">PROTOTYPE ONLY — Not for clinical decision-making</span>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-5xl mx-auto w-full px-8 py-6 flex flex-col gap-4 overflow-hidden" style={{ height: "calc(100vh - 160px)" }}>
        {/* Disclaimer */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2 flex-shrink-0">
          <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-amber-800">
            <strong>Research Use Only.</strong> This assistant provides natural language access to operational imaging platform data. Results are generated from structured mock data and are for demonstration purposes only. Do not use for diagnosis, treatment, or regulated clinical decision-making.
          </p>
        </div>

        {/* Example queries */}
        {messages.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex-shrink-0">
            <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#003DA5]" />
              Example platform queries
            </p>
            <div className="space-y-2">
              {EXAMPLE_QUERIES.map((q) => (
                <button
                  key={q}
                  onClick={() => setInput(q)}
                  className="w-full text-left text-sm text-slate-600 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-[#003DA5] hover:bg-blue-50 hover:text-[#003DA5] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4">
          {messages.map((msg) => (
            <Message key={msg.id} msg={msg} />
          ))}
          {send.isPending && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-slate-600" />
              </div>
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="flex-shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm p-3 flex gap-3 items-end">
          <textarea
            className="flex-1 text-sm outline-none resize-none text-slate-800 placeholder-slate-400 min-h-[44px] max-h-32"
            placeholder="Ask a question about studies, datasets, ingestion pipeline, AI models, compliance..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || send.isPending}
            className="w-9 h-9 rounded-lg bg-[#003DA5] text-white flex items-center justify-center hover:bg-[#002d7a] transition-colors disabled:opacity-40 flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
