"use client";

import { useEffect, useRef } from "react";
import { MessageCircle } from "lucide-react";

export type ChatMessageView = {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
};

const SUGGESTIONS = [
  "Como criar um orçamento?",
  "Como enviar uma proposta para o cliente?",
  "Como personalizar minha empresa?",
];

export function ChatMessageList({
  messages,
  streaming,
  onSuggestion,
}: {
  messages: ChatMessageView[];
  streaming: boolean;
  onSuggestion: (text: string) => void;
}) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, streaming]);

  if (messages.length === 0 && !streaming) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-8 text-center">
        <span className="flex size-10 items-center justify-center rounded-full border border-border bg-surface-2 text-muted">
          <MessageCircle className="size-5" />
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold text-foreground">Como posso ajudar você a usar o OrçaBase?</p>
          <p className="text-[11px] text-muted">Pergunte sobre orçamentos, clientes, propostas, PDF ou configurações.</p>
        </div>
        <div className="flex w-full flex-col gap-1.5">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onSuggestion(suggestion)}
              className="rounded-md border border-border bg-surface px-3 py-2 text-left text-[11px] text-muted transition-colors hover:border-border-strong hover:text-foreground"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 px-3 py-3">
      {messages.map((message) => {
        const isUser = message.role === "USER";
        return (
          <div
            key={message.id}
            className={
              isUser
                ? "max-w-[85%] self-end rounded-lg rounded-br-sm bg-primary px-3 py-2 text-xs text-primary-foreground"
                : "max-w-[90%] self-start rounded-lg rounded-bl-sm border border-border bg-surface-2 px-3 py-2 text-xs text-foreground"
            }
          >
            {message.content ? (
              <p className="whitespace-pre-wrap break-words leading-relaxed">{message.content}</p>
            ) : (
              <span className="inline-flex gap-1" aria-label="Assistente digitando">
                <span className="size-1 animate-pulse rounded-full bg-muted" />
                <span className="size-1 animate-pulse rounded-full bg-muted [animation-delay:150ms]" />
                <span className="size-1 animate-pulse rounded-full bg-muted [animation-delay:300ms]" />
              </span>
            )}
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
