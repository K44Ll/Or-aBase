export type TokenUsage = {
  promptTokens: number | null;
  completionTokens: number | null;
};

export type SseParseResult = {
  deltas: string[];
  done: boolean;
  usage: TokenUsage | null;
  rest: string;
};

type UpstreamFrame = {
  choices?: { delta?: { content?: unknown } }[];
  usage?: { prompt_tokens?: unknown; completion_tokens?: unknown };
};

function toTokenCount(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * Parses an accumulated OpenAI-compatible SSE buffer.
 * Returns the text deltas found, whether [DONE] was seen, usage (when sent)
 * and the trailing incomplete frame that must be prepended to the next chunk.
 */
export function parseUpstreamSse(buffer: string): SseParseResult {
  const normalized = buffer.replace(/\r\n/g, "\n");
  const boundary = normalized.lastIndexOf("\n\n");
  const rest = boundary === -1 ? normalized : normalized.slice(boundary + 2);
  const complete = boundary === -1 ? "" : normalized.slice(0, boundary);

  const deltas: string[] = [];
  let done = false;
  let usage: TokenUsage | null = null;

  for (const frame of complete.split("\n\n")) {
    for (const line of frame.split("\n")) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data) continue;
      if (data === "[DONE]") {
        done = true;
        continue;
      }
      let parsed: UpstreamFrame;
      try {
        parsed = JSON.parse(data) as UpstreamFrame;
      } catch {
        continue;
      }
      const content = parsed.choices?.[0]?.delta?.content;
      if (typeof content === "string" && content.length > 0) deltas.push(content);
      if (parsed.usage) {
        usage = {
          promptTokens: toTokenCount(parsed.usage.prompt_tokens),
          completionTokens: toTokenCount(parsed.usage.completion_tokens),
        };
      }
    }
  }

  return { deltas, done, usage, rest };
}

export type ChatStreamEvent =
  | { type: "delta"; text: string }
  | { type: "done"; messageId: string }
  | { type: "error"; message: string };

export function encodeChatEvent(event: ChatStreamEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export function parseChatEvent(data: string): ChatStreamEvent | null {
  let parsed: { type?: unknown; text?: unknown; messageId?: unknown; message?: unknown };
  try {
    parsed = JSON.parse(data);
  } catch {
    return null;
  }
  if (parsed.type === "delta" && typeof parsed.text === "string") {
    return { type: "delta", text: parsed.text };
  }
  if (parsed.type === "done" && typeof parsed.messageId === "string") {
    return { type: "done", messageId: parsed.messageId };
  }
  if (parsed.type === "error" && typeof parsed.message === "string") {
    return { type: "error", message: parsed.message };
  }
  return null;
}
