import { buildContextMessages } from "@/lib/ai/context";
import { getRoteiaConfig, requestChatCompletion } from "@/lib/ai/roteia";
import { encodeChatEvent, type TokenUsage } from "@/lib/ai/sse";
import { createAssistantStream } from "@/lib/ai/stream";
import { getSession } from "@/lib/session";
import { chatSendSchema } from "@/lib/validation";
import {
  getConversationWithMessages,
  getOrCreateConversation,
  prepareUserMessage,
  recordTokenUsage,
  releaseChatRequest,
  reserveChatRequest,
  saveAssistantMessage,
} from "@/server/ai";

export const maxDuration = 60;

const SSE_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  Connection: "keep-alive",
  "X-Accel-Buffering": "no",
};

function jsonError(error: string, status: number, extra?: Record<string, unknown>) {
  return Response.json({ error, ...extra }, { status });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user) return jsonError("Não autorizado.", 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Mensagem inválida.", 400);
  }

  const parsed = chatSendSchema.safeParse(body);
  if (!parsed.success) return jsonError("Mensagem inválida.", 400);

  const userId = session.user.id;

  const existing = (await getConversationWithMessages(userId)).conversation;
  const conversation: { id: string } = existing ?? (await getOrCreateConversation(userId));

  const reservation = await reserveChatRequest(userId);
  if (!reservation.ok) {
    return jsonError("Você atingiu o limite de mensagens de hoje. Tente novamente amanhã.", 429);
  }

  const userMessage = await prepareUserMessage(
    conversation.id,
    parsed.data.message,
    parsed.data.retryUserMessageId
  );
  if (!userMessage) {
    await releaseChatRequest(reservation.reservationId);
    return jsonError("Não foi possível repetir essa mensagem.", 400);
  }

  const { messages: history } = await getConversationWithMessages(userId);
  const context = buildContextMessages(
    history.map((message) => ({ role: message.role, content: message.content }))
  );

  const result = await requestChatCompletion({ messages: context, signal: request.signal });
  if (!result.ok) {
    // A client abort already consumed an upstream request: keep the quota
    // reservation instead of refunding it.
    if (result.status === 499) return new Response(null, { status: 499 });
    await releaseChatRequest(reservation.reservationId);
    return jsonError(result.message, result.status, { userMessageId: userMessage.id });
  }

  const model = getRoteiaConfig().model;
  const persist = async (fullText: string, usage: TokenUsage | null) => {
    await saveAssistantMessage(conversation.id, fullText, usage, model);
    await recordTokenUsage(userId, usage);
  };

  const contentType = result.response.headers.get("content-type") ?? "";
  const responseHeaders = { ...SSE_HEADERS, "X-User-Message-Id": userMessage.id };

  if (!contentType.includes("text/event-stream") || !result.response.body) {
    const data = (await result.response.json().catch(() => null)) as {
      choices?: { message?: { content?: unknown } }[];
    } | null;
    const rawContent = data?.choices?.[0]?.message?.content;
    const content = typeof rawContent === "string" ? rawContent : "";

    const fallback = new ReadableStream<Uint8Array>({
      async start(controller) {
        const encoder = new TextEncoder();
        if (content) {
          controller.enqueue(encoder.encode(encodeChatEvent({ type: "delta", text: content })));
        }
        await persist(content, null);
        controller.enqueue(encoder.encode(encodeChatEvent({ type: "done" })));
        controller.close();
      },
    });
    return new Response(fallback, { headers: responseHeaders });
  }

  const stream = createAssistantStream(result.response.body, {
    onDelta: () => {},
    onFinish: persist,
  });

  return new Response(stream, { headers: responseHeaders });
}
