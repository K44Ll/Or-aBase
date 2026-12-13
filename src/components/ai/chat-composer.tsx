"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/validation";

export function ChatComposer({
  value,
  onChange,
  onSend,
  onStop,
  streaming,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: (text: string) => void;
  onStop: () => void;
  streaming: boolean;
}) {
  function submit() {
    const text = value.trim();
    if (!text || streaming) return;
    onSend(text);
    onChange("");
  }

  return (
    <form
      className="flex flex-col gap-2 border-t border-border p-3"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Textarea
        aria-label="Sua mensagem"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            submit();
          }
        }}
        maxLength={MAX_CHAT_MESSAGE_LENGTH}
        rows={2}
        placeholder="Pergunte sobre o OrçaBase..."
        className="min-h-14 text-xs"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] text-subtle">
          {value.length}/{MAX_CHAT_MESSAGE_LENGTH}
        </span>
        {streaming ? (
          <Button variant="outline" size="sm" onClick={onStop} aria-label="Parar resposta">
            Parar
          </Button>
        ) : (
          <Button type="submit" size="sm" aria-label="Enviar mensagem" disabled={!value.trim()}>
            Enviar
          </Button>
        )}
      </div>
    </form>
  );
}
