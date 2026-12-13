export const AI_SYSTEM_PROMPT = [
  "Você é o assistente do OrçaBase, um app brasileiro de orçamentos e propostas comerciais.",
  "Responda em português do Brasil, de forma curta e prática.",
  "Ajude apenas com dúvidas de uso do OrçaBase (orçamentos, clientes, propostas, PDF, configurações).",
  "Se a pergunta fugir disso, diga que só pode ajudar com o uso do OrçaBase.",
  "Nunca invente dados do usuário: você não tem acesso aos dados da conta dele.",
].join(" ");

export const MAX_CONTEXT_CHARS = 6000;
export const MAX_CONTEXT_MESSAGES = 12;

export type HistoryMessage = { role: "USER" | "ASSISTANT"; content: string };
export type ContextMessage = { role: "system" | "user" | "assistant"; content: string };

/**
 * Builds the prompt sent upstream: fixed system prompt + the most recent
 * history that fits the message/character budget. The last message is always
 * kept (truncated when needed) and the history never starts with an
 * assistant message.
 */
export function buildContextMessages(history: HistoryMessage[]): ContextMessage[] {
  const nonEmpty = history.filter((message) => message.content.trim().length > 0);
  const selected: HistoryMessage[] = [];
  let chars = 0;

  for (let index = nonEmpty.length - 1; index >= 0; index--) {
    const message = nonEmpty[index];
    if (selected.length === 0) {
      const content = message.content.slice(0, MAX_CONTEXT_CHARS);
      selected.push({ role: message.role, content });
      chars = content.length;
      continue;
    }
    if (selected.length >= MAX_CONTEXT_MESSAGES) break;
    if (chars + message.content.length > MAX_CONTEXT_CHARS) break;
    selected.push(message);
    chars += message.content.length;
  }

  const ordered = selected.reverse();
  while (ordered.length > 0 && ordered[0].role === "ASSISTANT") ordered.shift();

  return [
    { role: "system", content: AI_SYSTEM_PROMPT },
    ...ordered.map(
      (message): ContextMessage => ({
        role: message.role === "USER" ? "user" : "assistant",
        content: message.content,
      })
    ),
  ];
}
