import { describe, expect, it } from "vitest";
import { encodeChatEvent, parseChatEvent, parseUpstreamSse } from "@/lib/ai/sse";

describe("parseUpstreamSse", () => {
  it("parses complete frames and keeps the remainder", () => {
    const buffer =
      'data: {"choices":[{"delta":{"content":"Olá"}}]}\n\n' +
      'data: {"choices":[{"delta":{"content":" mundo"}}]}\n\n' +
      'data: {"choices":[{"delta":{"content":"!';
    const result = parseUpstreamSse(buffer);
    expect(result.deltas).toEqual(["Olá", " mundo"]);
    expect(result.done).toBe(false);
    expect(result.rest).toBe('data: {"choices":[{"delta":{"content":"!');
  });

  it("handles a frame split across chunks", () => {
    const first = parseUpstreamSse('data: {"choices":[{"delta":{"content":"Ol');
    expect(first.deltas).toEqual([]);
    const second = parseUpstreamSse(first.rest + 'á"}}]}\n\n');
    expect(second.deltas).toEqual(["Olá"]);
  });

  it("marks done on [DONE]", () => {
    expect(parseUpstreamSse("data: [DONE]\n\n").done).toBe(true);
  });

  it("ignores malformed frames and comments", () => {
    expect(parseUpstreamSse(": keep-alive\n\ndata: not-json\n\n").deltas).toEqual([]);
  });

  it("captures usage when present", () => {
    const result = parseUpstreamSse(
      'data: {"choices":[],"usage":{"prompt_tokens":10,"completion_tokens":5}}\n\n'
    );
    expect(result.usage).toEqual({ promptTokens: 10, completionTokens: 5 });
  });

  it("tolerates CRLF line endings", () => {
    expect(parseUpstreamSse('data: {"choices":[{"delta":{"content":"oi"}}]}\r\n\r\n').deltas).toEqual(["oi"]);
  });
});

describe("chat stream events", () => {
  it("encodes events as SSE frames", () => {
    expect(encodeChatEvent({ type: "delta", text: "Olá" })).toBe('data: {"type":"delta","text":"Olá"}\n\n');
  });

  it("parses known events and ignores unknown ones", () => {
    expect(parseChatEvent('{"type":"done","messageId":"m2"}')).toEqual({ type: "done", messageId: "m2" });
    expect(parseChatEvent('{"type":"unknown"}')).toBeNull();
    expect(parseChatEvent("nope")).toBeNull();
  });
});
