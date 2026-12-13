import "server-only";

export const ROTEIA_DEFAULT_BASE_URL = "https://api.roteia.ai/v1";
export const AI_MAX_TOKENS = 800;

export type ChatRole = "system" | "user" | "assistant";
export type ChatMessage = { role: ChatRole; content: string };

export type ChatCompletionResult =
  | { ok: true; response: Response }
  | { ok: false; status: number; message: string };

export type RoteiaConfig = {
  apiKey: string | null;
  model: string | null;
  baseUrl: string;
};

export function getRoteiaConfig(env: Record<string, string | undefined> = process.env): RoteiaConfig {
  return {
    apiKey: env.ROTEIA_API_KEY?.trim() || null,
    model: env.MODEL?.trim() || null,
    baseUrl: (env.ROTEIA_BASE_URL?.trim() || ROTEIA_DEFAULT_BASE_URL).replace(/\/+$/, ""),
  };
}

function upstreamErrorMessage(status: number): string {
  if (status === 401 || status === 403) return "Assistente indisponível no momento.";
  if (status === 429) return "O assistente está sobrecarregado. Tente de novo em instantes.";
  return "Não consegui falar com o assistente agora.";
}

/**
 * Calls the Roteia chat completion endpoint (OpenAI-compatible).
 * The API key never leaves the server; upstream error bodies are not forwarded.
 */
export async function requestChatCompletion({
  messages,
  signal,
}: {
  messages: ChatMessage[];
  signal?: AbortSignal;
}): Promise<ChatCompletionResult> {
  const { apiKey, model, baseUrl } = getRoteiaConfig();
  if (!apiKey || !model) {
    return { ok: false, status: 500, message: "Assistente não configurado." };
  }

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        temperature: 0.3,
        max_tokens: AI_MAX_TOKENS,
      }),
      signal,
    });

    if (!response.ok) {
      return { ok: false, status: 502, message: upstreamErrorMessage(response.status) };
    }
    return { ok: true, response };
  } catch {
    if (signal?.aborted) {
      return { ok: false, status: 499, message: "Requisição cancelada." };
    }
    return { ok: false, status: 502, message: "Não consegui falar com o assistente agora." };
  }
}
