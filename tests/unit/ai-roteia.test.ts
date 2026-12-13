import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AI_MAX_TOKENS,
  ROTEIA_DEFAULT_BASE_URL,
  getRoteiaConfig,
  requestChatCompletion,
} from "@/lib/ai/roteia";

vi.mock("server-only", () => ({}));

afterEach(() => vi.unstubAllEnvs());

describe("getRoteiaConfig", () => {
  it("defaults to the public Roteia URL", () => {
    expect(getRoteiaConfig({}).baseUrl).toBe(ROTEIA_DEFAULT_BASE_URL);
  });

  it("strips a trailing slash from the override", () => {
    expect(getRoteiaConfig({ ROTEIA_BASE_URL: "http://127.0.0.1:4010/v1/" }).baseUrl).toBe(
      "http://127.0.0.1:4010/v1"
    );
  });
});

describe("requestChatCompletion", () => {
  it("posts to /chat/completions with model, bearer key and stream options", async () => {
    vi.stubEnv("ROTEIA_API_KEY", "test-key");
    vi.stubEnv("MODEL", "test-model");
    vi.stubEnv("ROTEIA_BASE_URL", "http://stub.local/v1");
    const fetchMock = vi.fn().mockResolvedValue(new Response("ok", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await requestChatCompletion({ messages: [{ role: "user", content: "oi" }] });

    expect(result.ok).toBe(true);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://stub.local/v1/chat/completions");
    expect(init.headers.Authorization).toBe("Bearer test-key");
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({ model: "test-model", stream: true, max_tokens: AI_MAX_TOKENS });
    expect(body.messages).toEqual([{ role: "user", content: "oi" }]);
  });

  it("maps an upstream 401 to a friendly pt-BR message", async () => {
    vi.stubEnv("ROTEIA_API_KEY", "test-key");
    vi.stubEnv("MODEL", "test-model");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("nope", { status: 401 })));
    const result = await requestChatCompletion({ messages: [] });
    expect(result).toEqual({ ok: false, status: 502, message: "Assistente indisponível no momento." });
  });

  it("returns 500 when the key or model is missing", async () => {
    vi.stubEnv("ROTEIA_API_KEY", "");
    vi.stubEnv("MODEL", "");
    const result = await requestChatCompletion({ messages: [] });
    expect(result).toEqual({ ok: false, status: 500, message: "Assistente não configurado." });
  });

  it("distinguishes a client abort from an upstream failure", async () => {
    vi.stubEnv("ROTEIA_API_KEY", "test-key");
    vi.stubEnv("MODEL", "test-model");
    const controller = new AbortController();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(() => {
        controller.abort();
        return Promise.reject(new DOMException("aborted", "AbortError"));
      })
    );
    const result = await requestChatCompletion({ messages: [], signal: controller.signal });
    expect(result).toEqual({ ok: false, status: 499, message: "Requisição cancelada." });
  });
});
