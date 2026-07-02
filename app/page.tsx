"use client";

import { useEffect, useRef, useState } from "react";

type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

type Usage = {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
};

type TokenTotals = {
  prompt: number;
  completion: number;
  total: number;
};

type LastMetrics = {
  usage: Usage;
  model: string;
  responseTimeMs: number;
  tokensPerSecond: number;
};

type ApiChatResponse = {
  content?: string;
  usage?: Partial<Usage>;
  model?: string;
  responseTimeMs?: number;
  tokensPerSecond?: number;
  error?: string;
};

const CHAT_HISTORY_KEY = "groq_chat_history";
const CHAT_TOTALS_KEY = "groq_chat_totals";

const INITIAL_LAST_METRICS: LastMetrics = {
  usage: {
    prompt_tokens: 0,
    completion_tokens: 0,
    total_tokens: 0,
  },
  model: "llama-3.1-8b-instant",
  responseTimeMs: 0,
  tokensPerSecond: 0,
};

const INITIAL_TOTALS: TokenTotals = {
  prompt: 0,
  completion: 0,
  total: 0,
};

function isMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as ChatMessage;
  const validRole =
    candidate.role === "user" ||
    candidate.role === "assistant" ||
    candidate.role === "system";

  return validRole && typeof candidate.content === "string";
}

