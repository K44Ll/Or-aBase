import { encodeChatEvent, parseUpstreamSse, type TokenUsage } from "@/lib/ai/sse";

export type AssistantStreamCallbacks = {
  onDelta: (text: string) => void;
  onFinish: (fullText: string, usage: TokenUsage | null) => Promise<void>;
};

/**
 * Wraps the upstream SSE body into a stream of chat events.
 * `onFinish` runs exactly once - on completion, upstream error or client
 * abort - with whatever text was received, so partial replies are persisted.
 */
export function createAssistantStream(
  upstream: ReadableStream<Uint8Array>,
  callbacks: AssistantStreamCallbacks
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.getReader();
  let buffer = "";
  let fullText = "";
  let usage: TokenUsage | null = null;
  let finished = false;

  async function finalize(
    controller: ReadableStreamDefaultController<Uint8Array> | null,
    errorMessage?: string
  ): Promise<void> {
    if (finished) return;
    finished = true;
    if (controller) {
      try {
        controller.enqueue(
          encoder.encode(
            encodeChatEvent(
              errorMessage ? { type: "error", message: errorMessage } : { type: "done" }
            )
          )
        );
      } catch {
        // controller already closed
      }
    }
    try {
      await callbacks.onFinish(fullText, usage);
    } catch {
      // persistence failures must not break the stream
    }
    if (controller) {
      try {
        controller.close();
      } catch {
        // already closed
      }
    }
  }

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (finished) return;
      try {
        const { done, value } = await reader.read();
        if (done) {
          await finalize(controller);
          return;
        }
        buffer += decoder.decode(value, { stream: true });
        const parsed = parseUpstreamSse(buffer);
        buffer = parsed.rest;
        if (parsed.usage) usage = parsed.usage;
        for (const delta of parsed.deltas) {
          fullText += delta;
          callbacks.onDelta(delta);
          controller.enqueue(encoder.encode(encodeChatEvent({ type: "delta", text: delta })));
        }
        if (parsed.done) {
          // Upstream may keep the connection open after [DONE].
          try {
            await reader.cancel();
          } catch {
            // already closed
          }
          await finalize(controller);
        }
      } catch {
        await finalize(controller, "A resposta foi interrompida.");
      }
    },
    async cancel() {
      try {
        await reader.cancel();
      } catch {
        // upstream already gone
      }
      await finalize(null);
    },
  });
}
