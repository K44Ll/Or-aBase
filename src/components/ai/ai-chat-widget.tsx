"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Plus, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseChatEvent } from "@/lib/ai/sse";
import { ChatComposer } from "./chat-composer";
import { ChatMessageList, type ChatMessageView } from "./chat-message-list";

export function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessageView[]>([]);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryUserMessageId, setRetryUserMessageId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const historyLoadedRef = useRef(false);

  useEffect(() => {
    if (!open || historyLoadedRef.current) return;
    historyLoadedRef.current = true;

    async function loadHistory() {
      setLoadingHistory(true);
      try {
        const response = await fetch("/api/ai/conversation");
        if (!response.ok) return;
        const data = (await response.json()) as { messages?: ChatMessageView[] };
        setMessages(
          (data.messages ?? []).map(({ id, role, content }) => ({ id, role, content }))
        );
      } catch {
        // Silent: the user can still start a new message.
      } finally {
        setLoadingHistory(false);
      }
    }

    void loadHistory();
  }, [open]);

  async function send(text: string, retryId?: string) {
    if (streaming) return;
    setError(null);
    setRetryUserMessageId(null);

    if (retryId) {
      // Drop the partial assistant replies after the last user message.
      setMessages((current) => {
        let lastUser = -1;
        for (let index = current.length - 1; index >= 0; index--) {
          if (current[index].role === "USER") {
            lastUser = index;
            break;
          }
        }
        return lastUser === -1 ? current : current.slice(0, lastUser + 1);
      });
    } else {
      setMessages((current) => [
        ...current,
        { id: `local-user-${Date.now()}`, role: "USER", content: text },
      ]);
    }

    const assistantId = `local-assistant-${Date.now()}`;
    setMessages((current) => [...current, { id: assistantId, role: "ASSISTANT", content: "" }]);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, ...(retryId ? { retryUserMessageId: retryId } : {}) }),
        signal: controller.signal,
      });

      const userMessageId = response.headers.get("X-User-Message-Id");
      if (userMessageId) setRetryUserMessageId(userMessageId);

      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
          userMessageId?: string;
        } | null;
        if (data?.userMessageId) setRetryUserMessageId(data.userMessageId);
        setError(data?.error ?? "Não consegui falar com o assistente agora.");
        setMessages((current) => current.filter((message) => message.id !== assistantId));
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";
        for (const frame of frames) {
          for (const line of frame.split("\n")) {
            if (!line.startsWith("data:")) continue;
            const event = parseChatEvent(line.slice(5).trim());
            if (!event) continue;
            if (event.type === "delta") {
              const delta = event.text;
              setMessages((current) =>
                current.map((message) =>
                  message.id === assistantId
                    ? { ...message, content: message.content + delta }
                    : message
                )
              );
            } else if (event.type === "error") {
              setError(event.message);
            }
          }
        }
      }
    } catch (caught) {
      const aborted = caught instanceof DOMException && caught.name === "AbortError";
      if (!aborted) setError("Não consegui falar com o assistente agora.");
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  function retry() {
    if (!retryUserMessageId) return;
    const lastUser = [...messages].reverse().find((message) => message.role === "USER");
    if (lastUser) void send(lastUser.content, retryUserMessageId);
  }

  async function startNewConversation() {
    if (!window.confirm("Apagar esta conversa e começar uma nova?")) return;
    abortRef.current?.abort();
    try {
      await fetch("/api/ai/conversation", { method: "DELETE" });
    } catch {
      // Local state is cleared anyway; the next load would restore it.
    }
    setMessages([]);
    setError(null);
    setRetryUserMessageId(null);
    setDraft("");
  }

  if (!open) {
    return (
      <button
        type="button"
        aria-label="Abrir assistente de IA"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105"
      >
        <MessageCircle className="size-5" />
      </button>
    );
  }

  return (
    <section
      role="dialog"
      aria-label="Assistente de IA"
      className="fixed bottom-5 right-5 z-50 flex h-[min(560px,70dvh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-border bg-background shadow-2xl"
    >
      <header className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-primary/12 text-primary">
            <Sparkles className="size-3.5" />
          </span>
          <span className="text-xs font-semibold text-foreground">Assistente OrçaBase</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => void startNewConversation()}
            aria-label="Nova conversa"
          >
            <Plus className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setOpen(false)}
            aria-label="Fechar assistente"
          >
            <X className="size-4" />
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {loadingHistory ? (
          <p className="px-3 py-4 text-center text-[11px] text-subtle">Carregando conversa...</p>
        ) : (
          <ChatMessageList messages={messages} streaming={streaming} onSuggestion={setDraft} />
        )}
      </div>

      {error ? (
        <div className="flex items-center justify-between gap-2 border-t border-danger/30 bg-danger/10 px-3 py-2">
          <span className="text-[11px] text-danger">{error}</span>
          {retryUserMessageId ? (
            <button
              type="button"
              onClick={retry}
              className="shrink-0 text-[11px] font-semibold text-danger underline underline-offset-2"
            >
              Tentar de novo
            </button>
          ) : null}
        </div>
      ) : null}

      <ChatComposer
        value={draft}
        onChange={setDraft}
        onSend={(text) => void send(text)}
        onStop={() => abortRef.current?.abort()}
        streaming={streaming}
      />
    </section>
  );
}
