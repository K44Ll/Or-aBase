import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { getSession, dal } = vi.hoisted(() => ({
  getSession: vi.fn(),
  dal: { getConversationWithMessages: vi.fn(), deleteConversation: vi.fn() },
}));

vi.mock("@/lib/session", () => ({ getSession }));
vi.mock("@/server/ai", () => dal);

import { DELETE, GET } from "@/app/api/ai/conversation/route";

beforeEach(() => {
  vi.clearAllMocks();
  getSession.mockResolvedValue({ user: { id: "user-1" } });
});

describe("/api/ai/conversation", () => {
  it("returns 401 without a session", async () => {
    getSession.mockResolvedValue(null);
    expect((await GET()).status).toBe(401);
    expect((await DELETE()).status).toBe(401);
  });

  it("returns an empty conversation for a first-time user", async () => {
    dal.getConversationWithMessages.mockResolvedValue({ conversation: null, messages: [] });
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ conversation: null, messages: [] });
    expect(dal.getConversationWithMessages).toHaveBeenCalledWith("user-1");
  });

  it("deletes idempotently", async () => {
    dal.deleteConversation.mockResolvedValue(undefined);
    const response = await DELETE();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(dal.deleteConversation).toHaveBeenCalledWith("user-1");
  });
});