function isTotals(value: unknown): value is TokenTotals {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as TokenTotals;
  return (
    typeof candidate.prompt === "number" &&
    typeof candidate.completion === "number" &&
    typeof candidate.total === "number"
  );
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastMetrics, setLastMetrics] = useState<LastMetrics>(INITIAL_LAST_METRICS);
  const [accumulatedTotals, setAccumulatedTotals] = useState<TokenTotals>(INITIAL_TOTALS);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(CHAT_HISTORY_KEY);
      const storedTotals = localStorage.getItem(CHAT_TOTALS_KEY);

      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory) as unknown;
        if (Array.isArray(parsedHistory) && parsedHistory.every(isMessage)) {
          setMessages(parsedHistory);
        }
      }

      if (storedTotals) {
        const parsedTotals = JSON.parse(storedTotals) as unknown;
        if (isTotals(parsedTotals)) {
          setAccumulatedTotals(parsedTotals);
        }
      }
    } catch {
      localStorage.removeItem(CHAT_HISTORY_KEY);
      localStorage.removeItem(CHAT_TOTALS_KEY);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messages));
    localStorage.setItem(CHAT_TOTALS_KEY, JSON.stringify(accumulatedTotals));
  }, [messages, accumulatedTotals]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedInput = input.trim();
    if (!trimmedInput || isLoading) {
      return;
    }

    const nextUserMessage: ChatMessage = {
      role: "user",
      content: trimmedInput,
    };
    const updatedHistory = [...messages, nextUserMessage];

    setMessages(updatedHistory);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedHistory,
        }),
      });

      const data = (await response.json()) as ApiChatResponse;

      if (!response.ok) {
        throw new Error(data.error || `Error en la solicitud (${response.status}).`);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.content || "No se recibio contenido de la IA.",
        },
      ]);

      const usage: Usage = {
        prompt_tokens: data.usage?.prompt_tokens ?? 0,
        completion_tokens: data.usage?.completion_tokens ?? 0,
        total_tokens: data.usage?.total_tokens ?? 0,
      };

      setLastMetrics({
        usage,
        model: data.model || "desconocido",
        responseTimeMs: data.responseTimeMs ?? 0,
        tokensPerSecond: data.tokensPerSecond ?? 0,
      });

      setAccumulatedTotals((prev) => ({
        prompt: prev.prompt + usage.prompt_tokens,
        completion: prev.completion + usage.completion_tokens,
        total: prev.total + usage.total_tokens,
      }));
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "No se pudo completar la solicitud. Intenta de nuevo.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearConversation = () => {
    setMessages([]);
    setAccumulatedTotals(INITIAL_TOTALS);
    setLastMetrics(INITIAL_LAST_METRICS);
    setError(null);
    localStorage.removeItem(CHAT_HISTORY_KEY);
    localStorage.removeItem(CHAT_TOTALS_KEY);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-4 sm:px-6">
          <h1 className="text-xl font-semibold tracking-tight text-violet-300 sm:text-2xl">
            Groq AI Chat
          </h1>
          <p className="text-sm text-slate-400">
            Chat con IA + metricas de consumo en tiempo real
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 pb-36 pt-4 sm:gap-6 sm:px-6 sm:pt-6">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-cyan-300">
              Metricas
            </h2>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-slate-700 px-2 py-1 font-mono text-[11px] text-slate-400">
                Sesion activa
              </span>
              <button
                type="button"
                onClick={handleClearConversation}
                className="rounded-lg border border-rose-800/70 bg-rose-900/20 px-3 py-1.5 text-xs font-medium text-rose-200 transition hover:bg-rose-900/40"
              >
                Borrar conversacion
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Modelo
              </p>
              <p className="mt-2 font-mono text-sm text-cyan-300">{lastMetrics.model}</p>
            </article>
            <article className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Response Time
              </p>
              <p className="mt-2 font-mono text-sm text-emerald-300">
                {lastMetrics.responseTimeMs} ms
              </p>
            </article>
            <article className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Tokens/s
              </p>
              <p className="mt-2 font-mono text-sm text-emerald-300">
                {lastMetrics.tokensPerSecond.toFixed(2)}
              </p>
            </article>
            <article className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Prompt Tokens (ultima)
              </p>
              <p className="mt-2 font-mono text-sm text-slate-100">
                {lastMetrics.usage.prompt_tokens}
              </p>
            </article>
            <article className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Completion Tokens (ultima)
              </p>
              <p className="mt-2 font-mono text-sm text-slate-100">
                {lastMetrics.usage.completion_tokens}
              </p>
            </article>
            <article className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Total Tokens (ultima)
              </p>
              <p className="mt-2 font-mono text-sm text-slate-100">
                {lastMetrics.usage.total_tokens}
              </p>
            </article>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3 sm:grid-cols-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Prompt acumulado
              </p>
              <p className="mt-1 font-mono text-base text-violet-300">
                {accumulatedTotals.prompt}
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Completion acumulado
              </p>
              <p className="mt-1 font-mono text-base text-violet-300">
                {accumulatedTotals.completion}
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Total acumulado
              </p>
              <p className="mt-1 font-mono text-base text-violet-300">
                {accumulatedTotals.total}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-5">
          <div className="h-[46vh] overflow-y-auto pr-1 sm:h-[48vh]">
            <div className="flex min-h-full flex-col gap-4">
            {messages.map((message, index) => {
              const isUser = message.role === "user";
              return (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%] ${
                      isUser
                        ? "rounded-tr-md bg-violet-500 text-white"
                        : "rounded-tl-md border border-slate-700 bg-slate-950/80 text-slate-100"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              );
            })}

            {isLoading ? (
              <div className="flex items-center gap-2 text-sm text-cyan-300">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
                IA procesando mensaje...
              </div>
            ) : null}

            {error ? (
              <div className="rounded-xl border border-rose-700/60 bg-rose-950/50 px-3 py-2 text-sm text-rose-200">
                {error}
              </div>
            ) : null}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800 bg-slate-950/90 px-4 py-3 backdrop-blur-xl sm:px-6">
        <form onSubmit={handleSendMessage} className="mx-auto flex w-full max-w-5xl gap-2 sm:gap-3">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Escribe tu mensaje..."
            className="h-12 flex-1 rounded-xl border border-slate-700 bg-slate-900/90 px-4 text-sm text-slate-100 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/30"
          />
          <button
            type="submit"
            className="h-12 rounded-xl bg-violet-500 px-5 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading}
          >
            {isLoading ? "Pensando..." : "Enviar"}
          </button>
        </form>
      </div>
    </div>
  );
}
