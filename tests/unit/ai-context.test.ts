import { describe, expect, it } from "vitest";
import {
  AI_SYSTEM_PROMPT,
  MAX_CONTEXT_CHARS,
  MAX_CONTEXT_MESSAGES,
  buildContextMessages,
} from "@/lib/ai/context";

const user = (content: string) => ({ role: "USER" as const, content });
const assistant = (content: string) => ({ role: "ASSISTANT" as const, content });

describe("buildContextMessages", () => {
  it("always starts with the system prompt and maps roles", () => {
    const messages = buildContextMessages([user("oi"), assistant("olá"), user("e agora?")]);
    expect(messages[0]).toEqual({ role: "system", content: AI_SYSTEM_PROMPT });
    expect(messages.slice(1)).toEqual([
      { role: "user", content: "oi" },
      { role: "assistant", content: "olá" },
      { role: "user", content: "e agora?" },
    ]);
  });

  it("keeps only the most recent messages", () => {
    const history = [
      ...Array.from({ length: MAX_CONTEXT_MESSAGES + 4 }, (_, index) =>
        index % 2 === 0 ? user(`u${index}`) : assistant(`a${index}`)
      ),
      user("última"),
    ];
    const messages = buildContextMessages(history);
    expect(messages.length).toBeLessThanOrEqual(MAX_CONTEXT_MESSAGES + 1);
    expect(messages.at(-1)).toEqual({ role: "user", content: "última" });
    expect(messages.some((message) => message.content === "u0")).toBe(false);
  });

  it("never starts the history with an assistant message", () => {
    const history = Array.from({ length: MAX_CONTEXT_MESSAGES + 2 }, (_, index) =>
      index % 2 === 0 ? assistant(`a${index}`) : user(`u${index}`)
    );
    const messages = buildContextMessages(history);
    expect(messages.length).toBeGreaterThan(1);
    expect(messages[1].role).toBe("user");
  });

  it("respects the character budget and always keeps the last message", () => {
    const history = [
      user("x".repeat(MAX_CONTEXT_CHARS)),
      assistant("y".repeat(MAX_CONTEXT_CHARS)),
      user("pergunta final"),
    ];
    const messages = buildContextMessages(history);
    const total = messages.slice(1).reduce((sum, message) => sum + message.content.length, 0);
    expect(total).toBeLessThanOrEqual(MAX_CONTEXT_CHARS);
    expect(messages.at(-1)).toEqual({ role: "user", content: "pergunta final" });
  });

  it("truncates a single oversized last message", () => {
    const messages = buildContextMessages([user("z".repeat(MAX_CONTEXT_CHARS * 2))]);
    const last = messages.at(-1)!;
    expect(last.role).toBe("user");
    expect(last.content.length).toBe(MAX_CONTEXT_CHARS);
  });

  it("ignores blank messages", () => {
    const messages = buildContextMessages([user("oi"), assistant("   "), user("e agora?")]);
    expect(messages).toEqual([
      { role: "system", content: AI_SYSTEM_PROMPT },
      { role: "user", content: "oi" },
      { role: "user", content: "e agora?" },
    ]);
  });
});
