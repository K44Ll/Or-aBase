import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

vi.mock("server-only", () => ({}));

const { getSession, dal } = vi.hoisted(() => ({
  getSession: vi.fn(),
  dal: {
    getConversationWithMessages: vi.fn(),
    getOrCreateConversation: vi.fn(),
    reserveChatRequest: vi.fn(),
    releaseChatRequest: vi.fn(),
    prepareUserMessage: vi.fn(),
    saveAssistantMessage: vi.fn(),
    recordTokenUsage: vi.fn(),
    deleteConversation: vi.fn(),
  },
}));

vi.mock("@/lib/session", () => ({ getSession }));
vi.mock("@/server/ai", () => dal);

import { POST } from "@/app/api/ai/chat/route";

let server: Server;
let baseUrl = "";
let upstreamMode: "sse" | "json" | "error" = "sse";

beforeAll(
  () =>
    new Promise<void>((resolve) => {
      server = createServer((_req, res) => {
        if (upstreamMode === "error") {
          res.writeHead(500).end("boom");
          return;
        }
        if (upstreamMode === "json") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ choices: [{ message: { content: "resposta única" } }] }));
          return;
        }
        res.writeHead(200, { "Content-Type": "text/event-stream" });
        res.write('data: {"choices":[{"delta":{"content":"Olá"}}]}\n\n');
        res.write('data: {"choices":[{"delta":{"content":" mundo"}}]}\n\n');
        res.end("data: [DONE]\n\n");
      });
      server.listen(0, "127.0.0.1", () => {
        baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`;
        resolve();
      });
    })
);

afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

beforeEach(() => {
  vi.clearAllMocks();
  upstreamMode = "sse";
  vi.stubEnv("ROTEIA_API_KEY", "test-key");
  vi.stubEnv("MODEL", "test-model");
  vi.stubEnv("ROTEIA_BASE_URL", baseUrl);
  getSession.mockResolvedValue({ user: { id: "user-1" } });
  dal.getConversationWithMessages.mockResolvedValue({
    conversation: { id: "conv-1", title: "Conversa", updatedAt: new Date() },
    messages: [],
  });
  dal.getOrCreateConversation.mockResolvedValue({ id: "conv-1" });
  dal.reserveChatRequest.mockResolvedValue({ ok: true, reservationId: "res-1" });
  dal.prepareUserMessage.mockResolvedValue({ id: "msg-1" });
  dal.saveAssistantMessage.mockResolvedValue({ id: "msg-2" });
});

function post(body: unknown) {
  return POST(
    new Request("http://localhost/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  );
}

describe("POST /api/ai/chat", () => {
  it("returns 401 without a session", async () => {
    getSession.mockResolvedValue(null);
    expect((await post({ message: "oi" })).status).toBe(401);
  });

  it("returns 400 for an invalid body", async () => {
    expect((await post({ message: "" })).status).toBe(400);
  });

  it("returns 429 when the quota is exhausted", async () => {
    dal.reserveChatRequest.mockResolvedValue({ ok: false, used: 50, limit: 50 });
    const response = await post({ message: "oi" });
    expect(response.status).toBe(429);
    expect(dal.prepareUserMessage).not.toHaveBeenCalled();
  });

  it("streams deltas and persists the assistant reply", async () => {
    const response = await post({ message: "Como criar um orçamento?" });
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("text/event-stream");
    expect(response.headers.get("X-User-Message-Id")).toBe("msg-1");
    const text = await response.text();
    expect(text).toContain('"type":"delta","text":"Olá"');
    expect(text).toContain('"type":"done"');
    expect(dal.saveAssistantMessage).toHaveBeenCalledWith("conv-1", "Olá mundo", null, "test-model");
  });

  it("releases the reservation and returns 502 when upstream fails before streaming", async () => {
    upstreamMode = "error";
    const response = await post({ message: "oi" });
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ userMessageId: "msg-1" });
    expect(dal.releaseChatRequest).toHaveBeenCalledWith("res-1");
    expect(dal.saveAssistantMessage).not.toHaveBeenCalled();
  });

  it("falls back to a single delta when upstream returns plain JSON", async () => {
    upstreamMode = "json";
    const text = await (await post({ message: "oi" })).text();
    expect(text).toContain('"type":"delta","text":"resposta única"');
    expect(text).toContain('"type":"done"');
  });

  it("keeps the reservation when the client aborts before the upstream responds", async () => {
    const controller = new AbortController();
    controller.abort();
    const response = await POST(
      new Request("http://localhost/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "oi" }),
        signal: controller.signal,
      })
    );
    expect(response.status).toBe(499);
    expect(dal.releaseChatRequest).not.toHaveBeenCalled();
  });
});
