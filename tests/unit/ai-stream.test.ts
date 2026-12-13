import { describe, expect, it, vi } from "vitest";
import { createAssistantStream } from "@/lib/ai/stream";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function upstreamFrom(chunks: string[]): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

async function readAll(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  let out = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return out;
    out += decoder.decode(value, { stream: true });
  }
}

describe("createAssistantStream", () => {
  it("re-emits upstream deltas as chat events and reports the full text", async () => {
    const onDelta = vi.fn();
    const onFinish = vi.fn().mockResolvedValue(undefined);
    const stream = createAssistantStream(
      upstreamFrom([
        'data: {"choices":[{"delta":{"content":"Olá"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":" mundo"}}]}\n\ndata: [DONE]\n\n',
      ]),
      { onDelta, onFinish }
    );
    const out = await readAll(stream);
    expect(onDelta.mock.calls.map(([text]) => text)).toEqual(["Olá", " mundo"]);
    expect(out).toContain('data: {"type":"delta","text":"Olá"}');
    expect(out).toContain('data: {"type":"done"}');
    expect(onFinish).toHaveBeenCalledWith("Olá mundo", null);
  });

  it("persists the partial reply when the client aborts", async () => {
    const onFinish = vi.fn().mockResolvedValue(undefined);
    const stream = createAssistantStream(
      upstreamFrom(['data: {"choices":[{"delta":{"content":"parcial"}}]}\n\n']),
      { onDelta: vi.fn(), onFinish }
    );
    const reader = stream.getReader();
    await reader.read();
    await reader.cancel();
    await vi.waitFor(() => expect(onFinish).toHaveBeenCalledWith("parcial", null));
  });

  it("finishes on [DONE] without waiting for the connection to close", async () => {
    const onFinish = vi.fn().mockResolvedValue(undefined);
    const upstream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode('data: {"choices":[{"delta":{"content":"fim"}}]}\n\ndata: [DONE]\n\n')
        );
        // Intentionally never closes, like a proxy that keeps the connection open.
      },
    });
    const out = await readAll(createAssistantStream(upstream, { onDelta: vi.fn(), onFinish }));
    expect(out).toContain('"type":"done"');
    expect(onFinish).toHaveBeenCalledWith("fim", null);
  });

  it("emits an error event and still reports what was received when upstream fails", async () => {
    const onFinish = vi.fn().mockResolvedValue(undefined);
    let pulls = 0;
    const upstream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (pulls++ === 0) {
          controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"oi"}}]}\n\n'));
        } else {
          controller.error(new Error("boom"));
        }
      },
    });
    const out = await readAll(createAssistantStream(upstream, { onDelta: vi.fn(), onFinish }));
    expect(out).toContain('"type":"error"');
    await vi.waitFor(() => expect(onFinish).toHaveBeenCalledWith("oi", null));
  });
});
