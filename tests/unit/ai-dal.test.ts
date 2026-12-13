import { beforeEach, describe, expect, it, vi } from "vitest";

const { findFirst, deleteMany } = vi.hoisted(() => ({
  findFirst: vi.fn(),
  deleteMany: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({
  prisma: { aiConversation: { findFirst, deleteMany } },
}));

import { deleteConversation, getConversationWithMessages } from "@/server/ai";

beforeEach(() => {
  findFirst.mockReset();
  deleteMany.mockReset();
});

describe("AI DAL tenancy", () => {
  it("looks up the conversation by id and userId", async () => {
    findFirst.mockResolvedValue(null);
    await getConversationWithMessages("user-1");
    expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: "user-1" } }));
  });

  it("deletes only the user's conversations", async () => {
    deleteMany.mockResolvedValue({ count: 1 });
    await deleteConversation("user-1");
    expect(deleteMany).toHaveBeenCalledWith({ where: { userId: "user-1" } });
  });
});
