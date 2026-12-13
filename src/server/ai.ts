import "server-only";
import { Prisma } from "@prisma/client";
import {
  AI_DAILY_REQUEST_LIMIT,
  USAGE_METRIC_AI_COMPLETION_TOKENS,
  USAGE_METRIC_AI_PROMPT_TOKENS,
  USAGE_METRIC_AI_REQUEST,
  hasQuota,
  startOfDaySaoPaulo,
} from "@/lib/ai/limits";
import type { TokenUsage } from "@/lib/ai/sse";
import { prisma } from "@/lib/prisma";

/* ------------------------------------------------------------------ */
/* Conversation                                                        */
/* ------------------------------------------------------------------ */

export async function getConversationWithMessages(userId: string) {
  const conversation = await prisma.aiConversation.findFirst({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  if (!conversation) return { conversation: null, messages: [] };

  return {
    conversation: {
      id: conversation.id,
      title: conversation.title,
      updatedAt: conversation.updatedAt,
    },
    messages: conversation.messages.map(({ id, role, content, createdAt }) => ({
      id,
      role,
      content,
      createdAt,
    })),
  };
}

export async function getOrCreateConversation(userId: string) {
  const existing = await prisma.aiConversation.findFirst({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    select: { id: true },
  });
  if (existing) return existing;

  return prisma.aiConversation.create({ data: { userId }, select: { id: true } });
}

export async function deleteConversation(userId: string) {
  await prisma.aiConversation.deleteMany({ where: { userId } });
}

/* ------------------------------------------------------------------ */
/* Quota reservation                                                   */
/* ------------------------------------------------------------------ */

function isSerializationError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034";
}

export async function reserveChatRequest(userId: string) {
  const period = startOfDaySaoPaulo();

  const run = () =>
    prisma.$transaction(
      async (tx) => {
        const used = await tx.usageRecord.count({
          where: { userId, metric: USAGE_METRIC_AI_REQUEST, period },
        });
        if (!hasQuota(used)) {
          return { ok: false as const, used, limit: AI_DAILY_REQUEST_LIMIT };
        }
        const record = await tx.usageRecord.create({
          data: { userId, metric: USAGE_METRIC_AI_REQUEST, quantity: 1, period },
        });
        return { ok: true as const, reservationId: record.id };
      },
      { isolationLevel: "Serializable" }
    );

  try {
    return await run();
  } catch (error) {
    if (isSerializationError(error)) return run();
    throw error;
  }
}

export async function releaseChatRequest(reservationId: string) {
  try {
    await prisma.usageRecord.delete({ where: { id: reservationId } });
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2025") {
      throw error;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Messages                                                            */
/* ------------------------------------------------------------------ */

export async function prepareUserMessage(
  conversationId: string,
  content: string,
  retryUserMessageId?: string
) {
  if (retryUserMessageId) {
    const message = await prisma.aiMessage.findFirst({
      where: { id: retryUserMessageId, conversationId, role: "USER" },
    });
    if (!message) return null;

    const newerUserMessage = await prisma.aiMessage.findFirst({
      where: { conversationId, role: "USER", createdAt: { gt: message.createdAt } },
      select: { id: true },
    });
    if (newerUserMessage) return null;

    await prisma.aiMessage.deleteMany({
      where: { conversationId, role: "ASSISTANT", createdAt: { gte: message.createdAt } },
    });
    return { id: message.id };
  }

  const created = await prisma.aiMessage.create({
    data: { conversationId, role: "USER", content },
    select: { id: true },
  });
  await prisma.aiConversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });
  return { id: created.id };
}

export async function saveAssistantMessage(
  conversationId: string,
  content: string,
  usage: TokenUsage | null,
  model: string | null
) {
  const created = await prisma.aiMessage.create({
    data: {
      conversationId,
      role: "ASSISTANT",
      content,
      model,
      promptTokens: usage?.promptTokens ?? null,
      completionTokens: usage?.completionTokens ?? null,
    },
    select: { id: true },
  });
  await prisma.aiConversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });
  return created;
}

export async function recordTokenUsage(userId: string, usage: TokenUsage | null) {
  if (!usage) return;
  const period = startOfDaySaoPaulo();
  const data: { userId: string; metric: string; quantity: number; period: Date }[] = [];
  if (usage.promptTokens !== null) {
    data.push({ userId, metric: USAGE_METRIC_AI_PROMPT_TOKENS, quantity: usage.promptTokens, period });
  }
  if (usage.completionTokens !== null) {
    data.push({ userId, metric: USAGE_METRIC_AI_COMPLETION_TOKENS, quantity: usage.completionTokens, period });
  }
  if (data.length > 0) await prisma.usageRecord.createMany({ data });
}
